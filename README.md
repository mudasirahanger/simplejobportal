# Job Portal: Laravel API + Next.js Web + React Native App

A full-stack job portal with **one Laravel API** serving **two clients**: a server-rendered Next.js website and an Expo (React Native) mobile app.
Candidates search jobs, apply with a resume and track their applications. Employers manage a company profile, post jobs and review applicants.

<p align="center">
  <img src="docs/screenshots/web-jobs.png" alt="Web – job list" width="68%" />
  &nbsp;
  <img src="docs/screenshots/mobile-jobs.png" alt="Mobile app – job list" width="22%" />
</p>

---

## Features

### Candidate
- Search jobs by keyword, location, job type and category
- View job details with company info
- Apply with a resume (PDF / DOC / DOCX, max 5 MB) and an optional cover letter
- Track application status: *pending → reviewed → shortlisted / rejected*
- Works on **web and mobile** (pick the resume straight from the phone)

### Employer (web)
- Company profile with logo upload
- Post, edit, close / reopen and delete jobs
- Dashboard with job, open-job and application counts
- View applicants, read cover letters, download resumes, and update application status

---

## Tech Stack

| Layer | Technology |
|---|---|
| **API** | Laravel 13, Sanctum (token auth), SQLite, Redis (cache) |
| **Web** | Next.js (App Router, Cache Components, Server Components + Suspense streaming), Bootstrap 5.3 |
| **Mobile** | React Native, Expo, Expo Router, Expo SecureStore, Expo Document Picker |
| **Tooling** | Postman collection, Predis, Laravel seeders |

## Architecture

```mermaid
flowchart LR
    W["Next.js Web<br/>(SSR + client dashboards)"] -- "Bearer token" --> A["Laravel 13 API<br/>Sanctum + role middleware"]
    M["React Native / Expo<br/>(candidate app)"] -- "Bearer token" --> A
    A --> D[("SQLite")]
    A --> R[("Redis<br/>response cache")]
    A --> S[["Private storage<br/>resumes"]]
```

### Technical highlights
- **One auth system for web and mobile.** Both clients use Sanctum personal access tokens, which avoids cross-domain cookie and CSRF issues.
- **Role-based access.** A custom `role:employer` / `role:candidate` middleware handles roles, plus ownership checks on every employer action.
- **Redis response cache.** Public GET endpoints are cached with cache tags. Model events (`saved` / `deleted`) flush the cache automatically when jobs, companies or categories change. Authenticated requests are never cached.
- **Public UUIDs.** Jobs keep an integer primary key internally but expose a UUID in URLs and the API (`HasUuids` + `getRouteKeyName()`), so IDs can't be guessed or enumerated.
- **Private resume storage.** Resumes are stored outside the public disk and can be downloaded only by the employer who owns the job.
- **SEO-friendly web.** The job list and job pages are server-rendered with per-job `generateMetadata`, streamed with `<Suspense>`, and use React `cache()` to de-duplicate API calls.
- **Secure mobile session.** The token is stored in the iOS Keychain / Android Keystore via SecureStore. The mobile app has infinite scroll and pull-to-refresh, and refreshes the applications tab on focus.

---

## Screenshots

### Web (Next.js + Bootstrap)
![Web – job list with search and filters](docs/screenshots/web-jobs.png)

### Mobile (React Native + Expo)
<img src="docs/screenshots/mobile-jobs.png" alt="Mobile – job list with search and type filters" width="300" />

---

## Project Structure

```
job-portal/
├── backend/                     # Laravel 13 API
│   ├── app/Http/Controllers/Api/   Auth, Company, JobListing, JobApplication
│   ├── app/Http/Middleware/        EnsureRole, CacheResponse
│   ├── app/Models/                 User, Company, Category, JobListing, JobApplication
│   ├── app/Models/Concerns/        FlushesApiCache (cache invalidation trait)
│   ├── database/migrations/
│   ├── database/seeders/
│   └── routes/api.php
├── web/                         # Next.js website
│   ├── app/                        pages (jobs, auth, candidate, employer)
│   ├── components/
│   ├── context/AuthContext.js
│   ├── hooks/useRequireAuth.js
│   └── lib/                        api client, formatters
├── mobile/                      # Expo app
│   └── src/
│       ├── app/                    Expo Router screens (tabs, jobs/[id], login, register)
│       ├── components/
│       ├── context/AuthContext.js
│       └── lib/                    api client, formatters, theme
└── docs/
    ├── screenshots/
    └── Job Portal API.postman_collection.json
```

---

## Getting Started

### Prerequisites
- PHP 8.3+ and Composer
- Node.js 20+ and npm
- Redis (`brew install redis && brew services start redis`)
- Expo Go on your phone, or the iOS Simulator / Android Emulator

### 1. Backend (Laravel API)
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
```
Set these in `backend/.env`:
```env
DB_CONNECTION=sqlite
CACHE_STORE=redis
REDIS_CLIENT=predis
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
```
Then run:
```bash
php artisan migrate --seed
php artisan storage:link
php artisan serve --host=0.0.0.0 --port=8000
```

### 2. Web (Next.js)
```bash
cd web
npm install
```
Create `web/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
NEXT_PUBLIC_STORAGE_URL=http://localhost:8000/storage
```
```bash
npm run dev        # http://localhost:3000
```

### 3. Mobile (Expo)
```bash
cd mobile
npm install
```
Create `mobile/.env` using your computer's local IP address (`ipconfig getifaddr en0` on macOS):
```env
EXPO_PUBLIC_API_URL=http://<your-local-ip>:8000/api
EXPO_PUBLIC_STORAGE_URL=http://<your-local-ip>:8000/storage
```
```bash
npx expo start -c   # scan the QR code with Expo Go, or press i / a
```
> iOS Simulator can use `http://localhost:8000`; Android Emulator uses `http://10.0.2.2:8000`.

### Seeded test accounts (local development only)
| Role | Email | Password |
|---|---|---|
| Employer | `employer@test.com` | `password` |
| Candidate | `candidate@test.com` | `password` |

---

## API Reference

All requests need `Accept: application/json`. Protected routes need `Authorization: Bearer <token>`.
Import `docs/Job Portal API.postman_collection.json` into Postman. Logging in saves the tokens automatically.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/register` | Public | Register (candidate or employer) |
| POST | `/api/login` | Public | Login, returns token |
| GET | `/api/jobs` | Public · cached | List open jobs (`search`, `location`, `type`, `category`, `page`) |
| GET | `/api/jobs/{uuid}` | Public · cached | Job details |
| GET | `/api/categories` | Public · cached | Job categories |
| GET | `/api/me` | Auth | Current user |
| POST | `/api/logout` | Auth | Revoke current token |
| GET | `/api/company` | Employer | My company |
| POST | `/api/company` | Employer | Create / update company (multipart, optional logo) |
| GET | `/api/employer/jobs` | Employer | My jobs with application counts |
| POST | `/api/jobs` | Employer | Create job |
| PUT | `/api/jobs/{uuid}` | Employer (owner) | Update job (partial updates allowed) |
| DELETE | `/api/jobs/{uuid}` | Employer (owner) | Delete job |
| GET | `/api/jobs/{uuid}/applications` | Employer (owner) | Applicants for a job |
| PATCH | `/api/applications/{id}/status` | Employer (owner) | Update application status |
| GET | `/api/applications/{id}/resume` | Employer (owner) | Download resume |
| POST | `/api/jobs/{uuid}/apply` | Candidate | Apply (multipart: `resume`, `cover_letter`) |
| GET | `/api/my-applications` | Candidate | My applications |

---

## Roadmap
- [ ] Policies and Form Requests in place of inline checks and validation
- [ ] API Resources for response shaping
- [ ] Queued email notification to the employer on new application (Redis queue)
- [ ] Scheduled command to auto-close jobs after their deadline
- [ ] Rate limiting on login
- [ ] Feature tests (Pest)
- [ ] MySQL with indexes and full-text search
- [ ] Employer features in the mobile app
