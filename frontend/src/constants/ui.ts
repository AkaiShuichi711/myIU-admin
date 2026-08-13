// ── Form submission status ───────────────────────────────────────────────────
// Text-only accents (matches .badge-active / .badge-student convention) —
// no pastel fill backgrounds.
export const FORM_STATUS_STYLE: Record<string, string> = {
  pending:  'text-amber-600',
  approved: 'text-green-600',
  rejected: 'text-red-600',
}

// ── Form template categories ─────────────────────────────────────────────────
export const FORM_CATEGORIES = ['academic', 'finance', 'administrative', 'other'] as const

export const FORM_CATEGORY_COLOR: Record<string, string> = {
  academic:       'text-blue-600',
  finance:        'text-emerald-600',
  administrative: 'text-violet-600',
  other:          'text-slate-500',
}

export const FORM_FILE_TYPES = ['pdf', 'docx', 'xlsx', 'doc', 'ppt', 'other'] as const

// ── Notification types ───────────────────────────────────────────────────────
export const NOTIFICATION_TYPES = [
  'system', 'grade', 'course', 'form_approved', 'form_rejected', 'form_pending',
] as const

export const NOTIFICATION_TYPE_COLOR: Record<string, string> = {
  system:        'text-slate-500',
  grade:         'text-blue-600',
  course:        'text-violet-600',
  form_approved: 'text-green-600',
  form_rejected: 'text-red-600',
  form_pending:  'text-amber-600',
}

// ── Users ────────────────────────────────────────────────────────────────────
export const USER_ROLES = ['student', 'lecturer'] as const
export const MAX_BULK_USERS = 50

// ── Courses ──────────────────────────────────────────────────────────────────
export const COURSE_COVER_COLORS = [
  '#0B2275', '#1d4ed8', '#7c3aed', '#059669', '#dc2626', '#d97706', '#0891b2',
] as const
