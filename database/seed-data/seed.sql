-- Seed data for Support Ticket Management System
-- Run after migrations (npm run seed from backend/).
-- All seeded users share the password: password123
-- bcrypt hash (bcryptjs, cost 10): $2a$10$eoPYV8ssxRAkzcvJGlGeg.Tma9FQwDVWPWWHv8K/p85PlxI5JZd2W

TRUNCATE TABLE comments, tickets, users RESTART IDENTITY CASCADE;

-- 3 users with different roles
INSERT INTO users (name, email, role, password_hash) VALUES
  ('Aarav', 'aarav@ttn.com',    'admin', '$2a$10$eoPYV8ssxRAkzcvJGlGeg.Tma9FQwDVWPWWHv8K/p85PlxI5JZd2W'),
  ('Bob',   'bob@example.com',  'agent', '$2a$10$eoPYV8ssxRAkzcvJGlGeg.Tma9FQwDVWPWWHv8K/p85PlxI5JZd2W'),
  ('Carol', 'carol@example.com','agent', '$2a$10$eoPYV8ssxRAkzcvJGlGeg.Tma9FQwDVWPWWHv8K/p85PlxI5JZd2W');

-- 6 tickets covering every status (and mixed priorities)
INSERT INTO tickets (title, description, priority, status, assigned_to, created_by) VALUES
  ('Cannot log in',           'Login button does nothing when clicked.',     'High',   'Open',        2, 1),
  ('Dashboard slow',          'Dashboard takes 30s to load.',                'Medium', 'In Progress', 3, 1),
  ('Typo on landing page',    'Header says "Welcom".',                       'Low',    'Resolved',    1, 2),
  ('Export CSV broken',       'Export returns empty file for large reports.','High',   'Closed',      2, 1),
  ('Duplicate notification',  'User gets two emails for one event.',         'Medium', 'Cancelled',   3, 2),
  ('Mobile layout overflow',  'Ticket title wraps outside card on iPhone.',  'Low',    'Open',        NULL, 3);

-- Sample comments on several tickets
INSERT INTO comments (ticket_id, message, created_by) VALUES
  (1, 'Reproduced on Chrome, investigating.', 2),
  (1, 'Also happens on Firefox.',             1),
  (2, 'Looks like a slow DB query.',          3),
  (3, 'Fix ready for review.',                1),
  (4, 'Shipped in release 1.2.0.',            2),
  (5, 'Cancelled — duplicate of ticket #12.', 2);
