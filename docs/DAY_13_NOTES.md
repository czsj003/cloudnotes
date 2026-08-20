# Day 13 Notes

## Goal

Harden the application before deployment with API rate limiting, stronger
upload validation, storage quota warnings, reverse-proxy support, security
tests, and production deployment documentation.

## Completed

- Added general API and stricter authentication request limits.
- Added standard RateLimit response headers and trusted-proxy settings.
- Kept the health endpoint outside application rate limiting.
- Added extension-to-MIME and basic file-signature validation.
- Rejected binary content disguised as text files.
- Centralized frontend upload restrictions and validation.
- Added warning, critical, and full storage states.
- Added an automated security smoke test.
- Added a production deployment checklist.
- Documented the in-memory rate limiter's deployment limitation.

## Tech Stack

- Node.js
- Express
- TypeScript
- express-rate-limit
- Helmet
- Multer and Buffer inspection
- React
- MongoDB
- AWS S3
- Accessible CSS status states

## Next Step

Perform final end-to-end QA, improve automated coverage, review errors and
documentation, and prepare portfolio screenshots and project presentation.
