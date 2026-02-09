# SIAKAD Backend (Laravel 12)

This folder contains the **custom application code** for the SIAKAD backend. Laravel 12 and PHP dependencies are not included; follow the setup below.

## Requirements

- PHP 8.2+
- Composer
- MySQL 8+

## Setup

### 1. Create a new Laravel 12 project

From the **project root** (parent of `backend`), run:

```bash
composer create-project laravel/laravel backend-temp
```

### 2. Install Sanctum

```bash
cd backend-temp
composer require laravel/sanctum
```

### 3. Replace with SIAKAD code

- Copy all contents from this `backend` folder (from the repo) **into** `backend-temp`, overwriting files when prompted.
- Or: delete the original `backend` folder and rename `backend-temp` to `backend`.

### 4. Register API routes and Sanctum

Edit `bootstrap/app.php`. In the `withRouting()` call, add the `api` and `apiPrefix` entries:

```php
->withRouting(
    web: __DIR__.'/../routes/web.php',
    api: __DIR__.'/../routes/api.php',
    commands: __DIR__.'/../routes/console.php',
    health: '/up',
    apiPrefix: 'api',
)
```

Ensure `config/sanctum.php` has your frontend URL in `stateful` domains (e.g. `localhost`, `127.0.0.1`).  
Ensure `config/cors.php` allows your frontend origin.

### 5. Environment and database

```bash
cp .env.example .env
php artisan key:generate
```

Edit `.env`: set `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` for MySQL. Set `FRONTEND_URL` (e.g. `http://localhost:5173`).

```bash
php artisan migrate
php artisan db:seed
```

### 6. Run the backend

```bash
php artisan serve
```

API base URL: `http://localhost:8000`. API routes are under `/api` (e.g. `/api/login`, `/api/lessons`).

## Seeded accounts

- **Admin:** admin@siakad.test / password  
- **Teacher:** teacher@siakad.test / password  
- **Student:** student@siakad.test / password  

## API overview

- `POST /api/login` – Login (email, password)
- `POST /api/logout` – Logout (Bearer token)
- `GET /api/user` – Current user (Bearer token)
- `GET/POST/GET/PUT/DELETE /api/lessons` – Lessons CRUD
- `GET/POST/GET/PUT/DELETE /api/teachers` – Teachers CRUD
- `GET/POST/GET/PUT/DELETE /api/students` – Students CRUD
- `GET/POST/GET/PUT/DELETE /api/assignments` – Assignments CRUD
- `POST /api/assignments/{id}/submit` – Student submit assignment
- `POST /api/assignments/{id}/submissions/{submissionId}/grade` – Grade submission

All protected routes require header: `Authorization: Bearer {token}`.
