// ── Form submission status ───────────────────────────────────────────────────
export const FORM_STATUS_STYLE: Record<string, string> = {
  pending:  'bg-yellow-100 text-yellow-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
}

// ── Form template categories ─────────────────────────────────────────────────
export const FORM_CATEGORIES = ['academic', 'finance', 'administrative', 'other'] as const

export const FORM_CATEGORY_COLOR: Record<string, string> = {
  academic:       'bg-blue-100 text-blue-700',
  finance:        'bg-green-100 text-green-700',
  administrative: 'bg-purple-100 text-purple-700',
  other:          'bg-slate-100 text-slate-600',
}

export const FORM_FILE_TYPES = ['pdf', 'docx', 'xlsx', 'doc', 'ppt', 'other'] as const

// ── Notification types ───────────────────────────────────────────────────────
export const NOTIFICATION_TYPES = [
  'system', 'grade', 'course', 'form_approved', 'form_rejected', 'form_pending',
] as const

export const NOTIFICATION_TYPE_COLOR: Record<string, string> = {
  system:        'bg-slate-100 text-slate-600',
  grade:         'bg-blue-100 text-blue-700',
  course:        'bg-purple-100 text-purple-700',
  form_approved: 'bg-green-100 text-green-700',
  form_rejected: 'bg-red-100 text-red-700',
  form_pending:  'bg-yellow-100 text-yellow-700',
}

// ── Users ────────────────────────────────────────────────────────────────────
export const USER_ROLES = ['student', 'lecturer'] as const
export const MAX_BULK_USERS = 50

// ── Courses ──────────────────────────────────────────────────────────────────
export const COURSE_COVER_COLORS = [
  '#0B2275', '#1d4ed8', '#7c3aed', '#059669', '#dc2626', '#d97706', '#0891b2',
] as const
