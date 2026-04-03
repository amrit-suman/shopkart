-- Run this once to add profile columns to existing users table
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS avatar  VARCHAR(255),
  ADD COLUMN IF NOT EXISTS address TEXT;
