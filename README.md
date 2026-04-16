# Course Enrollment and Progress Tracking System

Full-stack MERN LMS with JWT auth, role-based access, modular Express services, Socket.io notifications, progress tracking, certificates, recommendations, gamification, and analytics dashboards.

## Workspace

- `backend/` Express + MongoDB + Socket.io API
- `frontend/` React + Vite + Tailwind dashboard app

## Quick Start

1. Install dependencies:
   `npm install`
   `npm install --prefix backend`
   `npm install --prefix frontend`
2. Copy env files:
   `backend/.env.example` -> `backend/.env`
   `frontend/.env.example` -> `frontend/.env`
3. Seed demo data:
   `npm run seed`
4. Start both apps:
   `npm run dev`

## Demo Accounts

- Admin: `admin@lms.dev` / `Admin1234`
- Instructor: `instructor1@lms.dev` / `Instructor123`
- Student: `student1@lms.dev` / `Student123`

## Core Features

- JWT access/refresh auth with role-based authorization
- Course CRUD, announcements, roster view, and instructor course studio
- Instant enrollment, lesson completion, assessment scoring, and percentage progress
- Certificate PDF generation on completion
- Socket-driven notifications and scheduled deadline reminders
- Rule-based recommendations prepared for future ML integration
- Points, badges, and leaderboard gamification
- Admin and instructor analytics with Recharts
