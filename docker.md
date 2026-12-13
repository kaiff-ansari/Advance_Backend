# Docker & Docker Compose Notes

## Table of Contents

1. [What is Docker?](#1-what-is-docker)
2. [Docker Image vs Docker Container](#2-docker-image-vs-docker-container)
3. [How Docker Works](#3-how-docker-works)
4. [Important Docker Commands](#4-important-docker-commands)
5. [Dockerfile](#5-dockerfile)
6. [Port Mapping](#6-port-mapping)
7. [Environment Variables](#7-environment-variables)
8. [Docker Hub](#8-docker-hub)
9. [Docker Compose](#9-docker-compose)
10. [Docker Networking](#10-docker-networking)
11. [Docker Volumes and Storage](#11-docker-volumes-and-storage)
12. [.dockerignore](#12-dockerignore)
13. [Additional Important Docker Concepts](#13-additional-important-docker-concepts)
14. [Quick Revision — Important Commands](#14-quick-revision--important-commands)

---

## 1. What is Docker?

Docker is a containerization platform used to package and run applications inside containers.

It packages:
- Application code
- Runtime (Node.js, Java, Python, etc.)
- Dependencies and packages
- Required configurations

**Main goal:** Run an application consistently across different machines.

### What problem does Docker solve?

Before Docker, developers often faced the **"Works on My Machine"** problem.

**Example:**
- Developer A has Node.js 20; Developer B has Node.js 18.
- MongoDB is missing on Developer B's system.
- Environment variables are not configured properly.

The application may work on one machine but fail on another.

**Docker solution:** Package the application and its required environment into a container so it behaves the same everywhere.

### Benefits of Docker
- Consistent development and production environments
- Easier application deployment
- Portability across environments
- Isolation between applications
- Supports microservices architecture
- Easier scaling and management

---

## 2. Docker Image vs Docker Container

### Docker Image
An image is a read-only blueprint or template used to create containers.

It contains:
- Application code
- Runtime
- Dependencies
- Packages
- Configurations

Images are generally immutable.

### Docker Container
A container is a running (or stopped) instance of an image. It runs the application in an isolated environment.

> **Remember:**
> - **Image** = Blueprint
> - **Container** = Running instance of an image
> - One image can create multiple containers.

---

## 3. How Docker Works

### Important Components
1. **Docker CLI:** Accepts commands from users.
2. **Docker Engine:** The platform that builds, runs, and manages containers.
3. **Docker Daemon:** Background service (`dockerd`) that performs Docker operations.
4. **Docker Image:** Application blueprint.
5. **Docker Container:** Isolated environment that runs the application.
6. **Docker Hub:** Online image registry.

### Basic Workflow
1. Developer enters a Docker command.
2. Docker CLI sends the request to the Docker Daemon.
3. Docker checks whether the required image exists locally.
4. If the image is missing, Docker downloads it from a registry (such as Docker Hub).
5. Docker creates and starts a container from the image.
6. The application runs inside the container.

---

## 4. Important Docker Commands

### Download and view images
```bash
docker pull ubuntu
docker pull nginx
docker pull node
docker images
```

### Run a container
```bash
docker run ubuntu

# Run interactively with a shell
docker run -it ubuntu bash

# Exit the interactive container shell
exit
```

### Container management
```bash
# Show running containers
docker ps

# Show all containers, including stopped ones
docker ps -a

# Stop a container
docker stop <CONTAINER_ID>

# Start a stopped container
docker start <CONTAINER_ID>

# Restart a container
docker restart <CONTAINER_ID>

# Remove a stopped container
docker rm <CONTAINER_ID>

# Force-remove a running container
docker rm -f <CONTAINER_ID>

# Execute a command inside a running container
docker exec -it <CONTAINER_ID> bash
```

### Image management and logs
```bash
# Remove an image (when no container is using it)
docker rmi <IMAGE_NAME>

# Inspect an image
docker image inspect <IMAGE_NAME>

# View container logs
docker logs <CONTAINER_ID>

# Follow live logs
docker logs -f <CONTAINER_ID>
```

---

## 5. Dockerfile

A `Dockerfile` is a text file containing instructions to build a Docker image.

### Important Dockerfile Instructions

| Instruction | Purpose |
| :--- | :--- |
| `FROM` | Select a base image |
| `WORKDIR` | Set the working directory inside the container |
| `COPY` | Copy files from host into the image |
| `RUN` | Execute a command while building the image |
| `CMD` | Set the default command when a container starts |
| `EXPOSE` | Document the port the application listens on |
| `ENV` | Set environment variables |
| `ARG` | Define build-time variables |
| `ADD` | Copy files (with extra archive extraction and URL support) |
| `ENTRYPOINT` | Configure the main executable for the container |

### Example: Node.js Dockerfile

```dockerfile
FROM node:20

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 5000

CMD ["npm", "start"]
```

### Build and run an image

```bash
# Build an image from the Dockerfile in the current directory
docker build -t myapp .

# Run the image and map host port 5000 to container port 5000
docker run -p 5000:5000 myapp
```

**Breakdown of `docker build -t myapp .`:**
- `docker build` — Build an image
- `-t` — Assign a name/tag
- `myapp` — Image name
- `.` — Current directory (build context)

---

## 6. Port Mapping

Port mapping allows you to access an application running inside a container from outside the container.

### Syntax
```bash
docker run -p <HOST_PORT>:<CONTAINER_PORT> <IMAGE_NAME>
```

### Example
```bash
docker run -p 8000:5000 myapp
```
- `8000` — Host machine port
- `5000` — Port inside the container
- Open in browser: `http://localhost:8000`

> **Note:** `-p 8000:5000` maps host port `8000` to container port `5000`.  
> `EXPOSE` only documents the port the app uses; it does not publish it. `-p` actually publishes the port to the host.

---

## 7. Environment Variables

Environment variables store configuration values such as:
- `PORT`
- `DATABASE_URL`
- `JWT_SECRET`
- `API_KEY`

Pass a single variable when starting a container:
```bash
docker run -e PORT=8000 -p 8000:8000 myapp
```

Pass variables from a `.env` file:
```bash
docker run --env-file .env -p 8000:8000 myapp
```

> **Security Note:** Do not hardcode passwords, API keys, or other secrets in Dockerfiles or public images. Use `.env` files (ignored via `.gitignore`) locally and proper secret management in production.

---

## 8. Docker Hub

Docker Hub is an online registry where developers can upload and download Docker images.

### Push an image to Docker Hub
```bash
# Log in to Docker Hub
docker login

# Tag the local image
docker tag myapp kaiffansari/myapp:latest

# Push the image
docker push kaiffansari/myapp:latest
```

### Pull and run an image
```bash
docker pull kaiffansari/myapp:latest
docker run -p 5000:5000 kaiffansari/myapp:latest
```

### Image naming format
```text
USERNAME/IMAGE_NAME:TAG
```

**Example:** `kaiffansari/mybackend:latest`
- `kaiffansari` — Docker Hub username
- `mybackend` — Repository/image name
- `latest` — Tag (can be another version label like `v1` or `1.0`)

---

## 9. Docker Compose

Docker Compose is a tool for defining and running multi-container applications using a YAML configuration file.

**Example:** A project may need:
- Backend container
- Frontend container
- MongoDB container
- Redis container

Compose lets you manage all of these services together with a single configuration.

### Main File
Usually named `compose.yaml` (`docker-compose.yml` is also commonly used).

### Example Compose File

```yaml
services:
  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      - PORT=5000

  frontend:
    build: ./frontend
    ports:
      - "5173:5173"

  redis:
    image: redis:alpine
```

### Important Compose Properties

| Property | Purpose |
| :--- | :--- |
| `services` | Defines the application's services |
| `build` | Builds an image using a `Dockerfile` |
| `image` | Uses an existing image |
| `ports` | Maps host and container ports |
| `environment` | Sets environment variables |
| `env_file` | Loads environment variables from a file (e.g., `./backend/.env`) |
| `volumes` | Shares or persists data |
| `depends_on` | Defines service startup order dependencies |
| `networks` | Connects services through networks |
| `restart` | Configures a restart policy |

### Important Compose Commands

```bash
# Build and start services
docker compose up --build

# Start services in the background (detached mode)
docker compose up -d

# Stop and remove containers and Compose networks
docker compose down

# Stop services without removing containers
docker compose stop

# Start existing stopped services
docker compose start

# List services and their status
docker compose ps

# View logs
docker compose logs

# Follow live logs
docker compose logs -f

# Build or rebuild service images
docker compose build
```

> **Remember:**
> - **Dockerfile** = Instructions to build an image
> - **Docker Compose** = Configuration to run and manage multiple services

---

## 10. Docker Networking

Docker networking allows containers to communicate with each other.

**Example:** A backend container needs to communicate with a MongoDB container. Both can join the same Docker network.

### Common Network Drivers

| Network Type | Purpose |
| :--- | :--- |
| `bridge` | Default network for containers on one Docker host |
| `host` | Shares the host machine's network directly |
| `none` | Disables networking for the container |
| Custom `bridge` | User-created bridge network with automatic DNS resolution by container name |

### Network Commands

```bash
# List networks
docker network ls

# Create a network
docker network create mynetwork

# Inspect network details
docker network inspect mynetwork

# Remove a network
docker network rm mynetwork

# Connect a running container to a network
docker network connect mynetwork <CONTAINER_NAME>

# Disconnect a container from a network
docker network disconnect mynetwork <CONTAINER_NAME>
```

### Run Containers on the Same Network

```bash
docker network create mynetwork

docker run -d \
  --name backend \
  --network mynetwork \
  mybackend

docker run -d \
  --name mongodb \
  --network mynetwork \
  mongo
```

The backend can connect to MongoDB using its container name as the hostname:
```text
mongodb://mongodb:27017
```

> **Important:** Inside a container, `localhost` refers to **that container itself**, not another container. On a user-defined bridge network (or in Docker Compose), containers resolve each other by container/service name.

---

## 11. Docker Volumes and Storage

Docker volumes store data outside a container's writable layer, preserving data even when a container is stopped, removed, or recreated.

**Example:** If MongoDB stores database files only inside a container's writable layer, removing that container deletes the data. A volume keeps the data safe separately.

### Named Volume
A named volume is managed by Docker and is ideal for persistent application or database data.

```bash
# Create a volume
docker volume create mydata

# Run MongoDB and mount the volume
docker run -d \
  --name mongodb \
  -v mydata:/data/db \
  mongo
```

### Bind Mount
A bind mount connects a specific folder or file on your host machine to a path inside the container. It is very useful during local development (e.g., live code reload).

```bash
docker run -it \
  -v "D:/project:/app" \
  ubuntu
```

### Volume Commands

```bash
# List volumes
docker volume ls

# Create a volume
docker volume create myvolume

# Inspect a volume
docker volume inspect myvolume

# Remove a volume
docker volume rm myvolume

# Remove all unused volumes
docker volume prune
```

> **Remember:**
> - **Named volume** = Storage managed by Docker (best for databases/persistence)
> - **Bind mount** = Maps a specific host path into the container (best for development)

---

## 12. `.dockerignore`

A `.dockerignore` file excludes unnecessary or sensitive files from the Docker build context.

### Example `.dockerignore`
```gitignore
node_modules
.env
.git
npm-debug.log
dist
```

### Benefits
- Smaller build context
- Faster image builds
- Avoids copying unnecessary files (like local `node_modules`)
- Helps prevent accidental inclusion of sensitive files

> **Note:** `.dockerignore` is not a replacement for proper secret management. For projects with separate frontend and backend `Dockerfile`s, place a `.dockerignore` inside each build context folder.

---

## 13. Additional Important Docker Concepts

These concepts are useful for real-world projects and interviews.

### 13.1 Image Layers and Caching
Docker images are built in layers. Docker reuses cached layers when an instruction and its inputs have not changed.

```dockerfile
COPY package*.json ./
RUN npm install
COPY . .
```

Copying `package*.json` and running `npm install` *before* `COPY . .` ensures Docker reuses the dependency layer whenever only your source code changes.

### 13.2 Container Lifecycle
```text
Created → Running → Stopped → Removed
```
A stopped container still exists on disk until it is removed (`docker rm`).

### 13.3 Restart Policies
Restart policies control whether Docker automatically restarts a container when it exits or when Docker restarts.

```bash
docker run -d --restart unless-stopped nginx
```

Common policies:
- `no` (default)
- `always`
- `on-failure`
- `unless-stopped`

### 13.4 Healthchecks
A healthcheck lets Docker test whether the application inside a container is actually healthy and responding.

```dockerfile
HEALTHCHECK CMD curl -f http://localhost:5000/health || exit 1
```

*(Requires the application to expose `/health` and the image to have `curl` installed.)*

### 13.5 Multi-Stage Builds
Multi-stage builds use multiple `FROM` instructions to separate build tools/dev dependencies from the final runtime image, producing much smaller production images.

### 13.6 Docker Registries
A registry stores and distributes Docker images. Examples:
- Docker Hub
- Amazon Elastic Container Registry (ECR)
- GitHub Container Registry (GHCR)

### 13.7 Docker Security Basics
- Use trusted, official, and maintained base images (e.g., `node:20-alpine`).
- Never bake secrets into images.
- Avoid running containers as `root` when possible.
- Keep images and dependencies updated.
- Publish only the ports that are required.
- Limit container permissions and network exposure.

---

## 14. Quick Revision — Important Commands

| Command | Use |
| :--- | :--- |
| `docker pull <image>` | Download an image |
| `docker images` | List local images |
| `docker build -t <name> .` | Build an image from a `Dockerfile` |
| `docker run <image>` | Create and start a container |
| `docker ps` | List running containers |
| `docker ps -a` | List all containers (including stopped) |
| `docker stop <id>` | Stop a container |
| `docker start <id>` | Start a stopped container |
| `docker rm <id>` | Remove a container |
| `docker rmi <image>` | Remove an image |
| `docker exec -it <id> bash` | Run an interactive command inside a container |
| `docker logs <id>` | View container logs |
| `docker push <image>` | Upload an image to a registry |
| `docker network ls` | List networks |
| `docker volume ls` | List volumes |
| `docker compose up` | Start Compose services |
| `docker compose down` | Stop and remove Compose containers and networks |
