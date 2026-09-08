# NetWise PNG - Task 2 Testing Report

**Student:** John Moyor  
**Student ID:** 00154  
**Project:** NetWise PNG cybersecurity awareness web application  
**Assessment:** Task 2 - Software Testing Quality Framework (STQF)  
**Testing standard:** ISO/IEC/IEEE 29119  
**Report date:** 19 August 2026  
**Due date:** 28 August 2026, 4:06 pm

> This report is formatted as Markdown so it can be reviewed in the repository and copied into Microsoft Word. Insert page breaks after the cover page, contents page, and each major section when preparing the final Word submission. Replace bracketed fields with the names of any additional testers and attach screenshots or exported logs in the evidence folder.

---

## Contents

1. Introduction
2. Test scope and approach
3. System testing
4. Unit/program testing
5. Database/file system testing
6. Overall conclusion and recommendation
7. Glossary
8. References

---

## 1. Introduction

NetWise PNG is a cybersecurity education application designed to help Papua New Guinean users learn about phishing, password security, and social engineering. The system provides account registration and login, learning modules, quizzes, progress tracking, badges, and an administrator area for managing modules, quiz questions, and users. The frontend is a React 18 and Vite single-page application. The backend is a Node.js and Express API, while Supabase provides authentication and PostgreSQL storage with Row Level Security (RLS).

This testing report evaluates whether the implemented system meets its functional and non-functional expectations. The report follows the terminology and evidence-oriented approach of ISO/IEC/IEEE 29119. Testing is organised into system testing, unit/program testing, and database/file system testing. Each area records the planned checks, execution status, expected result, actual result, issues, and corrective action. A test is marked **passed** only when execution evidence confirms the expected result. Checks requiring a live Supabase project, test accounts, or manual browser interaction are identified as pending rather than presented as completed.

The main testing objectives are to confirm that users can complete the learning journey, that administrators are protected by role-based access control, that quiz and progress results are accurate, and that database relationships and user data isolation work as designed.

## 2. Test scope and approach

Testing covers the application source in `frontend/src`, the Express routes in `backend/src`, and the SQL schema in `supabase/schema.sql`. The following test levels are used:

- **System testing:** end-to-end behaviour from the user interface and API boundary, including functional and non-functional requirements.
- **Unit/program testing:** individual route handlers, authentication middleware, quiz scoring logic, progress logic, React data flows, and build-time code validation.
- **Database/file system testing:** schema creation, constraints, CRUD operations, RLS, cascading deletes, timestamps, seed data, and environment-file handling.

The repository currently has no Jest, Vitest, Cypress, Playwright, or other automated test script. Therefore, the executable evidence available in this run is the successful Vite production build. Supabase integration checks must be completed against the configured project and recorded with screenshots or SQL output before final submission.

### Test environment

- Windows development workstation
- Node.js and npm
- React 18, Vite 5, Express 4, and Supabase JavaScript client
- Frontend URL: `http://localhost:5173`
- Backend URL: `http://localhost:3001`
- Database: Supabase PostgreSQL
- Test roles: one ordinary user and one administrator

### Execution summary

| Test area | Planned | Passed in this run | Failed | Blocked/pending |
|---|---:|---:|---:|---:|
| System testing | 18 | 1 | 0 | 17 |
| Unit/program testing | 12 | 1 | 0 | 11 |
| Database/file system testing | 15 | 0 | 0 | 15 |
| **Total** | **45** | **2** | **0** | **43** |

The two passed checks are the frontend production build and source-level program validation performed as part of that build. Pending checks are not failures; they require live authentication, database access, or manual browser evidence.

## 3. System testing

### 3.1 Functional requirements and test cases

| ID | Requirement and test | Expected result | Status |
|---|---|---|---|
| SYS-01 | Open the application home page | Home page loads and presents the learning entry points | Pending |
| SYS-02 | Register a new user with valid details | Account is created and a profile is available | Pending |
| SYS-03 | Register with invalid or duplicate details | Validation or a useful authentication error is displayed | Pending |
| SYS-04 | Log in with valid credentials | User reaches the authenticated application | Pending |
| SYS-05 | Log in with invalid credentials | Access is refused and an error is displayed | Pending |
| SYS-06 | View the modules list | Seeded modules are shown in order | Pending |
| SYS-07 | Open a module and mark it read | Module content loads and progress changes to read | Pending |
| SYS-08 | Start and complete a quiz | Questions and answer choices are displayed | Pending |
| SYS-09 | Submit correct and incorrect quiz answers | Score is calculated and the 80% pass threshold is applied | Pending |
| SYS-10 | Complete module plus passing quiz | Correct badge/progress state is recorded | Pending |
| SYS-11 | View dashboard and progress page | Counts and scores match stored progress | Pending |
| SYS-12 | View badges | Earned and incomplete badge states are accurate | Pending |
| SYS-13 | Refresh or resume an interrupted quiz | Saved draft/session behaviour does not lose the user journey | Pending |
| SYS-14 | Open admin dashboard as an admin | Administration navigation and statistics are available | Pending |
| SYS-15 | Attempt admin pages as a normal user | Admin functions are unavailable or denied | Pending |
| SYS-16 | Create, update, and delete a module as admin | Module CRUD changes are reflected in the application | Pending |
| SYS-17 | Create, update, and delete a quiz as admin | Quiz CRUD changes are reflected in the application | Pending |
| SYS-18 | Use the application at mobile and desktop widths | Layout remains readable and usable without overlapping controls | Pending |

### 3.2 Non-functional coverage

The system is designed for responsive desktop and mobile use, a low-bandwidth PNG context, and a dark accessible visual theme. Manual checks should confirm keyboard navigation, readable contrast, visible focus states, useful error messages, responsive layout at approximately 375 px and 1440 px widths, and acceptable page loading on a normal connection. Security checks should confirm that tokens are not displayed in the UI, service-role credentials are never bundled into the frontend, unauthenticated requests are rejected, and normal users cannot access administrator data.

### 3.3 Executed result and evidence

The frontend production build was executed from the project root using `npm run build`. Result: **passed**. Vite transformed 1,668 modules and generated the production bundle in approximately 44 seconds. The build emitted a non-blocking warning that the JavaScript chunk is larger than 500 kB after minification. This is a performance improvement item, not a functional failure. Recommended evidence: retain the terminal output and add browser screenshots for SYS-01, SYS-06, SYS-09, SYS-14, and SYS-18.

### 3.4 Corrective actions

No functional defect was confirmed by the executed build. The bundle-size warning should be reviewed by introducing route-level dynamic imports or Rollup manual chunking, followed by a performance retest. For the pending manual tests, any failure should be logged with the test ID, browser, user role, reproduction steps, expected result, actual result, severity, screenshot, code change, and retest result. A failed authentication, authorization, quiz score, or data-isolation test is critical and must be resolved before deployment.

## 4. Unit/program testing

### 4.1 Program checks

| ID | Component/check | Expected result | Status |
|---|---|---|---|
| UNIT-01 | Vite production compilation | JSX, CSS modules, and imports compile successfully | Passed |
| UNIT-02 | Express application startup | API starts and exposes `/api/health` | Pending |
| UNIT-03 | Health endpoint | Returns HTTP 200 and `{ status: "ok" }` | Pending |
| UNIT-04 | `requireAuth` middleware without token | Returns HTTP 401 | Pending |
| UNIT-05 | `requireAdmin` for normal user | Returns HTTP 403 | Pending |
| UNIT-06 | Modules route read/write separation | Users read; only admins write | Pending |
| UNIT-07 | Quiz answer submission | Score equals correct answers divided by total | Pending |
| UNIT-08 | Quiz pass threshold | Score of 80% or higher passes | Pending |
| UNIT-09 | Progress mark-read operation | Existing row updates or one row is inserted | Pending |
| UNIT-10 | Badge condition | Badge requires module read and quiz pass | Pending |
| UNIT-11 | React loading/error states | Loading and service errors are rendered without crashes | Pending |
| UNIT-12 | Session guard behaviour | Protected pages redirect or preserve session appropriately | Pending |

### 4.2 Issues and corrective actions

The project has no automated unit-test runner, so UNIT-01 is the only executable program check currently evidenced. This is a coverage gap rather than a discovered defect. Add a focused test framework in a future iteration, beginning with pure quiz scoring and progress-state tests, then middleware tests using mocked Supabase responses. Code review should specifically verify that correct quiz answers are not returned to ordinary clients, that all protected routes use `requireAuth`, and that admin routes also use `requireAdmin`.

## 5. Database/file system testing

### 5.1 Planned database checks

| ID | Database or file test | Expected result | Status |
|---|---|---|---|
| DB-01 | Execute schema in a clean Supabase project | All tables, functions, triggers, and policies create successfully | Pending |
| DB-02 | Verify seeded records | Three modules, quiz questions, and badges are present | Pending |
| DB-03 | Create profile through registration | Auth trigger creates one matching profile | Pending |
| DB-04 | Create progress row | Foreign keys accept valid user/module values | Pending |
| DB-05 | Repeat progress for same user/module | Unique constraint prevents duplicate rows | Pending |
| DB-06 | Update progress | `updated_at` changes automatically | Pending |
| DB-07 | Read another user's profile/progress | RLS prevents unauthorized access | Pending |
| DB-08 | Normal user writes module or quiz | RLS rejects the write | Pending |
| DB-09 | Admin module CRUD | Admin can insert, update, and delete | Pending |
| DB-10 | Delete module | Related quizzes and progress cascade as defined | Pending |
| DB-11 | Delete user | Profile and progress cascade; auth user deletion is controlled | Pending |
| DB-12 | Invalid foreign key and null values | Constraints reject invalid records | Pending |
| DB-13 | Query indexes and response time | Common reads remain responsive at expected seed size | Pending |
| DB-14 | Backup and restore rehearsal | Database can be restored without losing integrity | Pending |
| DB-15 | Environment file review | Secrets remain in ignored `.env` files and outside frontend bundle | Pending |

### 5.2 SQL evidence to collect

Run the schema in a test project, then record SQL output for table existence, row counts, RLS status, and duplicate prevention. Example validation queries are:

```sql
select table_name
from information_schema.tables
where table_schema = 'public'
order by table_name;

select 'modules' as table_name, count(*) from public.modules
union all select 'quizzes', count(*) from public.quizzes
union all select 'badges', count(*) from public.badges;

select user_id, module_id, count(*)
from public.progress
group by user_id, module_id
having count(*) > 1;
```

The duplicate query should return zero rows. RLS tests must be performed while authenticated as both a normal user and an admin. Service-role access must be used only by the backend and must never be placed in `frontend/.env` as a Vite-exposed variable.

### 5.3 Corrective actions

Potential corrective actions include adding indexes for frequently filtered columns such as `progress.user_id`, `progress.module_id`, and `quizzes.module_id`; reviewing query plans after realistic seed data is loaded; tightening RLS policies if cross-user reads are possible; and documenting a repeatable backup and restore procedure. The schema already contains useful integrity controls including primary keys, foreign keys, a unique `(user_id, module_id)` constraint, role checks, cascade rules, an `updated_at` trigger, and authentication profile creation. These controls should be confirmed with execution evidence rather than assumed from source inspection.

## 6. Overall conclusion and recommendation

The frontend production build passed, and source inspection shows a coherent architecture with authentication, role-based access control, progress tracking, quiz scoring, relational constraints, and RLS policies. No functional failure was confirmed in the checks executed during preparation of this report. However, most system, database, and security cases remain pending because they require a live Supabase project, valid test accounts, and browser/SQL evidence. The absence of an automated unit-test suite also limits repeatability.

**Final recommendation: Further testing required.** The system should not be described as fully approved for deployment until the pending authentication, authorization, quiz, progress, RLS, backup/recovery, and responsive-browser tests are executed and documented. After all critical cases pass and the bundle warning is reviewed, the recommendation can be reconsidered as **Approved with minor improvements**.

## 7. Glossary

- **API:** Application Programming Interface used by software components to communicate.
- **CRUD:** Create, Read, Update, and Delete operations.
- **JWT:** JSON Web Token used to represent an authenticated session.
- **RLS:** Row Level Security, a PostgreSQL mechanism that limits records visible or changeable by a user.
- **STQF:** Software Testing Quality Framework.
- **SUT:** System Under Test.
- **Test case:** A defined input, action, expected result, and actual result used to evaluate behaviour.
- **Blocked test:** A planned test that cannot execute because a required dependency or environment is unavailable.
- **Regression test:** A test repeated after a change to ensure existing behaviour still works.

## 8. References

International Organization for Standardization. (2021). *ISO/IEC/IEEE 29119-1:2021 software and systems engineering—Software testing—Part 1: General concepts*. https://www.iso.org/standard/81649.html

International Organization for Standardization. (2021). *ISO/IEC/IEEE 29119-2:2021 software and systems engineering—Software testing—Part 2: Test processes*. https://www.iso.org/standard/81650.html

Papua New Guinea Department of Information and Communications Technology. (2024). *PNG National Cyber Security Strategy 2024-2030*. https://www.ict.gov.pg/strategies/

Supabase. (n.d.). *Row Level Security*. https://supabase.com/docs/guides/database/postgres/row-level-security

Vite. (n.d.). *Building for production*. https://vite.dev/guide/build
