# Prerequisites
- Linux/MacOs/WSL
- Docker
- make

# Setup
- run `make` in your terminal in root directory of the project. This will start both MariaDB and MongoDB services.

# Navigation
1. To see logs of all docker containers 
```bash
make logs
```  

2. To open the database shells:
- **MariaDB:**
  ```bash
  make shell-mariadb
  ```
- **MongoDB:**
  ```bash
  make shell-mongodb
  ```

3. To execute any SQL query in MariaDB:
```bash
make run-sql SQL=path/to/sql
```

# NoSQL Design
For details on the NoSQL schema design and migration strategy, see [NOSQL_DESIGN.md](./NOSQL_DESIGN.md).

# Cleanup
```bash
make clean
```