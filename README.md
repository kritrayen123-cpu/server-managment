# ServerPilot Backend 🚀

REST API for **ServerPilot**, a platform to manage remote Linux servers over SSH. It handles authentication, server management, background jobs (commands, technology installation, Git deployments), configuration files, and real-time system monitoring.

Frontend repository: [server-managment-front](https://github.com/kritrayen123-cpu/server-managment-front)

---

## ✨ Features

- **Authentication:** registration and login with JWT, bcrypt password hashing, `ADMIN` / `USER` roles.
- **Server management:** CRUD for servers with encrypted SSH credentials and per-user ownership checks.
- **Job queue:** background jobs processed with BullMQ and Redis. Job types: `COMMAND`, `INSTALL`, `GIT_DEPLOY`, `FILE_EDIT`. Each job tracks its status and output.
- **Technology installation:** install Node.js, Python and Docker on a server through ready-made scripts.
- **Git deployment:** clone and deploy a GitHub repository to a server path, with branch selection.
- **Configuration files:** create and edit configuration files tied to a remote path.
- **System monitoring:** CPU, RAM, disk and load averages for any registered server, collected over SSH.

---

## 🛠️ Tech Stack

| Technology | Role |
| ---------- | ---- |
| NestJS 11 + TypeScript | Backend framework |
| PostgreSQL + Prisma 6 | Database and ORM |
| JWT + Passport + bcrypt | Authentication |
| BullMQ + Redis | Background job queue |
| ssh2 | SSH connections and remote command execution |
| class-validator / class-transformer | DTO validation |

---

## 📂 Project Structure

```text
src/
├── auth/            JWT strategy, guard, @GetUser() decorator, register/login
├── user/            User module
├── server/          Server CRUD and encrypted SSH credentials
├── job/             Job endpoints, queue and background processor
├── tech-install/    Technology installation
├── git-repo/        Git repository deployment
├── config-file/     Configuration file management
├── monitoring/      Live server metrics (CPU, RAM, disk, load)
├── ssh/             SSH service used to run remote commands
├── prisma/          Prisma service (global module)
├── dtos/            Data transfer objects
├── app.module.ts
└── main.ts
prisma/
├── schema.prisma
└── migrations/
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL
- Redis
- A Linux server reachable over SSH to manage

### Installation

```bash
git clone https://github.com/kritrayen123-cpu/server-managment.git
cd server-managment
npm install
```

### Environment variables

Create a `.env` file (see `.env.example`):

```env
DATABASE_URL=postgresql://user:password@localhost:5432/server_management
JWT_SECRET=your_jwt_secret_key_here
REDIS_HOST=localhost
REDIS_PORT=6379
NODE_ENV=development
```

Also set the key used to encrypt SSH credentials, as defined in `.env.example`.

### Run

```bash
# apply database migrations
npx prisma migrate dev

# start Redis in another terminal
redis-server

# development
npm run start:dev

# production
npm run build
npm run start:prod
```

The API runs on `http://localhost:3000` by default.

---

## 🔌 API Endpoints

All endpoints except `/auth/*` require the header `Authorization: Bearer <access_token>`.

### Authentication

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `POST` | `/auth/register` | Register a user |
| `POST` | `/auth/login` | Login and receive a JWT |

### Servers

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `POST` | `/servers` | Add a server |
| `GET` | `/servers` | List your servers |
| `GET` | `/servers/:id` | Server details |
| `PATCH` | `/servers/:id` | Update a server |
| `DELETE` | `/servers/:id` | Delete a server |

### Monitoring

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `GET` | `/monitoring/:serverId` | Current CPU, RAM, disk and load of the server |

### Technology installation

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `POST` | `/servers/:serverId/tech` | Install a technology (`nodejs`, `python`, `docker`) |
| `GET` | `/servers/:serverId/tech` | List installations |
| `GET` | `/servers/:serverId/tech/:techId` | Installation details |
| `DELETE` | `/servers/:serverId/tech/:techId` | Remove an installation |

### Git repositories

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `POST` | `/servers/:serverId/repos` | Deploy a repository |
| `GET` | `/servers/:serverId/repos` | List repositories |
| `GET` | `/servers/:serverId/repos/:repoId` | Repository details |
| `DELETE` | `/servers/:serverId/repos/:repoId` | Remove a repository |

### Configuration files

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `POST` | `/servers/:serverId/config` | Create a config file |
| `GET` | `/servers/:serverId/config` | List config files |
| `GET` | `/servers/:serverId/config/:fileId` | Config file details |
| `PUT` | `/servers/:serverId/config/:fileId` | Update a config file |
| `DELETE` | `/servers/:serverId/config/:fileId` | Delete a config file |

### Jobs

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `GET` | `/jobs` | List jobs |
| `GET` | `/jobs/:id` | Job details and output |
| `GET` | `/servers/:serverId/jobs` | Jobs of one server |

---

## 📊 Monitoring

`GET /monitoring/:serverId` returns the current state of a server. The request needs a JWT, and the server must belong to the logged-in user.

```json
{
  "metrics": {
    "serverId": "uuid-server-id",
    "timestamp": "2026-10-30T00:20:00.000Z",
    "cpu": { "usage": 12.4 },
    "memory": { "total": 1982, "used": 640, "usage": 32.3 },
    "disk": { "usage": 29 },
    "loadAverage": {
      "oneMinute": 0.12,
      "fiveMinutes": 0.2,
      "fifteenMinutes": 0.18
    }
  },
  "cpuCounters": { "idle": 57166, "total": 58000 }
}
```

Memory values are in MB, and all `usage` values are percentages.

### How it works

1. `JwtGuard` authenticates the user, then `ServerService.getCredentials()` checks that the server belongs to them and decrypts the SSH credentials.
2. `SSHService` runs **one** command on the server that reads `/proc/stat`, `/proc/meminfo`, `/proc/loadavg` and `df`.
3. The output is parsed and validated. Missing or impossible values return `502 Bad Gateway`.
4. **CPU %** needs two readings, so the backend returns the raw `cpuCounters` (`idle` and `total` from `/proc/stat`) and the frontend computes the percentage from the difference between two successive responses. **RAM %** is `(MemTotal - MemAvailable) / MemTotal`, computed by the backend.
5. The frontend polls this endpoint about every 2 seconds, starting the next request only after the previous one has finished, and draws the charts.

### Notes

- Works on Linux servers only (it relies on `/proc`).
- If the server cannot be reached, the endpoint returns `502 Bad Gateway`.

### Enable the module

`MonitoringModule` imports `ServerModule` and `SSHModule`. Add it to the `imports` of `AppModule`:

```ts
import { MonitoringModule } from './monitoring/monitoring.module';

@Module({
  imports: [/* ...existing modules */ MonitoringModule],
})
export class AppModule {}
```

---

## 🧪 Quick Test

```bash
# login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"Admin123!"}'

TOKEN="<access_token>"
SERVER_ID="<server_id>"

# live metrics
curl http://localhost:3000/monitoring/$SERVER_ID \
  -H "Authorization: Bearer $TOKEN"

# install Node.js on the server
curl -X POST http://localhost:3000/servers/$SERVER_ID/tech \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"tech_name":"nodejs","version":"18.12.1"}'
```

---

## 🗄️ Database Models

| Model | Main fields |
| ----- | ----------- |
| `User` | id, username, email, password_hash, role (`ADMIN` / `USER`) |
| `Server` | id, user_id, hostname, ssh_port, ssh_username, ssh_password / ssh_key (encrypted), description, status (`ONLINE` / `OFFLINE` / `UNKNOWN`) |
| `Job` | id, server_id, type, status (`PENDING` / `RUNNING` / `SUCCESS` / `FAILED`), output, created_at, finished_at |
| `TechInstall` | id, server_id, tech_name, version, status |
| `GitRepo` | id, server_id, repo_url, branch, local_path, status, last_deployed |
| `ConfigFile` | id, server_id, file_name, remote_path, content, updated_at |

---

## 🔒 Security Notes

- SSH passwords and keys are encrypted before being stored.
- Passwords are hashed with bcrypt, and protected routes use a JWT guard.
- Users can only access their own servers and related resources.
- Never commit `.env`, private keys or tokens.
- Use SSH keys and a dedicated non-root user on the servers you manage.

---

## 🗺️ Future Improvements

- WebSocket or SSE streaming for metrics instead of polling
- Store metrics history for long-term charts
- Alerts when CPU, RAM or disk pass a threshold
- Swagger / OpenAPI documentation
- Docker setup and CI/CD

---

## 👨‍💻 Author

**Rayen Krit**, Software Engineering Student | Full-Stack Developer

GitHub: [@kritrayen123-cpu](https://github.com/kritrayen123-cpu)