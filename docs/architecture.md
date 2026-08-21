# Cloud Notes Architecture

## Overview

Cloud Notes + File Vault is a full-stack personal cloud workspace. The React
frontend communicates with an Express API. MongoDB stores users, notes, and
file metadata. AWS S3 stores actual private file content.

## System Diagram

```text
Browser
  | HTTPS / JSON / multipart / Bearer JWT
  v
React + TypeScript frontend
  |
  v
Express + TypeScript API
  |
  +---- MongoDB: users, notes, file metadata
  +---- AWS S3: private file contents
```

## Frontend Responsibilities

- Authentication state and protected routes
- Dashboard, Notes, and File Vault interfaces
- Upload progress, search, filtering, sorting, and pagination
- Loading, empty, success, error, and storage-warning states
- Accessible dialogs, notifications, announcements, and error fallback

## Backend Responsibilities

- Environment and request validation
- Authentication and user-level authorization
- Notes and file metadata CRUD
- Upload size, type, signature, and storage quota validation
- S3 upload, deletion, and presigned download URLs
- Rate limiting, errors, health monitoring, and graceful shutdown

## Authentication Flow

1. User submits credentials.
2. Backend validates them and compares the password hash.
3. Backend returns a JWT used in protected requests.
4. Backend verifies the token and confirms the user still exists.

## Upload Flow

1. Frontend checks file size, empty content, and extension.
2. Backend verifies authentication, MIME, extension, and basic signature.
3. Backend checks quota and creates a user-scoped S3 key.
4. Backend uploads to S3 and stores metadata in MongoDB.
5. If metadata storage fails, the backend attempts to remove the object.

## Download and Delete Flows

Downloads use both file ID and user ID before creating a short-lived URL.
Deletion removes the S3 object before metadata so failed storage deletions
remain retryable.

## Security Boundary

The frontend is not trusted to enforce authorization. Every private backend
query includes the authenticated user ID. Helmet, CORS, rate limiting, upload
limits, content validation, private S3, and temporary URLs add protection.
