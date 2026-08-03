import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query'
import api from '../api/client'

// How long cached data is considered fresh — prevents refetch on every remount/focus.
// Admin data changes infrequently; 30 s is a good balance between freshness and DB load.
const STALE_MS = 30_000
import type {
  ApiResponse, Page, UserDTO, UpdateUserRequest,
  CourseDTO, SaveCourseRequest, PostSummaryDTO,
  FormTemplateDTO, SaveFormTemplateRequest, FormSubmissionDTO,
  CommentDTO, CourseGradeDTO, CourseGroupDTO, GroupMemberDTO,
  NotificationDTO, UpsertGradeRequest, SaveGroupRequest, AddMemberRequest,
  SupportTicketDTO, UpdateSupportStatusRequest,
} from '../../types'

export const QUERY_KEYS = {
  users:           'users',
  allActiveUsers:  'all-active-users',
  courses:         'courses',
  allCourses:      'all-courses',
  posts:           'posts',
  comments:        'comments',
  formTemplates:   'form-templates',
  formSubmissions: 'form-submissions',
  enrollGroups:    'enroll-groups',
  enrollMembers:   'enroll-members',
  grades:          'grades',
  notifications:   'admin-notifications',
  support:         'support-tickets',
} as const

// ── Users ────────────────────────────────────────────────────────────────────

export function useGetUsers(p: { search: string; role: string; active: string; page: number; size: number }) {
  return useQuery({
    queryKey: [QUERY_KEYS.users, p.search, p.role, p.active, p.page, p.size],
    queryFn: () => {
      const qs = new URLSearchParams({ page: String(p.page), size: String(p.size) })
      if (p.search) qs.set('search', p.search)
      if (p.role)   qs.set('role', p.role)
      if (p.active !== '') qs.set('active', p.active)
      return api.get<ApiResponse<Page<UserDTO>>>(`/users?${qs}`).then(r => r.data.data)
    },
    staleTime: STALE_MS,
    placeholderData: keepPreviousData,
  })
}

export function useGetAllActiveUsers() {
  return useQuery({
    queryKey: [QUERY_KEYS.allActiveUsers],
    queryFn: () =>
      api.get<ApiResponse<Page<UserDTO>>>('/users?active=true&size=200').then(r => r.data.data.content),
    staleTime: STALE_MS,
  })
}

export function useCreateUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (req: { email: string; name: string; role: string }) =>
      api.post<ApiResponse<UserDTO>>('/users', req),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.users] }),
  })
}

export function useUpdateUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, req }: { id: string; req: UpdateUserRequest }) =>
      api.put(`/users/${id}`, req),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.users] }),
  })
}

export function useToggleUserActive() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.put(`/users/${id}/toggle-active`),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.users] }),
  })
}

export function useDeleteUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/users/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.users] }),
  })
}

export function useBulkDeleteUsers() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (ids: string[]) => Promise.all(ids.map(id => api.delete(`/users/${id}`))),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.users] }),
  })
}

// ── Courses ──────────────────────────────────────────────────────────────────

export function useGetCourses(p: { search: string; active: string; page: number; size: number }) {
  return useQuery({
    queryKey: [QUERY_KEYS.courses, p.search, p.active, p.page, p.size],
    queryFn: () => {
      const qs = new URLSearchParams({ page: String(p.page), size: String(p.size) })
      if (p.search) qs.set('search', p.search)
      if (p.active !== '') qs.set('active', p.active)
      return api.get<ApiResponse<Page<CourseDTO>>>(`/courses?${qs}`).then(r => r.data.data)
    },
    staleTime: STALE_MS,
    placeholderData: keepPreviousData,
  })
}

export function useGetAllCourses() {
  return useQuery({
    queryKey: [QUERY_KEYS.allCourses],
    queryFn: () =>
      api.get<ApiResponse<Page<CourseDTO>>>('/courses?size=200').then(r => r.data.data.content),
    staleTime: STALE_MS,
  })
}

export function useSaveCourse() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, req }: { id?: string; req: SaveCourseRequest }) =>
      id ? api.put(`/courses/${id}`, req) : api.post('/courses', req),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.courses] }),
  })
}

export function useDeleteCourse() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/courses/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.courses] }),
  })
}

export function useToggleCourseActive() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.put(`/courses/${id}/toggle-active`),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.courses] }),
  })
}

// ── Posts ────────────────────────────────────────────────────────────────────

export function useGetPosts(p: { search: string; page: number; size: number }) {
  return useQuery({
    queryKey: [QUERY_KEYS.posts, p.search, p.page, p.size],
    queryFn: () => {
      const qs = new URLSearchParams({ page: String(p.page), size: String(p.size) })
      if (p.search) qs.set('search', p.search)
      return api.get<ApiResponse<Page<PostSummaryDTO>>>(`/posts?${qs}`).then(r => r.data.data)
    },
    staleTime: STALE_MS,
    placeholderData: keepPreviousData,
  })
}

export function useDeletePost() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/posts/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.posts] }),
  })
}

// ── Comments ─────────────────────────────────────────────────────────────────

export function useGetComments(p: { search: string; page: number; size: number }) {
  return useQuery({
    queryKey: [QUERY_KEYS.comments, p.search, p.page, p.size],
    queryFn: () => {
      const qs = new URLSearchParams({ page: String(p.page), size: String(p.size) })
      if (p.search) qs.set('search', p.search)
      return api.get<ApiResponse<Page<CommentDTO>>>(`/comments?${qs}`).then(r => r.data.data)
    },
    staleTime: STALE_MS,
    placeholderData: keepPreviousData,
  })
}

export function useDeleteComment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/comments/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.comments] }),
  })
}

// ── Forms ─────────────────────────────────────────────────────────────────────

export function useGetFormTemplates(p: { search: string; active: string; page: number; size: number }) {
  return useQuery({
    queryKey: [QUERY_KEYS.formTemplates, p.search, p.active, p.page, p.size],
    queryFn: () => {
      const qs = new URLSearchParams({ page: String(p.page), size: String(p.size) })
      if (p.search) qs.set('search', p.search)
      if (p.active !== '') qs.set('active', p.active)
      return api.get<ApiResponse<Page<FormTemplateDTO>>>(`/forms/templates?${qs}`).then(r => r.data.data)
    },
    staleTime: STALE_MS,
    placeholderData: keepPreviousData,
  })
}

export function useSaveFormTemplate() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, req }: { id?: string; req: SaveFormTemplateRequest }) =>
      id ? api.put(`/forms/templates/${id}`, req) : api.post('/forms/templates', req),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.formTemplates] }),
  })
}

export function useDeleteFormTemplate() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/forms/templates/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.formTemplates] }),
  })
}

export function useToggleFormTemplateActive() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.put(`/forms/templates/${id}/toggle-active`),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.formTemplates] }),
  })
}

export function useGetFormSubmissions(p: { search: string; status: string; page: number; size: number }) {
  return useQuery({
    queryKey: [QUERY_KEYS.formSubmissions, p.search, p.status, p.page, p.size],
    queryFn: () => {
      const qs = new URLSearchParams({ page: String(p.page), size: String(p.size) })
      if (p.search) qs.set('search', p.search)
      if (p.status) qs.set('status', p.status)
      return api.get<ApiResponse<Page<FormSubmissionDTO>>>(`/forms/submissions?${qs}`).then(r => r.data.data)
    },
    staleTime: STALE_MS,
    placeholderData: keepPreviousData,
  })
}

export function useUpdateSubmissionStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status, rejectionReason }: { id: string; status: string; rejectionReason?: string }) =>
      api.put(`/forms/submissions/${id}/status`, { status, rejectionReason }),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.formSubmissions] }),
  })
}

// ── Enrollments ───────────────────────────────────────────────────────────────

export function useGetEnrollGroups(p: { courseId: string; search: string; page: number; size: number }) {
  return useQuery({
    queryKey: [QUERY_KEYS.enrollGroups, p.courseId, p.search, p.page, p.size],
    queryFn: () => {
      const qs = new URLSearchParams({ page: String(p.page), size: String(p.size) })
      if (p.courseId) qs.set('courseId', p.courseId)
      if (p.search)   qs.set('search', p.search)
      return api.get<ApiResponse<Page<CourseGroupDTO>>>(`/enrollments/groups?${qs}`).then(r => r.data.data)
    },
    staleTime: STALE_MS,
    placeholderData: keepPreviousData,
  })
}

export function useGetEnrollMembers(p: { courseId: string; groupId: string; search: string; page: number; size: number }) {
  return useQuery({
    queryKey: [QUERY_KEYS.enrollMembers, p.courseId, p.groupId, p.search, p.page, p.size],
    queryFn: () => {
      const qs = new URLSearchParams({ page: String(p.page), size: String(p.size) })
      if (p.courseId) qs.set('courseId', p.courseId)
      if (p.groupId)  qs.set('groupId', p.groupId)
      if (p.search)   qs.set('search', p.search)
      return api.get<ApiResponse<Page<GroupMemberDTO>>>(`/enrollments/members?${qs}`).then(r => r.data.data)
    },
    staleTime: STALE_MS,
    placeholderData: keepPreviousData,
  })
}

// ── Grades ────────────────────────────────────────────────────────────────────

export function useGetGrades(p: { courseId: string; search: string; page: number; size: number }) {
  return useQuery({
    queryKey: [QUERY_KEYS.grades, p.courseId, p.search, p.page, p.size],
    queryFn: () => {
      const qs = new URLSearchParams({ page: String(p.page), size: String(p.size) })
      if (p.courseId) qs.set('courseId', p.courseId)
      if (p.search)   qs.set('search', p.search)
      return api.get<ApiResponse<Page<CourseGradeDTO>>>(`/grades?${qs}`).then(r => r.data.data)
    },
    staleTime: STALE_MS,
    placeholderData: keepPreviousData,
  })
}

// ── Notifications ─────────────────────────────────────────────────────────────

export function useGetAdminNotifications(p: { search: string; type: string; page: number; size: number }) {
  return useQuery({
    queryKey: [QUERY_KEYS.notifications, p.search, p.type, p.page, p.size],
    queryFn: () => {
      const qs = new URLSearchParams({ page: String(p.page), size: String(p.size) })
      if (p.search) qs.set('search', p.search)
      if (p.type)   qs.set('type', p.type)
      return api.get<ApiResponse<Page<NotificationDTO>>>(`/notifications?${qs}`).then(r => r.data.data)
    },
    staleTime: STALE_MS,
    placeholderData: keepPreviousData,
  })
}

export function useBroadcastNotification() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (req: { message: string; type: string; linkTo: string | null }) =>
      api.post<ApiResponse<{ sent: number }>>('/notifications/broadcast', req),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.notifications] }),
  })
}

// ── Grades (mutations) ────────────────────────────────────────────────────────

export function useUpsertGrade() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, req }: { id?: string; req: UpsertGradeRequest }) =>
      id ? api.put(`/grades/${id}`, req) : api.post('/grades', req),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.grades] }),
  })
}

export function useDeleteGrade() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/grades/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.grades] }),
  })
}

// ── Enrollments (mutations) ───────────────────────────────────────────────────

export function useSaveGroup() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, req }: { id?: string; req: SaveGroupRequest }) =>
      id ? api.put(`/enrollments/groups/${id}`, req) : api.post('/enrollments/groups', req),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.enrollGroups] }),
  })
}

export function useDeleteGroup() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/enrollments/groups/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.enrollGroups] }),
  })
}

export function useAddMember() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (req: AddMemberRequest) => api.post('/enrollments/members', req),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.enrollMembers] }),
  })
}

export function useRemoveMember() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/enrollments/members/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.enrollMembers] }),
  })
}

// ── Support Tickets ───────────────────────────────────────────────────────────

export function useGetSupportTickets(p: { status: string; search: string; page: number; size: number }) {
  return useQuery({
    queryKey: [QUERY_KEYS.support, p.status, p.search, p.page, p.size],
    queryFn: () => {
      const qs = new URLSearchParams({ page: String(p.page), size: String(p.size) })
      if (p.status) qs.set('status', p.status)
      if (p.search) qs.set('search', p.search)
      return api.get<ApiResponse<Page<SupportTicketDTO>>>(`/support?${qs}`).then(r => r.data.data)
    },
    staleTime: STALE_MS,
    placeholderData: keepPreviousData,
  })
}

export function useUpdateSupportStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, req }: { id: string; req: UpdateSupportStatusRequest }) =>
      api.put<ApiResponse<SupportTicketDTO>>(`/support/${id}/status`, req),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.support] }),
  })
}

// ── Stats ─────────────────────────────────────────────────────────────────────

export function useGetStats() {
  return useQuery({
    queryKey: ['stats'],
    queryFn: () => api.get<ApiResponse<import('../../types').StatsDTO>>('/stats').then(r => r.data.data),
    staleTime: 60_000,
  })
}

// ── Provisioning ──────────────────────────────────────────────────────────────

export function useProvision() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (file: File) => {
      const form = new FormData()
      form.append('file', file)
      return api.post<ApiResponse<import('../../types').ProvisionResult>>('/users/provision', form)
        .then(r => r.data.data)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.users] }),
  })
}
