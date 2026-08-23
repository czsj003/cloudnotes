# Cloud Notes Deployment Guide

## Live Production URLs

- Frontend: https://cloudnotes-pearl.vercel.app
- Backend API: https://cloud-notes-api-2q7r.onrender.com
- Readiness check: https://cloud-notes-api-2q7r.onrender.com/api/health/ready

Production deployment was completed and verified on August 23, 2026.

## Architecture

```text
Vercel React frontend
        | HTTPS
        v
Render Express API
        |
        +---- MongoDB Atlas
        +---- Private AWS S3 bucket
```

## Before Deployment

```bash
cd backend
npm ci
npm run check
npm run test:all
npm audit

cd ../frontend
npm ci
npm run check
npm audit
```

Confirm that no `.env` file or real credential is tracked by Git.

## Render Backend

1. Push the repository to GitHub.
2. Create a Render Blueprint from the repository.
3. Render reads the root `render.yaml` and builds from `backend`.
4. Configure every environment variable marked `sync: false`.
5. Deploy and verify `/api/health` and `/api/health/ready` return HTTP 200.

Configure these values only in Render:

```text
CLIENT_URL
MONGODB_URI
AWS_REGION
AWS_ACCESS_KEY_ID
AWS_SECRET_ACCESS_KEY
AWS_S3_BUCKET_NAME
```

`CLIENT_URL` must exactly match the final Vercel HTTPS origin.

## Vercel Frontend

1. Import the same repository into Vercel.
2. Set Root Directory to `frontend`.
3. Add `VITE_API_URL=https://your-api.onrender.com/api`.
4. Deploy and copy the final Vercel URL.
5. Set Render `CLIENT_URL` to that exact URL and redeploy the API.

## MongoDB and AWS

- Use a dedicated MongoDB database user and keep its URI in Render only.
- Keep S3 Block Public Access enabled.
- Use a dedicated least-privilege IAM identity.
- Keep AWS credentials in backend secrets only.

## Production Verification

- Register and log in with a deployment test account.
- Verify session restoration and logout.
- Create, edit, search, and delete a temporary note.
- Upload, edit, download, and delete a temporary file.
- Open `/login`, `/dashboard`, `/notes`, `/files`, and an unknown route
  directly in new tabs to verify SPA rewrites.

## Rollback

Use the previous successful Render or Vercel deployment, then verify the
readiness endpoint and core application routes again.

## Secret Rotation

Immediately rotate MongoDB passwords, AWS keys, and JWT secrets if exposed.
Remove exposed values from Git history before publishing; deleting only the
latest copy does not remove a secret from older commits.
