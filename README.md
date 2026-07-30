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
```

The frontend runs at `http://localhost:5173`.

### Backend

```bash
cd backend
npm install
npm run dev
```

The backend API runs at `http://localhost:5000`.

Use the health endpoint to confirm that the API is running:

```text
GET http://localhost:5000/api/health
```

## Environment Variables

Each application includes an `.env.example` file. Copy it to `.env`
before starting local development.

### Frontend

```env
VITE_API_URL=http://localhost:5000/api
```

### Backend

```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173

MONGODB_URI=mongodb_connection_string
MONGODB_DB_NAME=cloud_notes
JWT_SECRET=replace_with_a_secure_random_secret

AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key_id
AWS_SECRET_ACCESS_KEY=your_secret_access_key
AWS_S3_BUCKET_NAME=your_private_bucket_name
```

Never commit `.env` files, AWS credentials, database credentials, or JWT
secrets. Commit only the provided `.env.example` files.

## Documentation

- [Architecture](docs/architecture.md)
- [Database design](docs/database-design.md)

## Backend Foundation

The Express API includes:

- Validated environment variables
- MongoDB connection management
- Centralized JSON error handling
- Consistent success responses
- API and database health monitoring
- Graceful server shutdown

## Health Check

```http
GET /api/health
```

The health endpoint reports the application environment, database
connection state, process uptime, and current timestamp.
