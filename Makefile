DB_DIR = $(HOME)/data/mariadb
CONTAINER_NAME = mariadb_ise

# Just a reminder: the 'all' target is the default when you run 'make' without arguments
all: up

# make setup - to create the data directory for the database volume
setup:
	@echo "Creating data directory at $(DB_DIR)..."
	mkdir -p $(DB_DIR)

# make up - to start the container
up: setup
	@echo "Starting MariaDB container..."
	docker compose up -d

# make down - to stop the container
down:
	@echo "Stopping MariaDB container..."
	docker compose down

# make logs - to view the container logs in real-time
logs:
	docker logs -f $(CONTAINER_NAME)

# make clean - to stop the container and remove the database volume data
# Clean up database volume data
clean: down
	@echo "Removing database volume data..."
	sudo rm -rf $(DB_DIR)

# make shell - to connect to the database shell
# Connect straight to the database shell
# SHOW TABLES; - to list tables
# SELECT * FROM singer; - to view data in the singer table
# To exit the shell, type: exit
shell:
	@echo "Connecting to the database..."
	docker exec -it $(CONTAINER_NAME) mariadb -u admin -padmin123 spotify

# make run - to inject dummy data into the database
# Usage: make run SQL=your_script.sql
# If you want to see the output use: make run SQL=your_script.sql | less
run:
ifeq ($(SQL),)
	$(error SQL script not specified. Usage: make run SQL=your_script.sql)
endif
	@echo "Injecting dummy data into the database from $(SQL)..."
	docker exec -i $(CONTAINER_NAME) mariadb -t -u admin -padmin123 spotify < $(SQL)

.PHONY: setup up down logs clean shell run