# Madrasa Management API

## Setup

1. Copy `.env.example` to `.env` and set `DATABASE_URL`, a private `JWT_SECRET` of at least 32 characters, and the `SEED_ADMIN_*` values.
2. Ensure the PostgreSQL schema from `src/prisma/contract.prisma` has been migrated.
3. Run `pnpm install`, `pnpm seed`, then `pnpm dev`.

The seed creates an admin only when the admin table is empty. The initial password must be at least 12 characters and is stored as a bcrypt hash. Running the seed again does not create another admin.

## Authentication

`POST /api/auth/login` accepts `{ "email": "...", "password": "..." }` and sets the `madrasa_token` HttpOnly cookie. The token is not returned in the response body. Use `credentials: 'include'` in browser requests; CORS allows credentials for `CORS_ORIGIN`. `GET /api/auth/me` returns the current admin, and `POST /api/auth/logout` clears the cookie. All management endpoints require this cookie. Health and login are public.

## Routes

Every CRUD resource supports `GET /resource?page=1&limit=20`, `GET /resource/:id`, `POST /resource`, `PATCH /resource/:id`, and `DELETE /resource/:id`. List page size is capped at 100; create and update bodies are validated against the database contract.

| Base path         | Resources                                                                             |
| ----------------- | ------------------------------------------------------------------------------------- |
| `/api/students`   | Students                                                                              |
| `/api/teachers`   | Teachers                                                                              |
| `/api/staff`      | Staff                                                                                 |
| `/api/classes`    | Classes; class-subject assignments at `/subjects`                                     |
| `/api/subjects`   | Subjects                                                                              |
| `/api/attendance` | Student attendance at `/students`; teacher attendance at `/teachers`                  |
| `/api/hostel`     | Rooms at `/rooms`; student allocations at `/allocations`                              |
| `/api/meals`      | Plans at `/plans`; attendance at `/attendance`                                        |
| `/api/fees`       | Unified fee collection at `/collect`; fee records at `/student-fees`; payment history at `/payments`; legacy structures at `/structures` |
| `/api/exams`      | Exams; results at `/results`                                                          |
| `/api/routines`   | Timetable entries                                                                     |
| `/api/donations`  | Donations                                                                             |
| `/api/expenses`   | Expenses                                                                              |
| `/api/notices`    | Notices                                                                               |
| `/api/dashboard`  | Aggregate counts for key management records                                           |
