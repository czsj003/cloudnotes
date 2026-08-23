# Cloud Notes + File Vault

A full-stack personal cloud workspace for managing notes and securely
storing private files.

## Project Status

Production-deployed portfolio MVP with automated tests, security hardening,
continuous integration, deployment configuration, and final handoff docs.

## Live Application

- Frontend: https://cloudnotes-pearl.vercel.app
- Backend API: https://cloud-notes-api-2q7r.onrender.com
- API readiness: https://cloud-notes-api-2q7r.onrender.com/api/health/ready

The backend runs on a free Render instance, so its first request after a
period of inactivity may take about a minute while the service wakes up.

## Core Features

- User registration and login
- JWT authentication
- User-scoped notes
- Private file uploads to AWS S3
- File metadata stored in MongoDB
- Secure downloads using presigned URLs
- File and note tags
- Search and filtering
- Storage usage dashboard

## Tech Stack

### Frontend

- React
- TypeScript
- Vite
- React Router
- Axios

### Backend

- Node.js
- Express
- TypeScript
- MongoDB
- Mongoose

### Cloud

- AWS S3
- AWS IAM

## Project Structure

- `frontend`: React web application
- `backend`: Express API
- `docs`: architecture and database documentation

## Local Development

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

If that port is already occupied, Vite may select another local port such as
`5174`. In development, the API accepts HTTP requests from `localhost` and
`127.0.0.1` on dynamic ports. Production still accepts only `CLIENT_URL`.

### Backend

```bash
cd backend
npm install
npm run dev
```

The backend API runs at `http://localhost:5000`.

Use the health endpoint to confirm that the API is running:

```text
GET http://localhost:5000/api/health
```

## Environment Variables

Each application includes an `.env.example` file. Copy it to `.env`
before starting local development.

### Frontend

```env
VITE_API_URL=http://localhost:5000/api
```

### Backend

```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173

MONGODB_URI=mongodb_connection_string
MONGODB_DB_NAME=cloud_notes
JWT_SECRET=replace_with_a_secure_random_secret_at_least_32_characters
JWT_EXPIRES_IN_SECONDS=604800

AWS_REGION=us-east-2
AWS_ACCESS_KEY_ID=your_access_key_id
AWS_SECRET_ACCESS_KEY=your_secret_access_key
AWS_S3_BUCKET_NAME=your_private_bucket_name
MAX_FILE_SIZE_BYTES=10485760
DOWNLOAD_URL_EXPIRES_IN_SECONDS=300
API_RATE_LIMIT_WINDOW_MS=900000
API_RATE_LIMIT_MAX_REQUESTS=300
AUTH_RATE_LIMIT_WINDOW_MS=900000
AUTH_RATE_LIMIT_MAX_REQUESTS=10
TRUST_PROXY_HOPS=0
```

Never commit `.env` files, AWS credentials, database credentials, or JWT
secrets. Commit only the provided `.env.example` files.

## Documentation

- [Architecture](docs/architecture.md)
- [Database design](docs/database-design.md)
- [Day 1 notes](docs/DAY_1_NOTES.md)
- [Day 2 notes](docs/DAY_2_NOTES.md)
- [Day 3 notes](docs/DAY_3_NOTES.md)
- [Day 4 notes](docs/DAY_4_NOTES.md)
- [Day 5 notes](docs/DAY_5_NOTES.md)
- [Day 6 notes](docs/DAY_6_NOTES.md)
- [Day 7 notes](docs/DAY_7_NOTES.md)
- [Day 8 notes](docs/DAY_8_NOTES.md)
- [Day 9 notes](docs/DAY_9_NOTES.md)
- [Day 10 notes](docs/DAY_10_NOTES.md)
- [Day 11 notes](docs/DAY_11_NOTES.md)
- [Day 12 notes](docs/DAY_12_NOTES.md)
- [Day 13 notes](docs/DAY_13_NOTES.md)
- [Day 14 notes](docs/DAY_14_NOTES.md)
- [Day 15 notes](docs/DAY_15_NOTES.md)
- [Day 16 notes](docs/DAY_16_NOTES.md)
- [Deployment checklist](docs/DEPLOYMENT_CHECKLIST.md)
- [Deployment guide](docs/DEPLOYMENT_GUIDE.md)
- [QA checklist](docs/QA_CHECKLIST.md)
- [Portfolio guide](docs/PORTFOLIO_GUIDE.md)
- [Final handoff](docs/FINAL_HANDOFF.md)

## Backend Foundation

The Express API includes:

- Validated environment variables
- MongoDB connection management
- Centralized JSON error handling
- Consistent success responses
- API and database health monitoring
- Graceful server shutdown

## Health Check

```http
GET /api/health
```

The health endpoint reports the application environment, database
connection state, process uptime, and current timestamp.

### Readiness Check

```http
GET /api/health/ready
```

The readiness endpoint returns HTTP 200 only when MongoDB is connected.
Deployment platforms should use it before routing production traffic.

## Authentication API

### Register

```http
POST /api/auth/register
```

### Login

```http
POST /api/auth/login
```

### Current User

```http
GET /api/auth/me
Authorization: Bearer <token>
```

Passwords are hashed before storage. Protected routes verify JWT access
tokens and confirm that the referenced user still exists.

## Development Journal

Each development day has a `docs/DAY_X_NOTES.md` entry containing the
day's goal, completed work, technology used, and next step. Updating this
file is part of the completion checklist for every future development day.

## Frontend Authentication

The React application includes:

- Registration and login forms
- React Hook Form and Zod validation
- Global authentication state through AuthContext
- Axios JWT request interception
- Session restoration through `/api/auth/me`
- Protected and public-only routes
- Automatic logout when a token becomes invalid

The MVP stores the access token in localStorage. A production hardening
step would migrate authentication to secure HttpOnly cookies with CSRF
protection.

## Notes API

All Notes routes require a Bearer access token. Every database operation
also includes the authenticated user's ID, preventing users from reading,
updating, or deleting another user's notes.

### List Notes

```http
GET /api/notes
```

Supported query parameters:

- `search`
- `tag`
- `sort`
- `page`
- `limit`

### Create Note

```http
POST /api/notes
```

### Get Note

```http
GET /api/notes/:id
```

### Update Note

```http
PATCH /api/notes/:id
```

### Delete Note

```http
DELETE /api/notes/:id
```

## Notes Frontend

Authenticated users can manage their personal notes from the React UI:

- Create notes with a title, content, and normalized tags
- Browse notes with server-backed pagination
- Search titles and content
- Filter by tag and change the sort order
- Open a note detail page and save edits
- Review a confirmation dialog before deletion
- See loading, empty, validation, and request-error states

The frontend calls only the authenticated Notes API. The backend applies
the current user's ID to every query, so notes remain isolated by account.

## File Metadata API

All File routes require a Bearer access token. Every database query also
includes the authenticated user's ID. Internal storage fields such as
`storedName` and `s3Key` are not exposed by public API responses.

### List Files

```http
GET /api/files
```

Supported query parameters:

- `search`
- `tag`
- `sort`
- `page`
- `limit`

### Get File Metadata

```http
GET /api/files/:fileId
```

### Update File Metadata

```http
PATCH /api/files/:fileId
```

### Upload File

```http
POST /api/files
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

Multipart fields:

- `file`: required single file
- `tags`: optional comma-separated tags
- `description`: optional description

Allowed file extensions:

- PDF
- JPG and JPEG
- PNG
- TXT
- Markdown
- DOC
- DOCX

Uploads are limited to 10 MB by default. The backend validates the request,
checks the user's storage quota, generates a user-scoped S3 object key,
uploads the object to a private S3 bucket, and then stores metadata in
MongoDB.

If the database write fails after S3 succeeds, the backend attempts to
remove the uploaded object so storage and metadata do not become detached.

### Create Download URL

```http
GET /api/files/:fileId/download
Authorization: Bearer <token>
```

The backend verifies file ownership and confirms that the private S3 object
is accessible before returning a short-lived presigned URL. Download URLs
expire after five minutes by default and include an attachment filename.
Internal fields such as `s3Key` are never returned.

### Delete File

```http
DELETE /api/files/:fileId
Authorization: Bearer <token>
```

The backend verifies file ownership, deletes the S3 object, and then removes
the MongoDB metadata. If S3 deletion fails, metadata remains available so the
operation can be retried safely. In a versioned bucket, S3 creates a delete
marker unless a specific object version is deleted.

## File Vault Frontend

Authenticated users can manage private S3 files from the React UI:

- Upload supported files up to 10 MB with optional tags and a description
- Track upload progress and review clear validation or API errors
- Browse, search, filter, sort, and paginate file metadata
- Open a file detail page and edit its tags or description
- Download files through short-lived presigned S3 URLs
- Confirm before permanently deleting a file from S3 and MongoDB
- Use the File Vault layout on desktop and mobile screen sizes

The frontend sends uploads as `multipart/form-data`. Axios chooses the
correct request content type and multipart boundary automatically; the
shared API client must not force every request to `application/json`.

## Dashboard

The authenticated dashboard provides a user-scoped overview of the cloud
workspace:

- Total note count
- Total file count
- Storage used, remaining, and percentage
- Five most recently edited notes
- Five most recently uploaded files
- Direct navigation to note and file details

Dashboard queries always include the authenticated user's ID. File storage
usage is calculated from MongoDB metadata without listing or downloading
objects from S3.

## User Feedback and Accessibility

The frontend includes reusable feedback and keyboard-accessibility features:

- Success, error, and informational toast notifications
- Automatic toast dismissal and manual close controls
- Session-expiration feedback
- Accessible confirmation dialogs with focus trapping
- Escape-key dialog cancellation
- Focus restoration after a dialog closes
- Skip-to-content navigation
- Route announcements and descriptive page titles
- Reduced-motion support

## Security Hardening

The API uses Helmet security headers, environment-aware CORS, general API
rate limiting, stricter authentication rate limiting, JWT authentication,
user-scoped database queries, private S3 objects, upload size and quota
checks, and extension, MIME, and basic file-signature validation.

The built-in limiter uses process memory and is appropriate for local
development or one backend instance. A multi-instance deployment should use
a shared rate-limit store such as Redis.

## Deployment

Review the [deployment checklist](docs/DEPLOYMENT_CHECKLIST.md) before
deploying the frontend or backend.

## Testing

Run backend checks with `cd backend && npm run check`. Run the MongoDB and
AWS integration suite with `npm run test:all`.

Run frontend linting, unit and component tests, and the production build with
`cd frontend && npm run check`. Use `npm run test:watch` during development.

## Portfolio

See the [Portfolio Guide](docs/PORTFOLIO_GUIDE.md) for the project summary,
interview introduction, resume bullet, demo data, and screenshot suggestions.
Use the [QA Checklist](docs/QA_CHECKLIST.md) before presenting or deploying.

## Continuous Integration

GitHub Actions runs backend type checking and builds, frontend linting,
tests and builds, and dependency audits for pushes and pull requests to main.
Integration tests requiring MongoDB and AWS credentials remain local by
default so production secrets are not required by CI.

## Production Deployment

The React frontend is deployed to Vercel at
https://cloudnotes-pearl.vercel.app. The Express API is deployed to Render at
https://cloud-notes-api-2q7r.onrender.com and uses the database-aware
`/api/health/ready` health check. The repository includes `render.yaml`,
`frontend/vercel.json`, CI, and complete deployment and rollback
documentation. See the [Deployment Guide](docs/DEPLOYMENT_GUIDE.md).
