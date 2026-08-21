# Cloud Notes Portfolio Guide

## Project Summary

Cloud Notes + File Vault is a full-stack personal cloud workspace. Users can
create notes and securely manage private files. MongoDB stores structured data
and metadata, while AWS S3 stores private file content.

## Core Features

- JWT authentication and user-scoped Notes CRUD
- Private S3 uploads and presigned downloads
- Tags, search, filtering, sorting, and pagination
- Dashboard statistics and storage quota warnings
- Responsive accessible UI, rate limiting, and upload validation

## Architecture

```text
React + TypeScript
        | HTTPS / JSON / multipart
        v
Node.js + Express + TypeScript
        |
        +---- MongoDB: users, notes, file metadata
        +---- AWS S3: private file contents
```

## Security Highlights

- Private S3 bucket and short-lived presigned URLs
- JWT-protected routes and user-scoped database queries
- Password hashing, CORS, Helmet, and rate limiting
- Upload size, quota, extension, MIME, and signature validation
- Internal S3 keys excluded from public responses

## Technical Challenges

Every private query includes the authenticated user ID. S3 and MongoDB
operations include rollback or retry-safe ordering. Downloads are authorized
before a short-lived URL is generated.

## Recommended Screenshots

Never display passwords, tokens, cloud keys, or database credentials.

1. Login page
2. Dashboard statistics and storage
3. Notes list and editor
4. File Vault and file detail
5. Upload or validation feedback
6. Mobile dashboard and File Vault

## Suggested Demo Data

- Notes: AWS S3 Security Checklist, Interview Preparation, Release Notes
- Files: resume.pdf, architecture.png, interview-notes.md
- Tags: aws, project, interview, resume, important

## Interview Introduction

I built a full-stack cloud workspace where users can create notes and securely
upload private files to AWS S3. MongoDB stores metadata, while files remain in
a private bucket. The backend enforces ownership, quotas, content validation,
rate limiting, and short-lived presigned downloads.

## Resume Bullet

Built a full-stack cloud notes and file platform using React, TypeScript,
Node.js, Express, MongoDB, and AWS S3, implementing JWT authentication,
user-scoped authorization, presigned downloads, storage quotas, search,
pagination, automated tests, and responsive UI.

## Future Improvements

- HttpOnly cookies, CSRF protection, email verification, and password reset
- Redis rate limiting, antivirus scanning, previews, folders, E2E tests, CI/CD
