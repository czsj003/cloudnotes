# Deployment Checklist

## Local Verification

- [ ] Backend `npm run check` and `npm run test:all` pass.
- [ ] Frontend `npm run check` passes.
- [ ] Both dependency audits pass.
- [ ] Git is clean and no secrets are tracked.

## Backend Environment

- [ ] `NODE_ENV=production`.
- [ ] `CLIENT_URL` exactly matches the frontend HTTPS origin.
- [ ] Dedicated MongoDB and AWS credentials are configured.
- [ ] JWT secret is strong and private.
- [ ] `TRUST_PROXY_HOPS=1` behind one trusted proxy.
- [ ] Rate limits are reviewed.

## Frontend Environment

- [ ] `VITE_API_URL` points to the backend `/api` URL.
- [ ] No secret uses a `VITE_` prefix.
- [ ] Direct React Router URLs load successfully.

## MongoDB and AWS S3

- [ ] MongoDB uses a dedicated least-privilege user.
- [ ] S3 Block Public Access remains enabled.
- [ ] IAM access is limited to required bucket operations.
- [ ] Upload, download, and deletion work after deployment.

## Security and Operations

- [ ] Helmet, CORS, JWT, rate limiting, and upload validation work.
- [ ] User-level data isolation is verified.
- [ ] Production responses do not expose stack traces.
- [ ] `/api/health` and `/api/health/ready` return HTTP 200.
- [ ] Render uses `/api/health/ready`.
- [ ] Rollback and secret rotation steps are understood.

## Portfolio Release

- [ ] README and technical documents are current.
- [ ] Demo content contains no credentials or private information.
- [ ] Live frontend and backend URLs are added after deployment.
