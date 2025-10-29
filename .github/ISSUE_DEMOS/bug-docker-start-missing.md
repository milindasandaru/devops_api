---
title: "Sample: Docker start script missing"
labels: bug, triage
---

Summary
-------

Docker container exits immediately with `npm ERR! missing script: start` after building the image.

Steps to reproduce
------------------
1. From the nested project folder run:

   ```powershell
   cd C:\Milinda\coding\git\devops_api\devops_api
   docker build -t devops_api .
   docker run --rm devops_api
   ```

Expected
--------
Container starts and the Node app runs.

Actual
------
Container logs show: `npm ERR! missing script: start` and the container exits.

Environment
-----------
- Node base image: node:20-alpine
- Repo layout: nested `devops_api` folder containing `package.json`

Suggested fix
-------------
Add a `start` script to `package.json` (e.g. `"start": "node index.js"`) or change the Dockerfile CMD to call the existing `run` script.

Acceptance
----------
- `docker run` starts the app without the missing script error and the app serves on its configured port.
