# Candidate Information

Name: Aarav Gupta 
Role: Senior Software Engineer
Primary Technology Stack: React, Node.js/Express, PostgreSQL
Primary AI Tool Used: Cursor
Project Option Selected: Support Ticket Management System (Backend-heavy) — Core + Stretch (Authentication, Sorting, Unit Tests)
Assessment Start Date: 
Submission Date: 

## Project Summary
A full-stack support ticket management system with a React frontend, an Express REST API, and a PostgreSQL database. Internal users can create, view, update, and search support tickets, add comments, and progress tickets through an enforced status lifecycle (Open, In Progress, Resolved, Closed, Cancelled) with invalid transitions rejected by the backend. Stretch goals implemented: JWT-based authentication, sorting by priority/assignee, and unit test coverage alongside the mandatory state-machine integration tests.

## Tools Used
Cursor (primary AI tool), React, Node.js, Express, PostgreSQL, Jest + Supertest (testing), JWT (authentication).

## Setup Summary
Clone the repository, run the PostgreSQL migration and seed scripts in /database, install dependencies in the backend and frontend folders, set required environment variables from .env.example, then start the backend and frontend servers. Full step-by-step instructions are in README.md.