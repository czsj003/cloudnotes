# Cloud Notes Architecture

## Overview

Cloud Notes + File Vault is a personal cloud workspace.

The React frontend communicates with an Express API. MongoDB stores
users, notes, and file metadata. AWS S3 stores actual file contents.

## Components

### React frontend

Responsible for:

- Authentication forms
- Dashboard
- Notes interface
- File upload interface
- Search and filtering
- Loading and error states

### Express backend

Responsible for:

- Authentication
- JWT verification
- Notes CRUD
- User-level authorization
- File validation
- S3 uploads and deletion
- Presigned download URLs
- Database access

### MongoDB

Stores:

- Users
- Notes
- File metadata

### AWS S3

Stores:

- Uploaded file contents

The S3 bucket remains private.

## Upload flow

1. User selects a file.
2. Frontend sends multipart form data to the backend.
3. Backend verifies the JWT.
4. Backend validates file size and type.
5. Backend creates a unique S3 key.
6. Backend uploads the file to S3.
7. Backend stores metadata in MongoDB.
8. Backend returns the created file record.

## Download flow

1. User requests a file download.
2. Backend verifies the JWT.
3. Backend loads the file record.
4. Backend confirms that the file belongs to the current user.
5. Backend generates a short-lived presigned URL.
6. Frontend opens the URL.
7. Browser downloads the object from S3.