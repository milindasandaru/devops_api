# devops_api

## Docker

Build the Docker image from the nested project directory:

```powershell
cd C:\Milinda\coding\git\devops_api\devops_api
docker build -t devops_api .
docker run --rm -p 3000:3000 devops_api
```

If your app uses a different port, adjust the `-p` mapping accordingly.