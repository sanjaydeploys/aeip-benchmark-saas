#!/usr/bin/env bash
set -e

# Install dependencies
if command -v pnpm > /dev/null; then
  pnpm install
else
  npm ci
fi

# Set up .env if missing
if [ ! -f .env ]; then
  cp .env.example .env
  echo "Created .env from example. Please review and adjust as needed."
fi

# Run database migrations
npm run db:migrate

echo "Setup complete. You can now run 'npm run dev' or './scripts/dev.sh' to start services."
