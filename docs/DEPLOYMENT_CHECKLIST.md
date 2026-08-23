# Deployment Checklist

## Local Verification

- [x] Backend `npm run check` and `npm run test:all` pass.
- [x] Frontend `npm run check` passes.
- [x] Both dependency audits pass.
- [x] Git is clean and no secrets are tracked.

## Backend Environment

- [x] `NODE_ENV=production`.
- [x] `CLIENT_URL` exactly matches the frontend HTTPS origin.
- [x] MongoDB and AWS credentials are configured in Render.
- [x] JWT secret is strong and private.
- [x] `TRUST_PROXY_HOPS=1` behind one trusted proxy.
- [x] Rate limits are reviewed.

## Frontend Environment

- [x] `VITE_API_URL` points to the backend `/api` URL.
- [x] No secret uses a `VITE_` prefix.
- [x] Direct React Router URLs load successfully.

## MongoDB and AWS S3

- [ ] Replace the retained MongoDB user with a dedicated production user in a future hardening pass.
- [x] S3 Block Public Access remains enabled.
- [x] IAM access is limited to required bucket operations.
- [x] Upload, download, and deletion work after deployment.

## Security and Operations

- [x] Helmet, CORS, JWT, rate limiting, and upload validation work.
- [x] User-level data isolation is verified.
- [x] Production responses do not expose stack traces.
- [x] `/api/health` and `/api/health/ready` return HTTP 200.
- [x] Render uses `/api/health/ready`.
- [x] Rollback and secret rotation steps are documented.

## Portfolio Release

- [x] README and technical documents are current.
- [x] Demo content contains no credentials or private information.
- [x] Live frontend and backend URLs are added after deployment.
