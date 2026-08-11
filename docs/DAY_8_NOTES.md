# Day 8 Notes

## Goal

Connect the backend to a private AWS S3 bucket and implement secure,
validated file uploads.

## Completed

- Created a private S3 bucket with Block Public Access enabled.
- Added a least-privilege IAM policy for Cloud Notes objects.
- Added the AWS SDK for JavaScript v3 and Multer.
- Added lazy S3 configuration and client creation.
- Added a file MIME-type and extension allowlist.
- Added sanitized filenames and user-scoped S3 object keys.
- Added Multer memory uploads with file, field, part, and size limits.
- Added multipart tags and description validation.
- Added user storage quota validation.
- Added SHA-256 checksums and S3 server-side encryption.
- Added S3 upload and database-failure rollback services.
- Added the authenticated `POST /api/files` endpoint.
- Added structured Multer error responses.
- Added a real S3 upload smoke test with automatic S3, metadata, and user cleanup.
- Verified missing files, wrong multipart fields, disallowed MIME types and extensions, oversized files, tag normalization, storage quotas, and safe public responses.
- Corrected the local S3 region to match the bucket's `us-east-2` region.
- Corrected the multipart part limit for one file plus two text fields.
- Removed one orphaned metadata record left by the earlier test cleanup bug.
- Verified the existing Auth, Notes, and Files tests still pass.

## Tech Stack

- Node.js
- Express
- TypeScript
- Multer
- AWS SDK for JavaScript v3
- AWS S3
- AWS IAM
- MongoDB and Mongoose
- Zod
- JWT authentication

## Next Step

Implement secure file downloads with short-lived presigned URLs and add
complete S3-aware file deletion.
