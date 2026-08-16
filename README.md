# StudyPulse — Student Productivity Analyzer

StudyPulse is a full-stack Student Productivity Analyzer application featuring an intelligent Node.js/Express/MySQL analytics backend and a modern visual web frontend.

---

## 📁 Repository Structure

```
StudyPulse/
├── backend/            # Express.js + MySQL + Sequelize REST API Backend
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── validators/
│   ├── tests/          # Jest + Supertest integration tests
│   ├── .env.example
│   ├── package.json
│   ├── PHASE_WISE_GUIDE.md # Detailed 8-phase implementation guide
│   └── README.md       # Backend API documentation
│
└── frontend/           # Visual Student Productivity Dashboard Frontend
    ├── src/
    │   ├── assets/
    │   ├── components/
    │   ├── context/
    │   ├── services/
    │   ├── styles/
    │   ├── utils/
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    └── package.json
```

---

## 🚀 Quick Start Guide

### 1. Run the Backend (`http://localhost:5000`)
```bash
cd backend
npm install
npm run dev
```

### 2. Run the Frontend (`http://localhost:5173`)
```bash
cd frontend
npm install
npm run dev
```

---

## 📚 Documentation
- See [backend/README.md](file:///e:/StudyPulse/backend/README.md) for full REST API specifications.
- See [backend/PHASE_WISE_GUIDE.md](file:///e:/StudyPulse/backend/PHASE_WISE_GUIDE.md) for step-by-step backend architecture breakdown.
