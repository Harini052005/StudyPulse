# StudyPulse Backend — Phase-Wise Implementation Guide

This guide details the complete 8-phase architectural implementation of the **StudyPulse Student Productivity Analyzer Backend**.

---

## 📌 Phase 1: Core Setup, Database & Authentication

- **Node.js & Express Setup**: Configured package environment with native ES Modules (`"type": "module"` in `package.json`).
- **Environment Management**: Implemented `dotenv` with central validation in [src/config/env.js](file:///e:/StudyPulse/backend/src/config/env.js).
- **Sequelize & MySQL Bootstrap**: Built [src/config/db.js](file:///e:/StudyPulse/backend/src/config/db.js) with auto-creation of database `studypulse_db` and automatic table synchronization. Supports in-memory SQLite fallback for test mode (`NODE_ENV=test`).
- **User Model**: Defined schema in [src/models/User.js](file:///e:/StudyPulse/backend/src/models/User.js) (`id`, `name`, `email`, `password`, `course`, `year`, timestamps). Passwords hashed using `bcryptjs` with salt round 10 and default-excluded from queries.
- **JWT & Auth Middleware**: Built [src/utils/jwt.js](file:///e:/StudyPulse/backend/src/utils/jwt.js) and [src/middleware/auth.middleware.js](file:///e:/StudyPulse/backend/src/middleware/auth.middleware.js) to verify Bearer tokens and attach `req.user`.
- **Centralized Validation & Errors**: Joi schemas in [src/validators/auth.validator.js](file:///e:/StudyPulse/backend/src/validators/auth.validator.js) with Express 5 safe wrapper in [src/middleware/validation.middleware.js](file:///e:/StudyPulse/backend/src/middleware/validation.middleware.js) and error middleware in [src/middleware/error.middleware.js](file:///e:/StudyPulse/backend/src/middleware/error.middleware.js).
- **Auth Endpoints**:
  - `POST /api/auth/register`
  - `POST /api/auth/login`
  - `GET /api/auth/me`

---

## 📌 Phase 2: Subject & Topic Modules

- **Subject Model**: Built [src/models/Subject.js](file:///e:/StudyPulse/backend/src/models/Subject.js) (`id`, `userId`, `name`, `description`).
- **Topic Model**: Built [src/models/Topic.js](file:///e:/StudyPulse/backend/src/models/Topic.js) (`id`, `subjectId`, `name`, `description`).
- **Relational Associations**: Configured `User.hasMany(Subject)` and `Subject.hasMany(Topic)` with `ON DELETE CASCADE` in [src/models/index.js](file:///e:/StudyPulse/backend/src/models/index.js).
- **Tenant Isolation Services**: Created [src/services/subject.service.js](file:///e:/StudyPulse/backend/src/services/subject.service.js) and [src/services/topic.service.js](file:///e:/StudyPulse/backend/src/services/topic.service.js) enforcing user ownership across all CRUD operations.
- **Endpoints**:
  - `/api/subjects`: `POST`, `GET`, `GET /:id`, `PUT /:id`, `DELETE /:id`
  - `/api/topics`: `POST`, `GET` (`?subjectId=`), `GET /:id`, `PUT /:id`, `DELETE /:id`

---

## 📌 Phase 3: Study Session Module

- **StudySession Model**: Built [src/models/StudySession.js](file:///e:/StudyPulse/backend/src/models/StudySession.js) (`id`, `userId`, `subjectId`, `topicId`, `durationMinutes`, `focusRating`, `notes`, `sessionDate`).
- **Associations & Indexes**: Indexed on `(userId, sessionDate)` for rapid analytical queries.
- **Validation**: Enforces `durationMinutes > 0`, `focusRating` between `1` and `5`, and ISO `sessionDate`.
- **Filtering & Pagination Service**: Implemented in [src/services/studySession.service.js](file:///e:/StudyPulse/backend/src/services/studySession.service.js) supporting `subjectId`, `topicId`, `startDate`, `endDate`, `page`, and `limit`.
- **Endpoints**:
  - `/api/study-sessions`: `POST`, `GET`, `GET /:id`, `PUT /:id`, `DELETE /:id`

---

## 📌 Phase 4: Quiz Performance Module

- **QuizResult Model**: Built [src/models/QuizResult.js](file:///e:/StudyPulse/backend/src/models/QuizResult.js) (`id`, `userId`, `subjectId`, `topicId`, `score`, `totalMarks`, `percentage`, `quizDate`).
- **Server-Side Percentage Integrity**: Implemented in [src/services/quiz.service.js](file:///e:/StudyPulse/backend/src/services/quiz.service.js). Automatically computes:
  $$\text{percentage} = \frac{\text{score}}{\text{totalMarks}} \times 100$$
  Does not trust scores/percentages passed from the client.
- **Validation**: Enforces `score >= 0`, `totalMarks > 0`, and `score <= totalMarks`.
- **Endpoints**:
  - `/api/quizzes`: `POST`, `GET`, `GET /:id`, `PUT /:id`, `DELETE /:id`

---

## 📌 Phase 5: Analytics Engine & Weak Topic Detection

- **Pure Math Calculations**: Created [src/utils/calculations.js](file:///e:/StudyPulse/backend/src/utils/calculations.js):
  - `calculateStudyStreak`: Calculates consecutive active calendar study days.
  - `calculateTopicWeaknessScore`: Multi-factor explainable algorithm:
    $$\text{weaknessScore} = (\text{quizWeakness} \times 0.50) + (\text{studyGap} \times 0.25) + (\text{lowStudyTime} \times 0.15) + (\text{focusWeakness} \times 0.10)$$
  - `calculateGrowthPercentage`: Calculates week-over-week productivity growth.
- **Analytics Service**: Built [src/services/analytics.service.js](file:///e:/StudyPulse/backend/src/services/analytics.service.js) executing dynamic SQL aggregations.
- **Endpoints**:
  - `GET /api/analytics/dashboard` — Metric summary & streaks
  - `GET /api/analytics/weekly` — Day-by-day past 7-day trend & growth %
  - `GET /api/analytics/subjects` — Subject-level hours & score aggregations
  - `GET /api/analytics/topics` — Weak Topic Detection rankings

---

## 📌 Phase 6: Dynamic Recommendation Engine & Smart Insights

- **Adaptive Revision Recommendations**: Implemented in [src/services/recommendation.service.js](file:///e:/StudyPulse/backend/src/services/recommendation.service.js) evaluating dynamic rules:
  - `REVISION` (High Priority): Quiz score < 60%.
  - `REVISION` (Medium/High Priority): Topic not studied for 5+ days.
  - `STRATEGY_CHANGE` (High Priority): High study duration (>= 120 mins) with low quiz score (< 60%). Recommends active recall over passive reading.
  - `FOCUS_OPTIMIZATION` (Medium Priority): Average focus rating < 3.0. Recommends Pomodoro technique.
  - `ADVANCED_PRACTICE` (Low Priority): Quiz score >= 85%. Recommends advanced mock tests.
- **Smart Insights Engine**: Implemented in [src/services/insight.service.js](file:///e:/StudyPulse/backend/src/services/insight.service.js) detecting macro behavioral trends (`STUDY_SURGE`, `STUDY_DROP`, `STREAK_MILESTONE`, `MOST_PRODUCTIVE_DAY`, `HIGH_EFFORT_LOW_SCORE`, etc.).
- **Endpoints**:
  - `GET /api/recommendations`
  - `GET /api/insights`

---

## 📌 Phase 7: Consolidated Single Dashboard Endpoint

- **Composite High-Performance Service**: Built [src/services/dashboard.service.js](file:///e:/StudyPulse/backend/src/services/dashboard.service.js) leveraging JavaScript `Promise.all()` to execute concurrent database queries simultaneously.
- **Single Payload**: Serves summary stats, weekly breakdown, subject distribution, quiz trends, weak topics, recommendations, insights, and recent activity in a single response payload.
- **Endpoint**:
  - `GET /api/dashboard`

---

## 📌 Phase 8: Automated Testing, Security Audit & API Documentation

- **Integration Test Suite**: Created [tests/api.test.js](file:///e:/StudyPulse/backend/tests/api.test.js) with 22 integration tests using Jest + Supertest.
- **Tenant Isolation Tests**: Verified that User B cannot access or modify User A's data.
- **Cross-Platform Test Execution**: Configured `cross-env NODE_ENV=test` and SQLite in-memory dialect fallback for instant test runs anywhere.
