# NetWise PNG
## Task 2 Software Testing Quality Framework Report

**Student:** John Moyor  
**Student ID:** 00154  
**Project:** NetWise PNG cybersecurity awareness web application  
**Testing standard:** ISO/IEC/IEEE 29119  
**Test date:** 27 August 2026  
**Submission due:** 28 August 2026, 4:06 pm

This report documents the testing performed on the NetWise PNG source code and running local services. Page breaks should be inserted after this cover page, the contents page, and each numbered section when this Markdown document is transferred to Microsoft Word.

--- PAGE BREAK ---

# Contents

1. Introduction
2. Testing Report: System Testing
3. Testing Report: Unit/Program Testing
4. Testing Report: Database/File System Testing
5. Overall Conclusion and Final Recommendation
6. Glossary
7. References

--- PAGE BREAK ---

# 1. Introduction

NetWise PNG is a cybersecurity awareness web application intended to help Papua New Guinean users recognise phishing, improve password security, and understand social engineering. The application provides public registration and login pages, authenticated learning pages, modules, quizzes, progress tracking, badges, and an administrator area. The frontend is a React 18 single-page application built with Vite. An Express Node.js backend provides API routes, while Supabase provides authentication and PostgreSQL data storage. The database schema includes profiles, modules, quizzes, badges, and progress tables protected by Row Level Security (RLS).

This report applies the testing concepts and process described by ISO/IEC/IEEE 29119. The work is organised around planning the required tests, designing representative cases, executing available checks, and reporting results with evidence. The purpose is not simply to show that the application builds. It is to determine whether the complete user journey works, whether individual program behaviours produce correct results, and whether the database protects data integrity and user privacy.

Testing was carried out on 27 August 2026 from the project repository on a Windows development workstation. The available automated commands were identified from the root, frontend, and backend package files. The frontend has a production build script but no Jest, Vitest, Cypress, Playwright, or other automated test script. The backend has start and development scripts but no unit-test command. Consequently, executable build and HTTP checks were run directly, while Supabase CRUD, authenticated browser journeys, and role-based database checks are recorded as blocked or pending where a live authenticated test account or SQL session was required. A pending test is not treated as a pass or failure.

The main risks under test were incorrect navigation, unauthorised access, incorrect quiz scoring, incorrect badge awards, and cross-user access to progress data. The final recommendation is based on the evidence actually obtained during this test session.

--- PAGE BREAK ---

# 2. Testing Report: System Testing

## 2.1 Scope and method

System testing considered NetWise PNG as a complete product. The planned journey was Register, Login, Home, Modules, Module Reader, Quiz, result, and Badges. The route configuration was also inspected for `/login`, `/register`, `/home`, `/modules`, `/quiz/:moduleId`, `/admin`, and `/badges`. Non-functional coverage included startup, basic availability, unauthorised API access, responsive usability, and bundle size.

## 2.2 Documentation of executed tests

| Test ID | What was tested | Planned result | Actual result | Status | Evidence |
|---|---|---|---|---|---|
| SYS-01 | Frontend production build | JSX, imports, CSS modules, and routes compile | Vite transformed 1,668 modules and produced `dist` successfully in 1 minute 5 seconds | PASS | Terminal build output |
| SYS-02 | Frontend service availability | Application responds at local URL | `http://localhost:5173` returned HTTP 200 and 775 bytes | PASS | HTTP response |
| SYS-03 | Backend health endpoint | API returns HTTP 200 and health JSON | `/api/health` returned HTTP 200 and `{"status":"ok","service":"NetWise PNG API"}` | PASS | HTTP response |
| SYS-04 | Unauthenticated modules request | Protected API rejects request without token | `/api/modules` returned HTTP 401 | PASS | HTTP response |
| SYS-05 | Route registration review | Required user and admin routes exist | `App.jsx` contains the required route definitions and separate `RequireAuth` and `RequireAdmin` guards | PASS, source verified | `frontend/src/App.jsx` |
| SYS-06 | Register through quiz and badge journey | User can complete the full journey | Requires a live browser session, Supabase project, and test account | BLOCKED | No authenticated evidence |
| SYS-07 | Normal user attempts `/admin` | User is redirected or denied | Guard logic redirects a non-admin to `/dashboard`; live browser confirmation remains pending | PENDING | Source evidence only |
| SYS-08 | Mobile and desktop usability | Layout remains readable at 375 px and 1440 px | Requires browser interaction and screenshots | BLOCKED | No screenshots captured |
| SYS-09 | Performance | Home and Modules load acceptably | Build emitted a warning that the JavaScript chunk is 542.24 kB minified, over the 500 kB recommendation | REVIEW | Vite build output |

The backend start command itself returned `EADDRINUSE` because port 3001 was already occupied. This was not recorded as a product failure: it demonstrated that another backend instance was already running, and the direct health request to that instance passed. The build produced a non-blocking bundle-size warning. Code splitting should be considered before production because a large initial JavaScript chunk can increase load time for users on slower connections.

## 2.3 Corrective actions

The requested earlier defects involving a missing `navigate` import, missing `quizBtn` style, and an unregistered quiz route are not present in this checkout. The route, `useNavigate` import, and CSS module reference currently compile successfully. They should still be included in a regression checklist if earlier versions are used as assessment evidence.

The authentication loading guard is also present. Both `RequireAuth` and `RequireAdmin` return a loading view while the AuthContext is resolving, which prevents an immediate redirect caused by a session-loading race. This is source-confirmed but should be retested through refreshes on every protected page.

The most important system-level corrective action is the quiz data exposure identified during review. The schema permits authenticated users to select `correct_answer` from `quizzes`, even though the schema comment says scoring is server-side. The frontend currently reads that field and calculates the score in `QuizPage.jsx`. This makes the correct answer available to a client who can inspect network responses. Move scoring to a trusted backend function or return quiz questions without the answer, then retest quiz integrity and badge awards.

--- PAGE BREAK ---

# 3. Testing Report: Unit/Program Testing

## 3.1 Scope and method

Unit/program testing examined individual functions, components, and program boundaries. The intended cases included quiz score calculation, the 80% pass threshold, `parseInt(moduleId)`, progress and badge conditions, answer-string comparison, route guards, and API middleware. There is no automated unit-test framework in either package file, so the executable compilation and HTTP checks were used as program-level evidence. Individual calculation cases remain pending until a test runner or repeatable manual harness is added.

## 3.2 Documentation of tests

| Test ID | Component or function | Input | Expected output | Actual output | Status |
|---|---|---|---|---|---|
| UNT-01 | Vite compiler and React modules | Full frontend source | Successful production compilation | 1,668 modules transformed; build passed | PASS |
| UNT-02 | Backend `/api/health` handler | GET request | HTTP 200 with service status | Exact expected JSON returned | PASS |
| UNT-03 | Authentication middleware | GET `/api/modules` without token | HTTP 401 | HTTP 401 returned | PASS |
| UNT-04 | Quiz score calculation | Five answers with four correct | 80%, pass true | Logic in `QuizPage.jsx` uses `Math.round(correct / questions.length * 100)` and `score >= 80`; runtime case not automated | PENDING |
| UNT-05 | Text answer validation | Submitted answer `'a'` against DB `'a'` | Match is correct | Strict equality is present in source; runtime case not automated | PENDING |
| UNT-06 | Module parameter conversion | Module IDs 1, 2, and 3 | Correct progress row uses numeric module ID | `parseInt(moduleId)` is used when writing progress; runtime case not automated | PENDING |
| UNT-07 | Badge condition | Read true and quiz passed true | `badge_earned` true | Source uses `passed && existing?.module_read`; runtime case not automated | PENDING |
| UNT-08 | Badge negative cases | Only one condition true | Badge remains false | Source expression prevents award when either condition is false; runtime case not automated | PENDING |
| UNT-09 | Missing named components | Search for `useQuiz.js`, `ScamAlert.jsx`, `BadgeSummary.jsx` | Components can be tested individually | No matching files were found in the checkout | N/A |
| UNT-10 | Auth loading state | AuthContext still loading | Loading view before redirect | Both route guards contain a loading branch | PASS, source verified |

The quiz implementation uses the database value as text and compares it with the selected option value using strict equality. This is appropriate for letter-based answers such as `a` through `d`, provided the database values and UI values use the same representation. The empty-question case is handled by showing a no-quiz message, but a zero-question submission should also be covered by a defensive unit test before the scoring function is reused elsewhere.

## 3.3 Corrective actions

The absence of a test runner is the principal unit-testing gap. Add a small Vitest suite for a pure scoring function, with cases for 5/5, 4/5, 3/5, unanswered questions, and an empty question list. Add tests for numeric module IDs and string answer values. Backend middleware tests should mock Supabase responses for no token, invalid token, normal user, and administrator.

An earlier parser issue involving nested object literals and arrow functions inside JSX `.map()` callbacks is a valid code-review lesson. The corrective approach was to simplify JSX callbacks and use named helper functions or standard `function` declarations where the parser became unreliable. The successful Vite build is evidence that the current source is syntactically valid, but it does not replace behavioural tests.

--- PAGE BREAK ---

# 4. Testing Report: Database/File System Testing

## 4.1 Scope and method

Database testing focused on Supabase schema creation, CRUD, integrity, access control, and configuration. The schema was inspected locally, but no Supabase SQL session was executed during this run. Therefore, database results are pending rather than assumed from the SQL text.

## 4.2 Documentation of tests

| Test ID | What was tested | Planned method | Expected result | Status |
|---|---|---|---|---|
| DB-01 | Tables and RLS | Run schema in Supabase SQL Editor | Five public tables exist and RLS is enabled | PENDING |
| DB-02 | Module, quiz, and badge seed data | Count rows after schema execution | Starter records are available | PENDING |
| DB-03 | Profile trigger | Register a test user | Matching profile is created | PENDING |
| DB-04 | Progress CRUD | Insert, select, update, and delete as permitted | Valid progress changes persist | PENDING |
| DB-05 | Duplicate progress | Insert same user/module twice | Unique constraint rejects duplicate | PENDING |
| DB-06 | RLS isolation | User A queries User B progress | Empty or denied result | PENDING |
| DB-07 | Admin write access | Admin creates/updates/deletes module and quiz | Operation succeeds for admin only | PENDING |
| DB-08 | Foreign keys and cascades | Delete module and inspect related rows | Related quizzes/progress cascade as defined | PENDING |
| DB-09 | Correct-answer data type | Inspect `quizzes.correct_answer` and rows | Values are text such as `a` to `d`, not old integers | PENDING |
| DB-10 | Timestamp trigger | Update progress row | `updated_at` changes | PENDING |
| DB-11 | Environment security | Inspect ignored env files and frontend bundle | Service key is not exposed to browser | PENDING |
| DB-12 | Backup and recovery | Use Supabase platform recovery documentation | Managed backup/recovery procedure is documented | PENDING |

Source inspection confirms `correct_answer TEXT NOT NULL`, a unique `(user_id, module_id)` constraint, foreign keys, cascade rules, `updated_at` trigger, profile creation trigger, and RLS enabled on profiles, modules, quizzes, badges, and progress. It also confirms policies for authenticated reads, admin writes, and users' own progress. These are design controls, not execution evidence.

## 4.3 Corrective actions

The schema change from integer-style answers to text answers is appropriate for the quiz interface, which submits values represented by letters. A migration check must confirm that no legacy integer-style values remain. The project also uses the newer publishable/secret key arrangement in its environment naming. The secret service-role key must remain backend-only and must never be placed in a Vite-exposed frontend variable.

The RLS policies require live two-user testing. User A must be unable to read or update User B's progress, and anonymous requests must be rejected. Admin access must be checked separately. The quiz policy currently allows authenticated users to read `correct_answer`; this is a security and assessment-integrity defect. Remove that field from client-facing reads or implement server-side scoring. After the fix, rerun quiz submission, score, and badge tests.

Supabase free-tier backup and recovery are managed by the platform, so no local backup script was required for this prototype. The final submission should still state the platform dependency and record the recovery procedure or available project backup evidence.

--- PAGE BREAK ---

# 5. Overall Conclusion and Final Recommendation

The testing performed on 27 August 2026 confirmed that the frontend production build succeeds, the frontend service responds with HTTP 200, the backend health endpoint responds with HTTP 200, and an unauthenticated modules request is rejected with HTTP 401. Source inspection also confirmed that the required routes are registered, authentication loading is guarded, quiz answers are compared as text, module IDs are converted to integers for progress writes, and the database schema contains key constraints and RLS policies.

However, the complete registered-user journey was not executed with a live Supabase account. Authenticated module reading, quiz submission, progress persistence, badge unlocking, admin access, cross-user RLS isolation, CRUD, backup/recovery, and responsive browser checks therefore remain pending. There is also no automated unit-test suite. A security concern was found during review: authenticated clients can receive `correct_answer` through the quiz table policy and the frontend scores locally. This undermines quiz integrity even though the displayed score logic is straightforward.

**Final recommendation: [X] Further testing required    [ ] Approved with minor improvements    [ ] Approved**

The application should not be presented as fully approved until the live Supabase tests are completed, the quiz answer exposure is corrected, and the critical regression journey is repeated. The existing build and HTTP results provide a sound technical starting point, but they do not prove end-to-end readiness.

--- PAGE BREAK ---

# 6. Glossary

**API:** Application Programming Interface used for communication between software systems.  
**CRUD:** Create, Read, Update, and Delete operations.  
**Blocked execution:** A planned test that cannot run because a required account, service, environment, or tool is unavailable.  
**Regression test:** A previously passed test repeated after a change to check that existing behaviour still works.  
**RLS:** Row Level Security, a PostgreSQL feature that limits records a database user can read or modify.  
**STQF:** Software Testing Quality Framework used to organise software quality evidence for this assessment.  
**System test:** A test of the complete integrated application against its requirements.  
**Unit/program test:** A focused test of an individual function, component, hook, route, or middleware behaviour.  
**Test evidence:** An output, screenshot, log, query result, or other record proving what happened during execution.  
**Pass threshold:** The minimum score required for a quiz to be considered successful; NetWise PNG uses 80 percent.  
**RLS policy:** A database rule controlling which rows a role or authenticated user may access.  
**Publishable key:** A client-safe Supabase key intended for public application use; it does not replace server protection for secret operations.

--- PAGE BREAK ---

# 7. References

International Organization for Standardization. (2021). *ISO/IEC/IEEE 29119-1:2021 software and systems engineering - Software testing - Part 1: General concepts*. https://www.iso.org/standard/81649.html

International Organization for Standardization. (2021). *ISO/IEC/IEEE 29119-2:2021 software and systems engineering - Software testing - Part 2: Test processes*. https://www.iso.org/standard/81650.html

Supabase. (n.d.). *Row Level Security*. https://supabase.com/docs/guides/database/postgres/row-level-security

Vite. (n.d.). *Building for production*. https://vite.dev/guide/build

NetWise PNG project source code. (2026). *Frontend, backend, and Supabase schema files*. Local project repository.
