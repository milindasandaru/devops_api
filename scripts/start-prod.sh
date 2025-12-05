#!/usr/bin/env sh
# Production Docker Compose starter (Unix)
# Usage: npm run prod:docker

set -e

COMPOSE_FILE="./docker-compose.prod.yml"

if [ ! -f "$COMPOSE_FILE" ]; then
  echo "Error: $COMPOSE_FILE not found"
  exit 1
fi

echo "Starting production Docker Compose using $COMPOSE_FILE"
docker-compose -f "$COMPOSE_FILE" up --build -d

echo "Production services are starting (detached). Use 'docker-compose -f $COMPOSE_FILE ps' to check status."
