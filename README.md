# AEP Customer Intelligence Platform

Java + Spring Boot + React + PostgreSQL starter project.

## Structure
- backend: Spring Boot REST API
- frontend: React + Vite
- database: PostgreSQL initialization
- docs: architecture notes

## Run
1. Create PostgreSQL database `customer_intelligence`.
2. Configure `backend/src/main/resources/application.properties`.
3. Run backend: `cd backend && mvn spring-boot:run`
4. Run frontend: `cd frontend && npm install && npm run dev`
5. Open http://localhost:5173
