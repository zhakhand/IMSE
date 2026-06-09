# Spotify IMSE — Group 34

A Spotify-like web application with a relational (MariaDB) and a NoSQL (MongoDB) backend, built with Next.js. The full stack runs in Docker containers and is served over HTTPS.

# Prerequisites
- A machine with **Docker** and **unzip** (tested on a clean Debian 12 VM).
- No other local setup is required — all compilation and dependencies are handled inside containers during the build.

# Start the Application
From the root directory:
```bash
docker compose up -d --build
```
This builds and starts four containers: MariaDB, MongoDB, the Next.js web app, and a Caddy reverse proxy.

Then open:
```
https://localhost
```
The proxy uses a self-signed certificate, so your browser will show a security warning — accept it to continue.

# Using the Application
1. On the home page, click **Import Data (SQL)** to generate a fresh randomized dataset in MariaDB. This replaces any existing data.
2. Use the per-student feature pages (e.g. **Student 1**) to run use cases and analytics reports against MariaDB.
3. Click **Migrate to NoSQL** to migrate all data into MongoDB. After migration the app serves entirely from MongoDB; the feature pages automatically switch to the NoSQL implementation.
4. Re-running **Import Data (SQL)** resets the app back to SQL mode.

# Stop / Clean Up
```bash
docker compose down        # stop containers
docker compose down -v     # stop and remove all data volumes
```

# Inspecting the Databases
```bash
make shell-mariadb         # MariaDB shell (spotify db)
make shell-mongodb         # MongoDB shell (spotify_nosql db)
docker compose logs -f     # follow all container logs
```

# Local Frontend Development (optional)
To run the web app with hot reload against containerized databases (ports exposed on localhost):
```bash
docker compose -f docker-compose.dev.yml up -d   # start only the databases
cd web && npm install && npm run dev             # run the dev server on http://localhost:3000
```

# NoSQL Design
For details on the NoSQL schema design and migration strategy, see [NOSQL_DESIGN.md](./NOSQL_DESIGN.md).
