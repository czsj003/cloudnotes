# Day 3 Notes

## Goal

Implement secure backend authentication so users can register, log in,
and access routes under their own verified identity.

## Completed

- Added the User model with normalized unique email addresses.
- Hid password hashes from normal database queries.
- Added registration and login request validation.
- Added bcrypt password hashing and password comparison.
- Added JWT creation, verification, expiration, issuer, and audience checks.
- Added registration and login services and controllers.
- Added the `requireAuth` middleware and Express current-user typing.
- Added protected `GET /api/auth/me` access.
- Added consistent responses for duplicate email, invalid credentials, and invalid tokens.
- Added authentication API documentation and environment configuration.
- Verified authentication behavior with API integration tests.

## Tech Stack

- Node.js
- Express
- TypeScript
- MongoDB and Mongoose
- Zod
- bcryptjs
- JSON Web Token

## Next Step

Build the React authentication experience with registration and login
forms, AuthContext, Axios token handling, protected routes, and logout.
