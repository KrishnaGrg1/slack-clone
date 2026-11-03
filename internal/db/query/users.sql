
-- name: CreateUser :one
INSERT INTO USERS (username,email,password)
VALUES ($1,$2,$3)
RETURNING *;

-- name: GetUserByEmail :one
SELECT * FROM USERS
WHERE email = $1 LIMIT 1;

-- name: GetUserByUserId :one
SELECT * FROM USERS
WHERE id = $1 LIMIT 1;


-- name: UpdateUserProfile :one
Update USERS
set 
    username = $1,
    avatar_url = $2
WHERE
    id = $3
RETURNING *;

-- name: ChangeUserPassword :one
Update USERS
set   
    password = $1
WHERE
    id = $2
RETURNING *;

-- name: DeleteUser :exec
DELETE FROM USERS
WHERE
    id = $1;