# VOIDENCE — GitHub Upload Pack

## Repository layout
- `frontend/` — React + Vite user interface
- `backend/` — FastAPI application and API logic
- `database/` — SQL schema and seed scripts
- `docs/` — architecture, methodology, limitations and demo guide
- `test-data/` — synthetic test records
- Root files — README, `.gitignore`, Docker Compose and deployment configuration

## Upload the complete project
1. Download `VOIDENCE_COMPLETE_GITHUB_REPOSITORY.zip` and extract it.
2. Create a GitHub repository named `VOIDENCE`.
3. Upload the contents inside the extracted `VOIDENCE/` folder, not the ZIP itself.
4. Do not upload real `.env` files or secrets. Add environment variables in your deployment platform.

The archive excludes `node_modules`, build output, Python caches, pytest cache and the local SQLite database. These can be regenerated or recreated as needed.

## Separate component archives
Each ZIP can be uploaded to its own GitHub repository if you want to showcase components separately:
- `VOIDENCE_FRONTEND.zip`
- `VOIDENCE_BACKEND.zip`
- `VOIDENCE_DATABASE.zip`
- `VOIDENCE_DOCUMENTATION.zip`
- `VOIDENCE_TEST_DATA.zip`
