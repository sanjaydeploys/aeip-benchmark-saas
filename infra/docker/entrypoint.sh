#!/bin/sh
set -e
# Wait for DB
if [ "$1" = "api" ]; then
  until nc -z -v -w30 ${POSTGRES_HOST:-postgres} 5432; do
    echo "Waiting for Postgres..."
    sleep 5
done
fi
exec "$@"
