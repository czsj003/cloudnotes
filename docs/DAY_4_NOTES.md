# Day 4 Notes

## Goal

Build the frontend authentication experience and connect the React
application to the backend authentication API.

## Completed

- Added shared frontend authentication and API response types.
- Added centralized JWT access-token storage.
- Added an Axios API client with Bearer token request handling.
- Added automatic invalid-session cleanup after 401 responses.
- Added registration, login, and current-user API functions.
- Added AuthContext, AuthProvider, and session restoration.
- Separated the `useAuth` hook from the Provider to preserve reliable Fast Refresh.
- Added protected and public-only routing.
- Added login and registration forms with accessible validation messages.
- Added React Hook Form and Zod client-side validation.
- Added a protected Dashboard placeholder and logout behavior.
- Added a frontend 404 page and responsive authentication styling.
- Verified protected redirects, registration, login failure, login success, refresh persistence, public-only redirects, logout, and invalid-session cleanup in the browser.
- Verified the mobile login layout at a 390-by-844 viewport.
- Confirmed the browser console had no warnings or errors.

## Tech Stack

- React
- TypeScript
- React Router
- Axios
- React Hook Form
- Zod
- Lucide React
- CSS
- JWT authentication

## Next Step

Implement the Notes backend API with a user-scoped Note model, CRUD
operations, search, tag filtering, sorting, validation, and authorization.
