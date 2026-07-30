# Cloud Notes + File Vault

A full-stack personal cloud workspace for managing notes and securely
storing private files.

## Project Status

Currently under development.

## Core Features

- User registration and login
- JWT authentication
- User-scoped notes
- Private file uploads to AWS S3
- File metadata stored in MongoDB
- Secure downloads using presigned URLs
- File and note tags
- Search and filtering
- Storage usage dashboard

## Tech Stack

### Frontend

- React
- TypeScript
- Vite
- React Router
- Axios

### Backend

- Node.js
- Express
- TypeScript
- MongoDB
- Mongoose

### Cloud

- AWS S3
- AWS IAM

## Project Structure

- `frontend`: React web application
- `backend`: Express API
- `docs`: architecture and database documentation

## Local Development

### Frontend

```bash
cd frontend
npm install
npm run dev