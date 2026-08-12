# Day 9 Notes

## Goal

Implement secure file downloads with short-lived S3 presigned URLs and
complete S3-aware file deletion.

## Completed

- Added the AWS S3 request presigner package.
- Added configurable download URL expiration with a five-minute default.
- Added private internal file storage records without exposing S3 keys.
- Added safe Content-Disposition filename encoding.
- Added S3 object accessibility checks before signing downloads.
- Added short-lived GetObject presigned URLs.
- Added the authenticated file download endpoint.
- Added S3-aware file deletion.
- Deleted S3 objects before removing MongoDB metadata.
- Added repeated-delete and missing-object handling.
- Preserved user-level authorization for downloads and deletion.
- Added a real upload, download, and deletion lifecycle smoke test.
- Verified downloaded content and Content-Disposition headers.
- Verified cross-user download and deletion protection.
- Verified S3 objects and MongoDB metadata are removed.
- Handled S3 `403` and `404` object checks for least-privilege IAM policies.
- Verified the existing Auth, Notes, Files, and Upload tests still pass.
- Updated the README API and environment documentation.

## Tech Stack

- Node.js
- Express
- TypeScript
- AWS SDK for JavaScript v3
- AWS S3
- S3 presigned URLs
- MongoDB and Mongoose
- JWT authentication

## Next Step

Build the React File Vault interface with file upload, list, search,
filtering, download, deletion, metadata editing, and responsive states.
