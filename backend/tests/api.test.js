import request from 'supertest';
import app from '../src/app.js';
import { sequelize, User, Subject, Topic, StudySession, QuizResult } from '../src/models/index.js';
import mysql from 'mysql2/promise';
import { env } from '../src/config/env.js';

describe('StudyPulse API Integration Test Suite', () => {
  let user1Token;
  let user1Id;
  let user2Token;
  let user2Id;

  let testSubjectId;
  let testTopicId;

  beforeAll(async () => {
    // Force sync database tables for testing environment
    await sequelize.sync({ force: true });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  describe('1. Health Check Endpoint', () => {
    it('GET /api/health should return 200 operational status', async () => {
      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('UP');
    });
  });

  describe('2. Authentication Module (/api/auth)', () => {
    it('POST /api/auth/register should register User 1', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Harini TestUser',
        email: 'harini@example.com',
        password: 'password123',
        course: 'Computer Science',
        year: '3rd Year'
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user).toBeDefined();
      expect(res.body.data.user.email).toBe('harini@example.com');
      expect(res.body.data.user.password).toBeUndefined(); // Never return password!
      expect(res.body.data.token).toBeDefined();

      user1Token = res.body.data.token;
      user1Id = res.body.data.user.id;
    });

    it('POST /api/auth/register should reject duplicate email with 409', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Duplicate User',
        email: 'harini@example.com',
        password: 'password123'
      });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it('POST /api/auth/login should authenticate User 1', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'harini@example.com',
        password: 'password123'
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeDefined();
    });

    it('GET /api/auth/me should return current authenticated profile', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe('harini@example.com');
    });

    it('GET /api/auth/me should reject request without token with 401', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('3. Subject Module (/api/subjects)', () => {
    it('POST /api/subjects should create a new subject', async () => {
      const res = await request(app)
        .post('/api/subjects')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          name: 'Data Structures',
          description: 'Core CS algorithms and data structures'
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('Data Structures');

      testSubjectId = res.body.data.id;
    });

    it('GET /api/subjects should list user subjects', async () => {
      const res = await request(app)
        .get('/api/subjects')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBe(1);
    });
  });

  describe('4. Topic Module (/api/topics)', () => {
    it('POST /api/topics should create a topic under subject', async () => {
      const res = await request(app)
        .post('/api/topics')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          subjectId: testSubjectId,
          name: 'Dynamic Programming',
          description: 'Memoization and tabular DP algorithms'
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('Dynamic Programming');

      testTopicId = res.body.data.id;
    });

    it('GET /api/topics should list topics', async () => {
      const res = await request(app)
        .get('/api/topics')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBe(1);
    });
  });

  describe('5. Study Session Module (/api/study-sessions)', () => {
    it('POST /api/study-sessions should log a study session', async () => {
      const res = await request(app)
        .post('/api/study-sessions')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          subjectId: testSubjectId,
          topicId: testTopicId,
          durationMinutes: 90,
          focusRating: 4,
          notes: 'Practiced DP knapsack problems',
          sessionDate: '2026-08-16'
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.durationMinutes).toBe(90);
    });

    it('GET /api/study-sessions should return paginated list', async () => {
      const res = await request(app)
        .get('/api/study-sessions')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBe(1);
      expect(res.body.meta).toBeDefined();
    });
  });

  describe('6. Quiz Performance Module (/api/quizzes)', () => {
    it('POST /api/quizzes should compute percentage backend-side (14/20 = 70%)', async () => {
      const res = await request(app)
        .post('/api/quizzes')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          subjectId: testSubjectId,
          topicId: testTopicId,
          score: 14,
          totalMarks: 20,
          quizDate: '2026-08-16'
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(parseFloat(res.body.data.percentage)).toBe(70);
    });

    it('POST /api/quizzes should reject score exceeding totalMarks', async () => {
      const res = await request(app)
        .post('/api/quizzes')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          subjectId: testSubjectId,
          topicId: testTopicId,
          score: 25,
          totalMarks: 20,
          quizDate: '2026-08-16'
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('7. Analytics Engine, Recommendations & Smart Insights', () => {
    it('GET /api/analytics/dashboard should calculate productivity stats', async () => {
      const res = await request(app)
        .get('/api/analytics/dashboard')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.totalStudyHours).toBe(1.5); // 90 mins = 1.5 hrs
      expect(res.body.data.averageQuizScore).toBe(70);
    });

    it('GET /api/analytics/topics should calculate Weak Topic Detection ranking', async () => {
      const res = await request(app)
        .get('/api/analytics/topics')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].weaknessScore).toBeDefined();
    });

    it('GET /api/recommendations should return adaptive study recommendations', async () => {
      const res = await request(app)
        .get('/api/recommendations')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('GET /api/insights should return dynamic smart insights', async () => {
      const res = await request(app)
        .get('/api/insights')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('8. Consolidated Single Dashboard Endpoint (/api/dashboard)', () => {
    it('GET /api/dashboard should return consolidated data payload', async () => {
      const res = await request(app)
        .get('/api/dashboard')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.summary).toBeDefined();
      expect(res.body.data.weeklyStudy).toBeDefined();
      expect(res.body.data.subjectDistribution).toBeDefined();
      expect(res.body.data.weakTopics).toBeDefined();
      expect(res.body.data.recommendations).toBeDefined();
      expect(res.body.data.insights).toBeDefined();
      expect(res.body.data.recentSessions).toBeDefined();
    });
  });

  describe('9. Strict Tenant Isolation Verification', () => {
    beforeAll(async () => {
      // Register User 2
      const res = await request(app).post('/api/auth/register').send({
        name: 'User 2',
        email: 'user2@example.com',
        password: 'password123'
      });
      user2Token = res.body.data.token;
      user2Id = res.body.data.user.id;
    });

    it('User 2 MUST NOT be able to access User 1 subject details', async () => {
      const res = await request(app)
        .get(`/api/subjects/${testSubjectId}`)
        .set('Authorization', `Bearer ${user2Token}`);

      expect(res.status).toBe(404); // Subject not found for User 2
      expect(res.body.success).toBe(false);
    });

    it('User 2 subject list MUST NOT include User 1 subjects', async () => {
      const res = await request(app)
        .get('/api/subjects')
        .set('Authorization', `Bearer ${user2Token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(0);
    });

    it('User 2 CANNOT create topic under User 1 subject', async () => {
      const res = await request(app)
        .post('/api/topics')
        .set('Authorization', `Bearer ${user2Token}`)
        .send({
          subjectId: testSubjectId,
          name: 'Hacked Topic'
        });

      expect(res.status).toBe(404); // Subject not found or does not belong to user
      expect(res.body.success).toBe(false);
    });
  });
});
