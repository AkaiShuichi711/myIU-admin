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
  provisionedBy: string | null
  provisionedAt: string | null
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

export interface DashboardStatsDTO {
  totalUsers: number
  totalStudents: number
  totalLecturers: number
  totalCourses: number
  totalPosts: number
  recentUsers: UserDTO[]
  recentPosts: PostSummaryDTO[]
}

export interface ProvisionResultDTO {
  created: number
  reactivated: number
  deactivated: number
  errors: string[]
}

export interface Page<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}
