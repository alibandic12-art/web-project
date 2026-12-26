# Web Project

This repository contains a React/Vite frontend and a Laravel API.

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
