-- ─────────────────────────────────────────────────────────────────────────────
-- Performance indexes — run once on the target database.
-- These mirror the @Index annotations on the entity classes.
-- ddl-auto=none means Hibernate will NOT create these automatically.
-- ─────────────────────────────────────────────────────────────────────────────

-- users
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_email     ON users (email);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_is_active ON users (is_active);

-- courses
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_courses_is_active  ON courses (is_active);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_courses_creator_id ON courses (creator_id);

-- posts
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_posts_creator_id ON posts (creator_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_posts_created_at ON posts (created_at DESC);

-- form_submissions
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_fsub_status       ON form_submissions (status);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_fsub_submitter_id ON form_submissions (submitter_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_fsub_created_at   ON form_submissions (created_at DESC);

-- course_groups (enrollments)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_cgroups_course_id ON course_groups (course_id);

-- group_members
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_gmembers_course_id ON group_members (course_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_gmembers_group_id  ON group_members (group_id);

-- course_grades
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_grades_course_id  ON course_grades (course_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_grades_student_id ON course_grades (student_id);

-- admin_notifications
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_notif_user_id ON admin_notifications (user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_notif_type    ON admin_notifications (type);

-- ─────────────────────────────────────────────────────────────────────────────
-- CONCURRENTLY: PostgreSQL builds the index without locking writes.
-- Safe to run on a live database — no downtime required.
-- ─────────────────────────────────────────────────────────────────────────────
