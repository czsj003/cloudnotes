# Day 2 Notes

## Goal

Build a reliable backend foundation and connect the API to the Cloud Notes
MongoDB database.

## Completed

- Added Zod environment-variable validation.
- Connected Mongoose to MongoDB Atlas.
- Explicitly configured the `cloud_notes` database name.
- Added reusable success response and API error helpers.
- Added centralized 404 and error-handling middleware.
- Added MongoDB validation, cast, and duplicate-key error handling.
- Expanded the health endpoint with environment, database, uptime, and timestamp data.
- Added secure CORS, Helmet, and request body limits.
- Added graceful HTTP server and MongoDB shutdown handling.
- Verified MongoDB connectivity, JSON 404 responses, builds, and type checking.

## Tech Stack

- Node.js
- Express
- TypeScript
- MongoDB Atlas
- Mongoose
- Zod
- Helmet
- CORS

## Next Step

Implement user registration, password hashing, login, JWT access tokens,
request validation, and protected API routes.
