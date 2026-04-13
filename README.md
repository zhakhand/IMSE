# Prerequisites
- Linux/MacOs/WSL
- Docker
- make

# Setup
- run `make` in your terminal in root directory of the project.

# Navigation
1. To see logs of a docker container 
```bash
make logs
```  

2. To open the database inside your shell
```bash
make shell
```

3. To execute any sql query without opening database
```bash
make run SQL=path/to/sql
```
If running SELECT
```bash
make run SQL=path/to/sql | less
```

# Cleanup
```bash
make clean
```