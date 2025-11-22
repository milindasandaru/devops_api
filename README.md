# devops_api

# under development

![CI](https://github.com/milindasandaru/devops_api/actions/workflows/pipeline.yml/badge.svg?branch=development)
![Release Drafter](https://img.shields.io/badge/release--drafter-enabled-blue?logo=github)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

## Quick start

```powershell
cd C:\Milinda\coding\git\devops_api\devops_api
npm install
npm test
npm start
```

## Docker

Build the Docker image from the nested project directory:

```powershell
cd C:\Milinda\coding\git\devops_api\devops_api
docker build -t devops_api .
docker run --rm -p 3000:3000 devops_api
```

If your app uses a different port, adjust the `-p` mapping accordingly.

---

## Contributing and community

- See [CONTRIBUTING.md](./CONTRIBUTING.md)
- Read our [Code of Conduct](./CODE_OF_CONDUCT.md)
- Security? See [SECURITY.md](./SECURITY.md)
- License: [MIT](./LICENSE)
