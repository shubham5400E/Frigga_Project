# FixLog

FixLog is a personal bug and fix journal for developers. It stores each bug with its error message, root cause, fix, optional code snippet, tags, and status so you can find past solutions quickly.

## Problem

Developers often hit the same error twice and spend time debugging it again because fixes live in closed tabs, old commits, or scattered notes. FixLog keeps a structured, searchable record of errors and what resolved them.

## Features

- User registration, login, and logout with JWT authentication.
- Per-user data isolation: each user only sees and edits their own entries.
- Full CRUD for bug entries: title, error message, root cause, fix, optional code snippet, tags, status (`open` or `fixed`), created date, and updated date.
- Validation on both client and server, including requiring `rootCause` and `fix` when `status` is `fixed`.
- Keyword search backed by a MongoDB text index, plus status filter, tag filter, and pagination.
- Delete confirmation dialog, plus loading, empty, success, and error UI states.
- Responsive two-pane desktop layout and single-column mobile layout.

## Tech Stack

- **Frontend**: React, Vite, React Router, plain CSS
- **Backend**: Node.js, Express, Mongoose, JSON Web Tokens (`jsonwebtoken`), `bcrypt`, `cors`, `dotenv`
- **Database**: MongoDB (Atlas for development runs)
- **Testing**: Jest, Supertest, `mongodb-memory-server`

## Architecture

```mermaid
flowchart LR
  Browser["React + Vite Client"] -->|"HTTPS / JSON + Bearer JWT"| Express["Express API Server"]
  Express -->|"Auth & Validation Middleware"| Controllers["Auth & Entry Controllers"]
  Controllers -->|"Mongoose ODM"| MongoDB["MongoDB (Users & BugEntries)"]
```

## Folder Structure

```text
.
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── .env.example
│   └── src/
│       ├── api/
│       ├── components/
│       ├── context/
│       ├── hooks/
│       ├── pages/
│       ├── styles/
│       ├── App.jsx
│       └── main.jsx
├── docs/
│   ├── delete-confirm.png
│   ├── workspace-desktop.png
│   ├── workspace-mobile-detail.png
│   └── workspace-mobile-list.png
├── server/
│   ├── package.json
│   ├── .env.example
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   └── tests/
│       ├── auth.test.js
│       ├── entries.test.js
│       └── testDb.js
├── .gitignore
└── README.md
```

## API Reference

All endpoints return JSON. Errors follow `{ "error": { "message": "...", "details": { ... } } }`.

| Method | Path | Description | Auth |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Check server status | Public |
| `POST` | `/api/auth/register` | Register user and issue JWT | Public |
| `POST` | `/api/auth/login` | Authenticate user and issue JWT | Public |
| `GET` | `/api/auth/me` | Return current user profile | Bearer |
| `GET` | `/api/entries` | List owned entries (`q`, `status`, `tag`, `page`, `limit`) | Bearer |
| `POST` | `/api/entries` | Create a new bug entry | Bearer |
| `GET` | `/api/entries/:id` | Get a single owned bug entry | Bearer |
| `PATCH` | `/api/entries/:id` | Update an owned bug entry | Bearer |
| `DELETE` | `/api/entries/:id` | Delete an owned bug entry | Bearer |

## Setup

1. Install server dependencies:

```bash
cd server
npm install
```

2. Install client dependencies:

```bash
cd client
npm install
```

3. Create local environment files from the examples:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

## Environment Variables

### `server/.env`

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Port for the Express server | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb+srv://...` |
| `JWT_SECRET` | Secret key used to sign JWTs | `long-random-string` |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `CLIENT_URL` | Allowed CORS origin for the client | `http://localhost:5173` |

### `client/.env`

| Variable | Description | Example |
| --- | --- | --- |
| `VITE_API_URL` | Base URL for backend API requests | `http://localhost:5000/api` |

## Run and Test Commands

Run the backend server:

```bash
cd server
npm run dev
```

Run the frontend dev server:

```bash
cd client
npm run dev
```

Build the frontend for production:

```bash
cd client
npm run build
```

Run the backend integration test suite (uses `mongodb-memory-server`):

```bash
cd server
npm test
```

## Screenshots

### Desktop Workspace

![FixLog desktop two-pane workspace](docs/workspace-desktop.png)

### Delete Confirmation

![FixLog delete confirmation dialog](docs/delete-confirm.png)

### Mobile Views

![FixLog mobile list view](docs/workspace-mobile-list.png)

![FixLog mobile detail view](docs/workspace-mobile-detail.png)

## Known Limitations

- MongoDB `$text` search tokenizes whole stemmed words, so partial substrings inside identifiers (such as `REFUS` for `ECONNREFUSED`) do not match.
- JWTs are stored in `localStorage` and logout clears client state without a server-side token blocklist.
- Automated tests cover the Express API and database layer; frontend workflows were verified manually in Chrome across desktop and mobile viewports rather than with a React component test suite.

## AI Development Experience

Antigravity was used to build the project, including scaffolding the Express API and React client, writing the Jest and Supertest suite, running live browser checks, and drafting documentation.

### Code0 tasks

## Code0 tasks

### 1. Access control review
- **How Code0 helped:** Reviewed the entry APIs for cross-user access. It found that all entry routes require authentication, and that read, update and delete check ownership. It found no cross-user access issue.
- **What I verified:** I checked the authentication middleware in `entryRoutes.js`, the `findOwnedEntry` check in `entryController.js` and the existing cross-user test.
- **Outcome:** No code change was needed for access control.

### 2. Test coverage
- **How Code0 helped:** Compared the tests with the routes and validators and listed missing cases, including unauthenticated update and delete, unknown entry IDs and update validation. I then used it to add tests for the high priority cases.
- **What I verified:** I reviewed the new tests and ran `npm test`.
- **Outcome:** Added [number] tests. [passed]/[total] tests pass. The medium and low priority cases are still to be added.

### 3. Refactoring the update logic
- **How Code0 helped:** Suggested replacing the repeated field checks in `updateEntry` with a `mergeEntryPayload` helper.
- **What I verified:** I compared the field list with the old code and ran the tests after the change.
- **Outcome:** The update logic is shorter and the API behaves the same in the tests.
