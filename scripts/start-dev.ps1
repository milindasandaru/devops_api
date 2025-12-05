# PowerShell script to start Neon Local and the app for development
# Usage: npm run dev:docker:win

docker-compose -f ./docker-compose.dev.yml up --build
