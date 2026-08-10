# Database Design

## User

- `_id`: ObjectId
- `name`: string
- `email`: string, unique
- `passwordHash`: string
- `storageLimitBytes`: number
- `createdAt`: Date
- `updatedAt`: Date

## Note

- `_id`: ObjectId
- `userId`: ObjectId, reference to User
- `title`: string
- `content`: string
- `tags`: string[]
- `createdAt`: Date
- `updatedAt`: Date

## StoredFile

- `_id`: ObjectId
- `userId`: ObjectId, reference to User
- `originalName`: string
- `storedName`: string
- `mimeType`: string
- `extension`: string
- `sizeBytes`: number
- `s3Key`: string
- `tags`: string[]
- `description`: string
- `createdAt`: Date
- `updatedAt`: Date

## Relationships

- One user can have many notes.
- One user can have many files.
- Every note belongs to exactly one user.
- Every file record belongs to exactly one user.
- Actual file contents are stored in AWS S3.
- MongoDB stores only file metadata and the S3 object key.

## File Metadata Rules

- `s3Key` is globally unique.
- File contents are stored in AWS S3, not MongoDB.
- `storedName` and `s3Key` are internal backend fields.
- Public API responses do not expose `userId`, `storedName`, or `s3Key`.
- Every file query is scoped to the authenticated user's ID.
- Tags are normalized to lowercase and duplicate tags are removed.
