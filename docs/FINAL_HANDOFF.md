# Cloud Notes Final Handoff

## Status

Cloud Notes + File Vault is a production-deployed portfolio MVP. Code,
tests, security hardening, CI, deployment configuration, and production
verification are complete.

- Frontend: https://cloudnotes-pearl.vercel.app
- Backend API: https://cloud-notes-api-2q7r.onrender.com

## Completed

- JWT authentication and user-scoped authorization
- Notes CRUD, tags, search, sorting, and pagination
- Private S3 uploads, metadata, presigned downloads, and deletion
- Storage quotas, dashboard statistics, and warnings
- Helmet, CORS, rate limiting, and upload content validation
- Accessible responsive UI and React Error Boundary
- Backend integration/security/readiness tests
- Frontend unit and component tests
- GitHub Actions CI
- Render and Vercel configuration
- Deployment, rollback, QA, and portfolio documentation
- Render backend and Vercel frontend production deployment
- Production authentication, notes, files, S3, CORS, and SPA route checks

## Verification

```bash
cd backend
npm run check
npm run test:all
npm audit

cd ../frontend
npm run check
npm audit
```

## Known MVP Limitations

- Access tokens use localStorage instead of HttpOnly cookies.
- Rate limits use process memory instead of Redis.
- Files are buffered in backend memory and do not receive antivirus scanning.
- File previews, folders, password reset, and email verification are omitted.
- Browser end-to-end testing remains manual.

## Recommended Next Version

1. HttpOnly cookies and CSRF protection
2. Redis-backed rate limiting
3. Direct multipart S3 uploads and malware scanning
4. Password reset, email verification, folders, and previews
5. Automated browser E2E tests, logging, and deployment monitoring

## Interview Summary

I built a full-stack cloud workspace with React, TypeScript, Node.js,
Express, MongoDB, and AWS S3. The backend stores file metadata separately,
keeps S3 private, generates temporary downloads, enforces ownership and
quotas, validates uploads, and includes rate limiting, automated tests,
health monitoring, CI, and production deployment configuration.
