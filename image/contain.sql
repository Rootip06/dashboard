-- SQL schema for games (example)
-- This file defines a simple games table and inserts a sample game entry.

CREATE DATABASE IF NOT EXISTS dashboard_project;

-- Use statement for reference (not executed by browser)
-- USE dashboard_project;

CREATE TABLE IF NOT EXISTS games (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  filename TEXT NOT NULL,
  path TEXT NOT NULL,
  description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Insert a sample game record (path is relative to project root)
INSERT INTO games (id, name, filename, path, description) VALUES
(1, 'Pro Evolution Soccer 2017', 'pes2017.zip', 'C:\Users\eyuel\Downloads\Pro Evolution Soccer 2017.zip', 'Placeholder sample game file for demo');
