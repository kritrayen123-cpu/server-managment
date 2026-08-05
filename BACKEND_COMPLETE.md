# Backend API Documentation - Complete

## Completed Backend Implementation

All backend modules have been successfully implemented:
- ✅ Authentication (JWT)
- ✅ User Management
- ✅ Server Management (with SSH)
- ✅ Job Queue (Bull/Redis)
- ✅ Technology Installation
- ✅ Git Repository Deployment
- ✅ Configuration File Management

---

## Authentication Endpoints

### Register User
```bash
POST /auth/register
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "SecurePassword123!"
}
```

Response:
```json
{
  "id": "uuid-user-id",
  "username": "john_doe",
  "email": "john@example.com",
  "role": "USER",
  "created_at": "2025-04-18T10:30:00Z"
}
```

### Login
```bash
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePassword123!"
}
```

Response:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid-user-id",
    "email": "john@example.com",
    "role": "USER"
  }
}
```

---

## Server Management Endpoints

All server endpoints require JWT authentication. Include in header:
```
Authorization: Bearer <access_token>
```

### Create Server
```bash
POST /servers
Content-Type: application/json

{
  "hostname": "192.168.1.100",
  "ssh_port": 22,
  "ssh_username": "ubuntu",
  "ssh_password": "server_password",
  "description": "Production Web Server"
}
```

Response:
```json
{
  "id": "uuid-server-id",
  "hostname": "192.168.1.100",
  "ssh_port": 22,
  "ssh_username": "ubuntu",
  "description": "Production Web Server",
  "status": "UNKNOWN",
  "created_at": "2025-04-18T10:35:00Z"
}
```

### Get All Servers
```bash
GET /servers
```

Response:
```json
[
  {
    "id": "uuid-server-id",
    "hostname": "192.168.1.100",
    "ssh_port": 22,
    "ssh_username": "ubuntu",
    "description": "Production Web Server",
    "status": "UNKNOWN",
    "created_at": "2025-04-18T10:35:00Z"
  }
]
```

### Get Server Details
```bash
GET /servers/:serverId
```

### Update Server
```bash
PATCH /servers/:serverId
Content-Type: application/json

{
  "description": "Updated description",
  "ssh_port": 2222
}
```

### Delete Server
```bash
DELETE /servers/:serverId
```

---

## Technology Installation Endpoints

### Install Technology
```bash
POST /servers/:serverId/tech
Content-Type: application/json

{
  "tech_name": "nodejs",
  "version": "18.12.1"
}
```

Available technologies:
- `nodejs` - Node.js runtime
- `python` - Python 3 with pip
- `docker` - Docker container platform
- Custom scripts can be added

Response:
```json
{
  "id": "uuid-tech-id",
  "server_id": "uuid-server-id",
  "tech_name": "nodejs",
  "version": "18.12.1",
  "status": "PENDING",
  "installed_at": "2025-04-18T10:40:00Z"
}
```

Job is automatically created and queued in background.

### Get All Installations
```bash
GET /servers/:serverId/tech
```

Response:
```json
[
  {
    "id": "uuid-tech-id",
    "server_id": "uuid-server-id",
    "tech_name": "nodejs",
    "version": "18.12.1",
    "status": "INSTALLED",
    "installed_at": "2025-04-18T10:42:00Z"
  }
]
```

### Get Installation Details
```bash
GET /servers/:serverId/tech/:techId
```

### Remove Technology
```bash
DELETE /servers/:serverId/tech/:techId
```

---

## Git Repository Deployment Endpoints

### Deploy Repository
```bash
POST /servers/:serverId/repos
Content-Type: application/json

{
  "repo_url": "https://github.com/username/myapp.git",
  "branch": "main",
  "local_path": "/var/www/myapp"
}
```

Response:
```json
{
  "id": "uuid-repo-id",
  "server_id": "uuid-server-id",
  "repo_url": "https://github.com/username/myapp.git",
  "branch": "main",
  "local_path": "/var/www/myapp",
  "status": "IDLE",
  "last_deployed": null
}
```

Job is automatically created and queued in background.

### Get All Repositories
```bash
GET /servers/:serverId/repos
```

Response:
```json
[
  {
    "id": "uuid-repo-id",
    "server_id": "uuid-server-id",
    "repo_url": "https://github.com/username/myapp.git",
    "branch": "main",
    "local_path": "/var/www/myapp",
    "status": "DEPLOYED",
    "last_deployed": "2025-04-18T10:50:00Z"
  }
]
```

### Get Repository Details
```bash
GET /servers/:serverId/repos/:repoId
```

### Remove Repository
```bash
DELETE /servers/:serverId/repos/:repoId
```

---

## Configuration File Management Endpoints

### Create/Upload Config File
```bash
POST /servers/:serverId/config
Content-Type: application/json

{
  "file_name": "nginx.conf",
  "remote_path": "/etc/nginx/nginx.conf",
  "content": "server { listen 80; server_name example.com; ... }"
}
```

Response:
```json
{
  "id": "uuid-config-id",
  "server_id": "uuid-server-id",
  "file_name": "nginx.conf",
  "remote_path": "/etc/nginx/nginx.conf",
  "content": "server { listen 80; server_name example.com; ... }",
  "updated_at": "2025-04-18T10:55:00Z"
}
```

### Get All Config Files
```bash
GET /servers/:serverId/config
```

Response:
```json
[
  {
    "id": "uuid-config-id",
    "server_id": "uuid-server-id",
    "file_name": "nginx.conf",
    "remote_path": "/etc/nginx/nginx.conf",
    "updated_at": "2025-04-18T10:55:00Z"
  }
]
```

### Get Config File Details
```bash
GET /servers/:serverId/config/:fileId
```

### Update Config File
```bash
PUT /servers/:serverId/config/:fileId
Content-Type: application/json

{
  "content": "updated content..."
}
```

### Delete Config File
```bash
DELETE /servers/:serverId/config/:fileId
```

---

## Job Queue Endpoints

### Get All Jobs
```bash
GET /jobs
```

Response:
```json
[
  {
    "id": "uuid-job-id",
    "server_id": "uuid-server-id",
    "type": "INSTALL",
    "status": "SUCCESS",
    "output": "nodejs installed successfully",
    "created_at": "2025-04-18T10:40:00Z",
    "finished_at": "2025-04-18T10:42:30Z"
  }
]
```

### Get Job Details
```bash
GET /jobs/:jobId
```

### Get Server's Jobs
```bash
GET /servers/:serverId/jobs
```

---

## Complete Example Workflow

### 1. Register and Login
```bash
# Register
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "email": "admin@example.com", "password": "Admin123!"}'

# Login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@example.com", "password": "Admin123!"}'

# Store the access_token from response
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### 2. Add a Server
```bash
curl -X POST http://localhost:3000/servers \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "hostname": "192.168.1.100",
    "ssh_port": 22,
    "ssh_username": "ubuntu",
    "ssh_password": "ubuntu_password",
    "description": "Web Server"
  }'

# Store the server ID from response
SERVER_ID="server-uuid-here"
```

### 3. Install Node.js on the Server
```bash
curl -X POST http://localhost:3000/servers/$SERVER_ID/tech \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"tech_name": "nodejs", "version": "18.12.1"}'

# Check job status
curl -X GET http://localhost:3000/jobs \
  -H "Authorization: Bearer $TOKEN"
```

### 4. Deploy Git Repository
```bash
curl -X POST http://localhost:3000/servers/$SERVER_ID/repos \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "repo_url": "https://github.com/username/myapp.git",
    "branch": "main",
    "local_path": "/var/www/myapp"
  }'
```

### 5. Manage Config Files
```bash
curl -X POST http://localhost:3000/servers/$SERVER_ID/config \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "file_name": "app.env",
    "remote_path": "/var/www/myapp/.env",
    "content": "NODE_ENV=production\nPORT=3000"
  }'
```

---

## Database Models

### User
- `id` (UUID)
- `username` (unique)
- `email` (unique)
- `password_hash`
- `role` (ADMIN | USER)
- `created_at`
- `updated_at`

### Server
- `id` (UUID)
- `user_id` (Foreign Key)
- `hostname`
- `ssh_port` (default: 22)
- `ssh_username`
- `ssh_password` (encrypted)
- `ssh_key` (encrypted)
- `description`
- `status` (ONLINE | OFFLINE | UNKNOWN)
- `created_at`
- `updated_at`

### Job
- `id` (UUID)
- `server_id` (Foreign Key)
- `type` (COMMAND | INSTALL | GIT_DEPLOY | FILE_EDIT)
- `status` (PENDING | RUNNING | SUCCESS | FAILED)
- `output` (Text)
- `created_at`
- `finished_at`

### TechInstall
- `id` (UUID)
- `server_id` (Foreign Key)
- `tech_name`
- `version`
- `status` (PENDING | INSTALLING | INSTALLED | FAILED)
- `installed_at`

### GitRepo
- `id` (UUID)
- `server_id` (Foreign Key)
- `repo_url`
- `branch` (default: "main")
- `local_path`
- `status` (IDLE | DEPLOYING | DEPLOYED | FAILED)
- `last_deployed`

### ConfigFile
- `id` (UUID)
- `server_id` (Foreign Key)
- `file_name`
- `remote_path`
- `content` (Text)
- `updated_at`

---

## Environment Variables Required

```env
DATABASE_URL=postgresql://user:password@localhost:5432/server_management
JWT_SECRET=your_jwt_secret_key_here
REDIS_HOST=localhost
REDIS_PORT=6379
NODE_ENV=development
```

---

## Running the Server

```bash
# Install dependencies
npm install

# Run database migrations
npx prisma migrate dev

# Start development server
npm run start:dev

# Build for production
npm run build

# Start production server
npm run start:prod
```

The API will be available at `http://localhost:3000`

---

## Backend Implementation Status: ✅ COMPLETE

Ready for frontend development!
