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
| `/api/classes`    | Classes; class details at `/:id/detail`; enroll an existing student with `POST /:id/enrollments`; edit or remove only that class enrollment with `PATCH /:id/enrollments/:studentId` or `DELETE /:id/enrollments/:studentId`. Assignments at `/subjects` (batch create at `/subjects/batch`; list filters: `classId`, `subjectId`, `teacherId`). Students can have one enrollment per class, with a class-specific roll and admission date. Deleting a class removes its enrollments and class-owned academic records but keeps student profiles and their attendance, fees, and hostel/meal history. |
| `/api/subjects`   | Subjects (Quran, akaid, masayel, sirat, ferake batila, dua, bishoy-vittik taleem, tajbid mashk, darse Quran, and bishoy-vittik muhajra categories; subject code is optional) |
| `/api/attendance` | Student attendance at `/students`; teacher attendance at `/teachers`                  |
| `/api/hostel`     | Rooms at `/rooms`; student allocations at `/allocations`. Active allocations require residential students, prevent duplicate active allocations per student, and enforce room capacity. |
| `/api/meals`      | Daily residential meal attendance at `/attendance/daily` (filter by date and class)   |
| `/api/fees`       | Unified fee collection at `/collect`; fee records at `/student-fees`; payment history at `/payments`; legacy structures at `/structures` |
| `/api/exams`      | Exams; results at `/results`                                                          |
| `/api/routines`   | Timetable entries                                                                     |
| `/api/donations`  | Regular donations (optional receipt-book number is stored for records and excluded from printed receipts; member fees are handled by `/api/lifetime-members`) |
| `/api/lifetime-members` | Lifetime members with monthly contribution due tracking; `POST /collect` records selected unpaid months |
| `/api/expenses`  | Expenses (categories include matbakh, abashon, owajifa, shikkha_unnoyon, onushthan, procharona, appayon, jatayat, and other; quantity and rate are optional, amount is total) |
| `/api/library`    | Library books (title, author, category, purchase date, active/inactive copies, comments) |
| `/api/assets`     | Madrasa assets (category, quantities by status, purchase date, storage location, comments) |
| `/api/agendas`    | Agenda records; detail with comments at `/:id/detail`; add comments at `/:id/comments`; edit/delete a comment at `/:id/comments/:commentId` |
| `/api/imdad`      | Imdad roster at `/students` (synchronized with student Imdad admission fields); monthly budget, received amount, receipt date, and extra-cost records at `/records` |
| `/api/salaries`   | Teacher and staff salary payments with monthly payroll details, voucher, paid amount, balance, and printable receipt data |
| `/api/notices`    | Notices                                                                               |
| `/api/dashboard`  | Aggregate counts for key management records                                           |

Existing students' legacy `classId` and `rollNumber` values remain visible in class rosters, class-filtered attendance/meal lists, and student profiles. They are not automatically copied into `StudentEnrollment`; new class placements are stored there.
