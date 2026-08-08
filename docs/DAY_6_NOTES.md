# Day 6 Notes

## Goal

Build the authenticated Notes frontend and verify the complete browser-to-API workflow.

## Completed

- Added shared Note and paginated-response TypeScript types.
- Added the Notes API client for list, detail, create, update, and delete operations.
- Added tag parsing, date formatting, text truncation, and debounced-input utilities.
- Built reusable note cards, the create form, toolbar filters, pagination, and confirmation dialog.
- Built the Notes list and Note detail pages and connected them to protected routes.
- Added search, tag filtering, sorting, pagination, validation, loading, empty, and error UI states.
- Updated the authenticated layout and Dashboard navigation for Notes.
- Verified the frontend with lint and production-build checks.
- Tested the UI in the browser with the provided test account.
- Created seven persistent Day 6 sample notes and confirmed that they remain in the account.
- Verified title validation, tag normalization, pagination, search, tag filtering, A–Z/Z–A sorting, editing, and responsive layout.
- Opened the delete confirmation dialog and cancelled it; no persistent test note was deleted.
- Confirmed that the browser console has no warnings or errors during the successful workflow.

## Tech Stack

- React
- TypeScript
- React Router
- Axios
- React Hook Form
- Zod
- Node.js and Express Notes API
- MongoDB and Mongoose

## Next Step

Start Day 7 by designing the File Vault metadata model and upload interface, then prepare the backend for private AWS S3 uploads.
