package storage

import (
	"context"
	"fmt"
	"io"
	"log"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/google/uuid"

	"github.com/minio/minio-go/v7"
	"github.com/minio/minio-go/v7/pkg/credentials"
)

type StorageService struct {
	client        *minio.Client
	bucketName    string
	avatarBucket  string
	publicBaseURL string
}

func NewMinIOStorage(
	endpoint, accessKey, secretKey string,
	useSSL bool,

) (*StorageService, error) {
	client, err := minio.New(endpoint, &minio.Options{
		Creds:  credentials.NewStaticV4(accessKey, secretKey, ""),
		Secure: useSSL,
		Region: "us-east-1",
	})
	if err != nil {
		return nil, fmt.Errorf("failed to init minio: %w", err)
	}

	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	recordingBucket := "huddle-recordings"
	avatarBucket := "avatar"

	for _, bucket := range []string{recordingBucket, avatarBucket} {
		exists, err := client.BucketExists(ctx, bucket)
		if err != nil {
			return nil, fmt.Errorf("check bucket %q: %w", bucket, err)
		}

		if !exists {
			if err := client.MakeBucket(ctx, bucket, minio.MakeBucketOptions{
				Region: "us-east-1",
			}); err != nil {
				return nil, fmt.Errorf("create bucket %q: %w", bucket, err)
			}
		}
	}

	return &StorageService{
		client:        client,
		bucketName:    recordingBucket,
		avatarBucket:  avatarBucket,
		publicBaseURL: strings.TrimRight(endpoint, "/"),
	}, nil
}

// Uploads a local file to MinIO
func (s *StorageService) UploadAudioStream(ctx context.Context, objectName string, reader io.Reader, size int64, contentType string) error {
	if contentType == "" {
		contentType = "audio/wav"
	}

	info, err := s.client.PutObject(ctx, s.bucketName, objectName, reader, size, minio.PutObjectOptions{
		ContentType: contentType,
	})

	if err != nil {
		return fmt.Errorf("failed to upload audio object: %w", err)
	}

	log.Printf("Successfully uploaded %s (%d bytes) to MinIO", objectName, info.Size)
	return nil
}

// download from MinIO

func (s *StorageService) DownloadToTemp(ctx context.Context, objectName string) (string, error) {
	ext := filepath.Ext(objectName)
	if ext == "" {
		ext = ".webm"
	}
	tmpPath := filepath.Join(os.TempDir(), uuid.New().String()+ext)

	err := s.client.FGetObject(ctx, s.bucketName, objectName, tmpPath, minio.GetObjectOptions{})
	if err != nil {
		return "", fmt.Errorf("download from minio: %w", err)
	}

	return tmpPath, nil
}
func (s *StorageService) AvatarURL(key string) string {
	if key == "" || s.publicBaseURL == "" {
		return ""
	}

	parts := strings.Split(key, "/")
	for i, part := range parts {
		parts[i] = url.PathEscape(part)
	}

	return s.publicBaseURL + "/" +
		s.avatarBucket + "/" +
		strings.Join(parts, "/")
}

func (s *StorageService) PresignedAvatarURL(
	ctx context.Context,
	key string,
) (string, error) {
	if key == "" {
		return "", nil
	}

	expiry := 15 * time.Minute

	u, err := s.client.PresignedGetObject(
		ctx,
		"avatar",
		key,
		expiry,
		nil,
	)
	if err != nil {
		return "", fmt.Errorf("generate avatar URL: %w", err)
	}

	return u.String(), nil
}

// Uploads a local file to MinIO
func (s *StorageService) UploadAvatar(
	ctx context.Context,
	objectName string,
	reader io.Reader,
	size int64,
	contentType string,
) error {
	if contentType == "" {
		return fmt.Errorf("avatar content type is required")
	}

	info, err := s.client.PutObject(
		ctx,
		"avatar",
		objectName,
		reader,
		size,
		minio.PutObjectOptions{
			ContentType: contentType,
		},
	)
	if err != nil {
		return fmt.Errorf("failed to upload avatar: %w", err)
	}

	log.Printf(
		"Successfully uploaded avatar %s (%d bytes)",
		objectName,
		info.Size,
	)
	return nil
}
