-- =============================================================================
-- Admin Panel — Seed Data
-- =============================================================================
-- Run ONCE against the shared PostgreSQL database to seed initial admin accounts.
-- The portal's Flyway must have already created the admin_users table.
--
-- Default password for ALL accounts below: "password"
-- BCrypt hash: $2a$10$hACwQ5/HQI6FhbIISOUVeusy3sKyUDhSq36ryF3W7ZpMhMmozWymS
--
-- !! CHANGE ALL PASSWORDS BEFORE GOING TO PRODUCTION !!
-- !! DO NOT RUN THIS ON PROD WITH REAL CREDENTIALS    !!
-- =============================================================================

-- Create the admin_users table if it does not exist yet.
-- (Normally created by the portal's Flyway migration; this guard prevents errors
--  if you run seed_data.sql on a fresh schema that hasn't been migrated yet.)
CREATE TABLE IF NOT EXISTS admin_users (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        VARCHAR(255)        NOT NULL,
    email       VARCHAR(255) UNIQUE NOT NULL,
    password    VARCHAR(255)        NOT NULL,
    role        VARCHAR(50)         NOT NULL DEFAULT 'ADMIN',
    is_active   BOOLEAN             NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ         NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ         NOT NULL DEFAULT NOW()
);

-- Super Admin — full access to all admin panel features
INSERT INTO admin_users (id, name, email, password, role, is_active, created_at, updated_at)
VALUES (
    gen_random_uuid(),
    'Super Admin',
    'admin@myiu.edu.vn',
    '$2a$10$hACwQ5/HQI6FhbIISOUVeusy3sKyUDhSq36ryF3W7ZpMhMmozWymS',  -- password: "password"
    'SUPER_ADMIN',
    TRUE,
    NOW(),
    NOW()
)
ON CONFLICT (email) DO NOTHING;

-- Content Manager — manages courses, posts, form templates
INSERT INTO admin_users (id, name, email, password, role, is_active, created_at, updated_at)
VALUES (
    gen_random_uuid(),
    'Content Manager',
    'manager@myiu.edu.vn',
    '$2a$10$hACwQ5/HQI6FhbIISOUVeusy3sKyUDhSq36ryF3W7ZpMhMmozWymS',  -- password: "password"
    'ADMIN',
    TRUE,
    NOW(),
    NOW()
)
ON CONFLICT (email) DO NOTHING;

-- Support Staff — handles support tickets and user queries
INSERT INTO admin_users (id, name, email, password, role, is_active, created_at, updated_at)
VALUES (
    gen_random_uuid(),
    'Support Staff',
    'support@myiu.edu.vn',
    '$2a$10$hACwQ5/HQI6FhbIISOUVeusy3sKyUDhSq36ryF3W7ZpMhMmozWymS',  -- password: "password"
    'ADMIN',
    TRUE,
    NOW(),
    NOW()
)
ON CONFLICT (email) DO NOTHING;
