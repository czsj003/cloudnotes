# Day 5 Notes

## Goal

Implement a secure, user-scoped Notes backend API with CRUD, search,
filtering, sorting, and pagination.

## Completed

- Added the Note Mongoose model and user-scoped timestamp and tag indexes.
- Added model-level title, content, and tag validation.
- Added separate create and partial-update validation schemas.
- Prevented partial updates from clearing omitted content and tags.
- Added tag trimming, lowercase normalization, and duplicate removal.
- Added safe regular-expression escaping for search input.
- Added authenticated create, list, detail, update, and delete routes.
- Added title, content, and tag search.
- Added exact tag filtering and allowlisted sorting.
- Added bounded pagination and pagination metadata.
- Enforced authenticated user ownership on every Note database operation.
- Returned 404 when another user attempted to read, edit, or delete a note.
- Added a reusable Notes smoke test with two-user isolation coverage.
- Verified invalid IDs, invalid pagination, empty updates, and deleted notes.
- Verified the existing authentication smoke test still passes.
- Updated Mongoose update options to avoid deprecated API usage.
- Verified all temporary users and notes are removed after testing.

## Tech Stack

- Node.js
- Express
- TypeScript
- MongoDB Atlas
- Mongoose
- Zod
- JWT authentication

## Next Step

Build the frontend Notes experience with the notes list, creation form,
editing, deletion, search, tag filtering, pagination, and loading, error,
and empty states.
