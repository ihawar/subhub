# SubHub

SubHub is a production-ready, self-hosted subscription management application designed for proxy and VPN clients (like V2Ray, Xray, Clash, Shadowrocket, Sing-box, etc.). 

Administrators can easily create users, manage their details, and assign raw connection configuration URIs (such as `vless://`, `vmess://`, `ss://`, `trojan://`). Clients can then subscribe to their configurations using a unique, public URL and automatically receive their assigned protocols.

---

## Features

- **Sleek Admin UI**: Modern glassmorphic dark theme dashboard designed for rapid user management and configuration editing.
- **Client Subscription Endpoint**: Fully compatible with mainstream proxy clients; serves raw config URIs line-by-line.
- **Secure Token Auth**: REST API protected using secure JWT tokens.
- **UUID Auto-Generation**: Automatic creation of secure, unique client identifiers.
- **Docker-Ready**: Multi-stage docker builds optimized for minimal image sizes.
- **SQLite Database**: Self-contained database with proper foreign key cascades and indexes.

---

## Project Structure

```text
subhub/
├── client/                     # Vite + React + TypeScript + Vanilla CSS
│   ├── src/
│   │   ├── pages/              # Login, Dashboard, UserDetails views
│   │   ├── context/            # AuthContext provider
│   │   └── api.ts              # Fetch API client utilities
│   ├── nginx.conf              # Nginx production configuration
│   └── Dockerfile              # Multi-stage frontend build
├── server/                     # Node.js + Express + TypeScript
│   ├── src/
│   │   ├── routes/             # REST endpoint routers
│   │   ├── db.ts               # SQLite schema & database connection
│   │   ├── auth.ts             # JWT authentication middleware
│   │   ├── config.ts           # Environment variables manager
│   │   └── index.ts            # Express server entry point
│   └── Dockerfile              # Multi-stage backend build
├── docker-compose.yml          # Orchestration setup
└── .env.example                # Environment configuration template
```

---

## Technical Specifications

### Database Schema

SubHub uses SQLite. The tables are structured as follows:

#### `users` Table
- `id`: `INTEGER PRIMARY KEY AUTOINCREMENT`
- `uuid`: `TEXT UNIQUE NOT NULL` - Client identifier used in public subscription path
- `name`: `TEXT NOT NULL` - Friendly user name
- `notes`: `TEXT` - Optional notes
- `created_at`: `TEXT NOT NULL`
- `updated_at`: `TEXT NOT NULL`

#### `configs` Table
- `id`: `INTEGER PRIMARY KEY AUTOINCREMENT`
- `user_id`: `INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE`
- `uri`: `TEXT NOT NULL` - Stored raw configuration string (e.g. `vless://...`)
- `created_at`: `TEXT NOT NULL`

*Note: Foreign key constraints are enforced (`PRAGMA foreign_keys = ON`), and indexes are placed on `users(uuid)` and `configs(user_id)` for high performance.*

---

## API Endpoints

### Authentication
- `POST /api/auth/login` - Authenticate admin credentials and retrieve a JWT.

### User Directory (Protected)
- `GET /api/users` - List all users including their configuration count.
- `POST /api/users` - Create a new user (generates a random UUID).
- `GET /api/users/:id` - Fetch user details.
- `PUT /api/users/:id` - Update user name and notes.
- `DELETE /api/users/:id` - Delete a user (cascades and deletes associated configs).

### Configuration Manager (Protected)
- `GET /api/users/:id/configs` - Retrieve configuration list for a user.
- `PUT /api/users/:id/configs` - Overwrite all configurations for a user.

### Public Client Endpoint (Public)
- `GET /sub/:uuid` - Serve plaintext configurations (one URI per line) for the user.

---

## Docker Deployment (Recommended)

1. **Clone the repository**:
   ```bash
   git clone <repository-url> subhub
   cd subhub
   ```

2. **Configure environment variables**:
   Copy the example environment file and edit the credentials:
   ```bash
   cp .env.example .env
   # Open .env and change ADMIN_PASSWORD and JWT_SECRET
   ```

3. **Deploy SubHub**:
   Run the containers in detached mode:
   ```bash
   docker compose up -d
   ```

SubHub will now be accessible at:
- **Frontend Panel**: `http://localhost` (or the host's IP address)
- **Backend Port (Direct API)**: `http://localhost:3000`

---

## Development Setup

If you want to run the project locally without Docker:

### Prerequisites
- Node.js (v18+)
- npm

### 1. Backend Server Setup
```bash
cd server
npm install
# Start server in watch/reload mode
npm run dev
```
By default, the server will start on `http://localhost:5000` and create a local `database.sqlite` file in the workspace root.

### 2. Frontend Client Setup
In a separate terminal window:
```bash
cd client
npm install
# Start Vite development server
npm run dev
```
Open `http://localhost:5173` to access the admin panel in development. API requests are automatically forwarded to `http://localhost:5000`.

---

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `PORT` | Backend server port | `5000` |
| `ADMIN_USERNAME` | Administrator login username | `admin` |
| `ADMIN_PASSWORD` | Administrator login password | `admin123` |
| `JWT_SECRET` | Secret key used to sign session tokens | `subhub-super-secret-key-change-me-in-production` |
| `DATABASE_URL` | SQLite database file location | `../../database.sqlite` |

---

## License

ISC License. See package files for details.
