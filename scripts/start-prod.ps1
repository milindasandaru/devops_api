# PowerShell script to start production Docker Compose
# Usage: npm run prod:docker:win

$composeFile = Resolve-Path -LiteralPath './docker-compose.prod.yml' -ErrorAction SilentlyContinue
if (-not $composeFile) {
  Write-Error "Error: docker-compose.prod.yml not found in current directory"
  exit 1
}

Write-Host "Starting production Docker Compose using docker-compose.prod.yml"
docker-compose -f ./docker-compose.prod.yml up --build -d

Write-Host "Production services are starting (detached). Use 'docker-compose -f docker-compose.prod.yml ps' to check status."
