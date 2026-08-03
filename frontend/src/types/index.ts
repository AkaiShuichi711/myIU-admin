export interface ApiResponse<T> {
  success: boolean
  message: string | null
  data: T
}

export interface AuthResponse {
  token: string
  name: string
  email: string
}

export interface UserDTO {
  id: string
  name: string
  username: string
  email: string
  imageUrl: string | null
  authProvider: string
  isActive: boolean
  roles: string[]
  createdAt: string
}

export interface UpdateUserRequest {
  name?: string
  roles?: string[]
  isActive?: boolean
}

export interface CourseDTO {
  id: string
  name: string
  code: string
  semester: string | null
  description: string | null
  coverColor: string
  isActive: boolean
  creatorId: string
  creatorName: string
  enrolledCount: number
  createdAt: string
}

export interface SaveCourseRequest {
  name: string
  code: string
  semester?: string
  description?: string
  coverColor?: string
  creatorId: string
}

export interface PostSummaryDTO {
  id: string
  creatorId: string
  creatorName: string
  creatorEmail: string
  caption: string | null
  location: string | null
  likeCount: number
  commentCount: number
  createdAt: string
}

export interface Page<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}


export interface FormTemplateDTO {
  id: string
  title: string
  description: string | null
  fileUrl: string | null
  fileName: string | null
  fileType: string
  category: string
  sortOrder: number
  isActive: boolean
  createdAt: string
}

export interface SaveFormTemplateRequest {
  title: string
  description?: string
  fileUrl?: string
  fileName?: string
  fileType?: string
  category?: string
  sortOrder?: number
}

export interface FormSubmissionDTO {
  id: string
  submitterId: string
  submitterName: string
  submitterEmail: string
  formTemplateId: string | null
  formTitle: string
  uploadedFileUrl: string | null
  approverEmail: string
  approverName: string
  status: 'pending' | 'approved' | 'rejected'
  rejectionReason: string | null
  createdAt: string
}

export interface CommentDTO {
  id: string
  postId: string
  userId: string
  authorName: string
  authorImage: string | null
  body: string
  createdAt: string
}

export interface CourseGradeDTO {
  id: string
  courseId: string
  courseName: string | null
  studentId: string
  studentName: string
  quiz: number | null
  exercise: number | null
  lab: number | null
  midterm: number | null
  project: number | null
  finalScore: number | null
  updatedAt: string
}

export interface CourseGroupDTO {
  id: string
  courseId: string
  courseName: string
  lecturerId: string
  lecturerName: string
  name: string
  description: string | null
  memberCount: number
  createdAt: string
}

export interface GroupMemberDTO {
  id: string
  groupId: string
  groupName: string
  courseId: string
  courseName: string
  studentId: string
  studentName: string
  createdAt: string
}

export interface NotificationDTO {
  id: string
  userId: string
  type: string
  actorName: string | null
  message: string
  read: boolean
  linkTo: string | null
  createdAt: string
}

export interface UpsertGradeRequest {
  courseId?: string
  studentId?: string
  studentName?: string
  quiz?: number | null
  exercise?: number | null
  lab?: number | null
  midterm?: number | null
  project?: number | null
  finalScore?: number | null
}

export interface SaveGroupRequest {
  courseId: string
  lecturerId: string
  lecturerName: string
  name: string
  description?: string
}

export interface AddMemberRequest {
  groupId: string
  courseId: string
  studentId: string
  studentName: string
}

export interface SupportTicketDTO {
  id: string
  submitterId: string
  submitterName: string
  submitterEmail: string
  service: string
  need: string
  description: string
  attachmentUrl: string | null
  status: 'open' | 'in_progress' | 'resolved' | 'closed'
  response: string | null
  resolvedBy: string | null
  createdAt: string
  updatedAt: string
}

export interface UpdateSupportStatusRequest {
  status: string
  response?: string
  resolvedBy?: string
}

export interface StatsDTO {
  totalUsers: number
  activeUsers: number
  students: number
  lecturers: number
  totalCourses: number
  activeCourses: number
  openTickets: number
  activeSessions: number
  pendingForms: number
}

export interface ProvisionResult {
  createAttempted: number
  createSucceeded: number
  createSkipped: number
  createLimitHit: boolean
  deleteAttempted: number
  deleteSucceeded: number
  deleteSkipped: number
  deleteLimitHit: boolean
  created: string[]
  deactivated: string[]
  errors: string[]
}
