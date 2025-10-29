---
title: "Resolution: Sample Docker start script missing"
labels: documentation
---

Resolution
----------

This demo issue was resolved by adding a `start` script to `package.json`, so the Dockerfile's `CMD ["npm", "start"]` succeeds.

Actions performed (demo)
- Added `"start": "node index.js"` to `package.json`.
- Verified that `npm start` runs locally in the nested project folder.
- Updated README with Docker run instructions.

Notes
-----
This is a local/demo resolution file stored in the repo to show how an issue would be documented and closed. In a real workflow you'd:

1. Create the GitHub Issue using the Bug template.
2. Create a branch, commit a fix with message `Fixes #<issue-number>` so GitHub will auto-close the issue when the PR merges.
3. Open a PR, review, and merge.
