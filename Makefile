MARIADB_DIR = $(HOME)/data/mariadb
MONGODB_DIR = $(HOME)/data/mongodb
MARIADB_CONTAINER = mariadb_ise
MONGODB_CONTAINER = mongodb_ise

all: up

setup:
	@echo "Creating data directories..."
	mkdir -p $(MARIADB_DIR)
	mkdir -p $(MONGODB_DIR)

up: setup
	@echo "Starting containers..."
	docker compose up -d

down:
	@echo "Stopping containers..."
	docker compose down

logs:
	docker compose logs -f

clean: down
	@echo "Removing database volume data..."
	sudo rm -rf $(MARIADB_DIR) $(MONGODB_DIR)

shell-mariadb:
	@echo "Connecting to MariaDB..."
	docker exec -it $(MARIADB_CONTAINER) mariadb -u admin -padmin123 spotify

shell-mongodb:
	@echo "Connecting to MongoDB..."
	docker exec -it $(MONGODB_CONTAINER) mongosh -u admin -p admin123 --authenticationDatabase admin spotify_nosql

run-sql:
ifeq ($(SQL),)
	$(error SQL script not specified. Usage: make run-sql SQL=your_script.sql)
endif
	@echo "Injecting data into MariaDB from $(SQL)..."
	docker exec -i $(MARIADB_CONTAINER) mariadb -t -u admin -padmin123 spotify < $(SQL)

.PHONY: setup up down logs clean shell-mariadb shell-mongodb run-sql