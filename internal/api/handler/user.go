package handler

import (
	"errors"
	"fmt"
	"io"
	"net/http"
	"regexp"
	"strings"

	db "github.com/KrishnaGrg1/slack-clone/internal/db/sqlc"
	"github.com/KrishnaGrg1/slack-clone/internal/middleware"
	"github.com/KrishnaGrg1/slack-clone/internal/pgutil"
	"github.com/KrishnaGrg1/slack-clone/internal/response"
	"github.com/KrishnaGrg1/slack-clone/internal/storage"
	"github.com/KrishnaGrg1/slack-clone/internal/store"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgtype"
	"golang.org/x/crypto/bcrypt"
)

const (
	maxAvatarSize   = 3 << 20
	maxRequestSize  = 10 << 20
	maxUsernameSize = 30
)

type UserHandler struct {
	store   *store.Store
	storage *storage.StorageService
}

var usernameRe = regexp.MustCompile(`^[A-Za-z0-9_]{3,30}$`)

func NewUserHandler(store *store.Store, storage *storage.StorageService) *UserHandler {
	return &UserHandler{
		store:   store,
		storage: storage,
	}
}

type UserResponse struct {
	ID        string `json:"id"`
	Username  string `json:"username"`
	Email     string `json:"email"`
	Avatar    string `json:"avatar_url,omitempty"`
	CreatedAt string `json:"created_at"`
}

func toUserResponse(user db.User) UserResponse {
	createdAt := ""
	if user.CreatedAt.Valid {
		createdAt = user.CreatedAt.Time.String()
	}

	return UserResponse{
		ID:        user.ID.String(),
		Username:  user.Username,
		Email:     user.Email,
		Avatar:    user.AvatarUrl.String,
		CreatedAt: createdAt,
	}
}

type ChangePasswordInput struct {
	CurrentPassword string `json:"currentpassword"`
	NewPassword     string `json:"newpassword"`
}

func (h *UserHandler) GetMe(w http.ResponseWriter, r *http.Request) {
	userId, _, ok := middleware.GetUserDetails(r)
	if !ok {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}
	userUUID, err := pgutil.ParseToPGUUID(userId)
	if err != nil {
		response.Error(
			w,
			http.StatusUnauthorized,
			"invalid user id",
			"USER_001",
			"invalid user ID",
		)
		return
	}

	existingUser, err := h.store.Queries.GetUserByUserId(r.Context(),
		userUUID)
	if err != nil {
		response.InternalServerError(
			w,
			"USER_002",
			"failed to get user details",
			err.Error(),
		)
		return
	}
	response.Success(
		w,
		http.StatusOK,
		"User details fetched successfully",
		toUserResponse(existingUser),
	)
}

func (h *UserHandler) EditProfile(w http.ResponseWriter, r *http.Request) {
	userID, _, ok := middleware.GetUserDetails(r)
	if !ok {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}
	userUUID, err := pgutil.ParseToPGUUID(userID)
	if err != nil {
		response.Error(w, http.StatusUnauthorized, "invalid user id", "USER_001", "invalid user ID")
		return
	}

	r.Body = http.MaxBytesReader(w, r.Body, maxRequestSize)
	if err := r.ParseMultipartForm(1 << 20); err != nil {
		response.BadRequest(w, "USER_005", "invalid request body", "must be multipart form data")
		return
	}
	defer r.MultipartForm.RemoveAll()

	params := db.UpdateUserProfileParams{ID: userUUID}

	if name := strings.TrimSpace(r.FormValue("username")); name != "" {
		if !usernameRe.MatchString(name) {
			response.BadRequest(w, "USER_011", "invalid username",
				"3-30 characters: letters, numbers, underscores")
			return
		}
		params.Username = name
	}
	file, header, err := r.FormFile("avatar")
	if errors.Is(err, http.ErrMissingFile) {
		response.BadRequest(
			w,
			"USER_012",
			"avatar is required",
			"avatar cannot be empty",
		)
		return
	}
	if err != nil {
		response.BadRequest(
			w,
			"USER_010",
			"failed to read avatar",
			"failed to read avatar",
		)
		return
	}
	defer file.Close()

	if header.Size > maxAvatarSize {
		response.BadRequest(
			w,
			"USER_006",
			"avatar must be at most 3 MB",
			"avatar size exceeds the 3 MB limit",
		)
		return
	}

	contentType, err := detectImageType(file)
	if err != nil {
		response.Error(w, http.StatusBadRequest, "USER_007", "unsupported avatar format", "only JPEG, PNG, and WebP are supported")
		return
	}

	if _, err := file.Seek(0, io.SeekStart); err != nil {
		response.Error(w, http.StatusInternalServerError, "USER_008", "failed to process avatar", "failed to reset avatar file stream")
		return
	}
	key := fmt.Sprintf("avatars/%s/%s%s", userID, uuid.NewString(), imageExtension(contentType))
	if err := h.storage.UploadAvatar(r.Context(), key, file, header.Size, contentType); err != nil {
		response.InternalServerError(w, "USER_009", "failed to upload avatar", err.Error())
		return
	}
	avatarUrl := h.storage.AvatarURL(key)
	// if err != nil {
	// 	response.InternalServerError(w, "USER_010", "failed to get avatar url", err.Error())
	// 	return
	// }
	params.AvatarUrl = pgtype.Text{String: avatarUrl, Valid: true}

	user, err := h.store.Queries.UpdateUserProfile(r.Context(), params)
	if err != nil {
		var pgErr *pgconn.PgError
		if errors.As(err, &pgErr) && pgErr.Code == "23505" {
			response.Error(w, http.StatusConflict, "USER_014", "username already exists", "choose another username")
			return
		}
		// TODO: delete `key` from storage here to avoid orphans
		response.InternalServerError(w, "USER_013", "failed to update profile", err.Error())
		return
	}

	response.Success(w, http.StatusOK, "Profile updated successfully", toUserResponse(user))
}

func (h *UserHandler) ChangePassword(w http.ResponseWriter, r *http.Request) {
	userID, _, ok := middleware.GetUserDetails(r)
	if !ok {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}
	userUUID, err := pgutil.ParseToPGUUID(userID)
	if err != nil {
		response.Error(w, http.StatusUnauthorized, "invalid user id", "USER_001", "invalid user ID")
		return
	}
	var req ChangePasswordInput
	if err := response.Read(r, &req); err != nil {
		response.BadRequest(
			w,
			"USER_002",
			"invalid request body",
			"request body must be valid JSON",
		)
		return
	}
	req.CurrentPassword = strings.TrimSpace(req.CurrentPassword)
	if req.CurrentPassword == "" {
		response.BadRequest(
			w,
			"USER_003",
			"current password is required",
			"current password cannot be empty",
		)
		return
	}

	req.NewPassword = strings.TrimSpace(req.NewPassword)
	if req.NewPassword == "" {
		response.BadRequest(
			w,
			"USER_004",
			"new password is required",
			"new password cannot be empty",
		)
		return
	}
	existingUser, err := h.store.Queries.GetUserByUserId(r.Context(), userUUID)
	if err != nil {
		response.InternalServerError(w, "USER_008", "failed to get user details", err.Error())
		return
	}
	if err = bcrypt.CompareHashAndPassword([]byte(existingUser.Password), []byte(req.CurrentPassword)); err != nil {
		response.Unauthorized(w, "USER_005", "invalid credentials", "current password is incorrect")
		return
	}
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.NewPassword), 12)
	if err != nil {
		response.InternalServerError(w, "USER_006", "failed to hash password", "failed to hash password")
		return
	}
	updatedUser, err := h.store.Queries.ChangeUserPassword(r.Context(), db.ChangeUserPasswordParams{
		Password: string(hashedPassword),
		ID:       userUUID,
	})
	if err != nil {
		response.Conflict(w, "USER_007", "failed to change password", "unable to update password")
		return
	}
	response.Success(w, http.StatusAccepted, "Password changed successfully", toUserResponse(updatedUser))
}

func (h *UserHandler) DeleteAccount(w http.ResponseWriter, r *http.Request) {
	userID, _, ok := middleware.GetUserDetails(r)
	if !ok {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}
	userUUID, err := pgutil.ParseToPGUUID(userID)
	if err != nil {
		response.Error(w, http.StatusUnauthorized, "invalid user id", "USER_001", "invalid user ID")
		return
	}
	existingUser, err := h.store.Queries.GetUserByUserId(r.Context(), userUUID)
	if err != nil {
		response.Unauthorized(w, "USER_005", "user does not exist", "account not available")
		return
	}
	if err := h.store.Queries.DeleteUser(r.Context(), existingUser.ID); err != nil {
		response.InternalServerError(
			w,
			"USER_006",
			"failed to delete user",
			err.Error(),
		)
		return
	}
	response.Success(w, http.StatusAccepted, "User deleted successfully", nil)
}

func detectImageType(file io.Reader) (string, error) {
	var buf [512]byte

	n, err := io.ReadFull(file, buf[:])
	if err != nil &&
		!errors.Is(err, io.ErrUnexpectedEOF) &&
		!errors.Is(err, io.EOF) {
		return "", err
	}

	contentType := http.DetectContentType(buf[:n])

	switch contentType {
	case "image/jpeg", "image/png", "image/webp":
		return contentType, nil
	default:
		return "", fmt.Errorf("unsupported image type")
	}
}
func imageExtension(contentType string) string {
	switch contentType {
	case "image/jpeg":
		return ".jpg"
	case "image/png":
		return ".png"
	case "image/webp":
		return ".webp"
	default:
		return ""
	}
}
