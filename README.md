# RB Agent source

This archive contains the RB Agent application source, Android build workflow, database migration files, and project configuration. It excludes installed dependencies, build output, repository history, private project metadata, and local credentials.

## Run locally

Requirements: Node.js 20+ and npm (or Bun).

```sh
npm install
cp .env.example .env.local
npm run dev
```

Fill in only the credentials for services you configure. Server credentials must remain private and must never be committed. Lovable Cloud provides the connected database and server environment when used through the Lovable project.

## Build

```sh
npm run build
```

## Android

The GitHub Actions workflow is in `.github/workflows/build-apk.yml`. It creates the Android platform if needed, syncs Capacitor, builds a debug APK, and uploads it as a workflow artifact.
