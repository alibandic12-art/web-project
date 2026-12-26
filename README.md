# Web Project

This repository contains a React/Vite frontend and a Laravel API.

## Live demo

- Frontend: https://alibandic12-art.github.io/web-project/
- API: https://web-project-api.onrender.com

The API and database run on Render's free tier for classroom/demo use. Free API
instances can sleep when idle, and free PostgreSQL databases expire after 30
days. The app is seeded with fictional demo data; do not enter real personal or
health information.

## Projects

- `qonline-web-ts` - React + TypeScript frontend
- `qonline-api` - Laravel API

## Frontend

```powershell
cd qonline-web-ts
npm install
npm run dev
```

## API

```powershell
cd qonline-api
composer install
Copy-Item .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve
```
