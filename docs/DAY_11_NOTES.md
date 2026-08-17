# Day 11 Notes

## Goal

Build a user-scoped dashboard API and frontend overview for notes, files,
storage usage, recently edited notes, and recently uploaded files.

## Completed

- Added a protected `GET /api/dashboard` endpoint.
- Added user-scoped note and file counts.
- Added storage used, remaining, limit, and percentage calculations.
- Added the five most recently edited notes.
- Added the five most recently uploaded files.
- Added Dashboard backend types, service, controller, and route.
- Added an automated Dashboard smoke test with cross-user isolation checks.
- Added frontend Dashboard types and API integration.
- Replaced the placeholder Dashboard with real database statistics.
- Added loading, error, retry, and empty states.
- Added direct links to Notes, File Vault, and detail pages.
- Added responsive Dashboard statistics, storage, and recent-item layouts.
- Verified that internal S3 fields and another user's data are not exposed.

## Tech Stack

- React
- TypeScript
- Axios
- React Router
- Node.js
- Express
- MongoDB
- Mongoose aggregation
- JWT authentication
- CSS responsive layouts

## Next Step

Improve the application polish with toast notifications, reusable feedback
components, stronger accessibility, and final loading and error-state
refinements.
