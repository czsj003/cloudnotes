# Deployment Checklist

## Backend Environment

- Set `NODE_ENV=production`.
- Set `CLIENT_URL` to the deployed frontend HTTPS URL.
- Use a strong JWT secret with at least 32 characters.
- Configure production MongoDB and AWS credentials.
- Set `TRUST_PROXY_HOPS=1` when running behind one trusted proxy.
- Review API and authentication rate limits.

## Frontend Environment

- Set `VITE_API_URL` to the deployed backend API URL.
- Use HTTPS for frontend and backend URLs.
- Rebuild the frontend after changing environment variables.

## MongoDB

- Restrict database network access.
- Use a dedicated least-privilege database user.
- Never expose the MongoDB connection string in frontend code.

## AWS S3

- Keep the bucket private and enable Block Public Access.
- Use a dedicated least-privilege IAM identity.
- Never expose AWS credentials in frontend code.
- Review object lifecycle and versioning settings.

## Application Security

- Confirm Helmet and production CORS are enabled.
- Confirm API and authentication rate limits are enabled.
- Confirm users cannot access another user's notes or files.
- Confirm upload size, MIME, extension, signature, and quota checks.

## Verification

```bash
cd backend
npm run typecheck
npm run build
npm run typecheck:security-test
npm run test:security
```

Run the existing smoke tests when MongoDB and AWS are available.

```bash
npm run test:auth
npm run test:notes
npm run test:files
npm run test:upload
npm run test:lifecycle
npm run test:dashboard
```

```bash
cd frontend
npm run lint
npm run build
```

## Multi-instance Deployment

The default limiter uses process memory and is suitable for development or
a single backend process. Use a shared store such as Redis when deploying
multiple backend instances.
