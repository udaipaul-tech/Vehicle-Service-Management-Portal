# Vehicle Service Management Portal

VSMP is a full-stack vehicle service management application. Customers can book and track services, mechanics can manage assigned jobs, and administrators can manage vehicles, customers, invoices, and payments from one place.

## Built with

- React and Vite for the frontend
- Node.js and Express for the API
- MongoDB with Mongoose for data storage
- JWT authentication with role-based access

## Project structure

```text
client/   React application
server/   Express API and database models
```

## Getting started

### Prerequisites

- Node.js 20 or newer
- MongoDB running locally or a MongoDB connection string

### 1. Configure the server

```bash
cd server
cp .env.example .env
npm install
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

Update `server/.env` with your MongoDB connection string and a private JWT secret. Never commit this file.

### 2. Start the API

```bash
cd server
npm run dev
```

The API runs on `http://localhost:5000` by default.

### 3. Start the frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

### Optional demo data

With MongoDB running and the server environment configured:

```bash
cd server
npm run seed
```

The seed script creates development accounts and sample records. Use only the credentials defined by the seed script in a local environment.

## Useful commands

| Location | Command | Purpose |
| --- | --- | --- |
| `client` | `npm run dev` | Start the frontend in development mode |
| `client` | `npm run build` | Create a production frontend build |
| `client` | `npm run preview` | Preview the production build locally |
| `server` | `npm run dev` | Start the API |
| `server` | `npm run seed` | Load development data |

## Environment variables

The available server settings are documented in [server/.env.example](server/.env.example). At minimum, configure `MONGO_URI` and `JWT_SECRET` before running the API.

## CI

GitHub Actions runs the client build for pushes and pull requests targeting `main`. The workflow is in [.github/workflows/ci.yml](.github/workflows/ci.yml).

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE).
