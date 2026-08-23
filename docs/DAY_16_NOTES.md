# Day 16 Notes

## Goal

Deploy Cloud Notes + File Vault to production, connect the Vercel frontend
to the Render API, verify the complete cloud architecture, and finish the
production handoff.

## Completed

- Deployed the Express backend to Render on the free plan.
- Fixed the Render build so TypeScript development dependencies are
  installed during compilation and pruned afterward.
- Configured the production MongoDB Atlas and AWS S3 environment variables.
- Configured the production Vercel origin for strict backend CORS.
- Deployed the React frontend to Vercel with the Render `/api` base URL.
- Verified liveness, database readiness, authentication, and protected API
  access in production.
- Verified Dashboard, Notes, Files, and unknown SPA routes load directly.
- Completed a self-cleaning production note create, update, search, and
  delete lifecycle test.
- Completed a self-cleaning production S3 upload, presigned download, and
  delete lifecycle test.
- Added the live frontend, backend, and readiness URLs to project docs.
- Updated the deployment checklist and final handoff status.

## Tech Stack

- React, TypeScript, Vite, and Vercel
- Node.js, Express, TypeScript, and Render
- MongoDB Atlas
- AWS S3 and AWS IAM
- JWT authentication, strict CORS, and presigned URLs
- GitHub Actions and Render Blueprint configuration

## Next Step

Use the live application in the portfolio and resume, monitor the free
Render instance during demonstrations, and optionally replace the retained
MongoDB user with a dedicated production user during a future security
hardening pass.
