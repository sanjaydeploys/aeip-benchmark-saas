/**
 * @aeip/shared — Platform-wide TypeScript types, DTOs, enums, and API contracts.
 *
 * Usage:
 *   import { UserRole, type UserDto, createTaskSchema } from '@aeip/shared';
 *
 * Rules:
 * - Zero runtime dependencies except Zod.
 * - All public identifiers are exported from this single entry point.
 * - Every Zod schema has a matching inferred TypeScript type.
 */

import { z } from 'zod';

// ─────────────────────────────────────────────────────────────────────────────
// ENUMS
// ─────────────────────────────────────────────────────────────────────────────

export enum UserRole {
  OWNER  = 'OWNER',
  ADMIN  = 'ADMIN',
  MEMBER = 'MEMBER',
  VIEWER = 'VIEWER',
}

export enum ProjectStatus {
  ACTIVE    = 'ACTIVE',
  ARCHIVED  = 'ARCHIVED',
  ON_HOLD   = 'ON_HOLD',
  COMPLETED = 'COMPLETED',
}

export enum TaskStatus {
  BACKLOG     = 'BACKLOG',
  TODO        = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  IN_REVIEW   = 'IN_REVIEW',
  DONE        = 'DONE',
  CANCELLED   = 'CANCELLED',
}

export enum TaskPriority {
  URGENT = 'URGENT',
  HIGH   = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW    = 'LOW',
  NONE   = 'NONE',
}

export enum TenantPlan {
  FREE       = 'FREE',
  STARTER    = 'STARTER',
  GROWTH     = 'GROWTH',
  ENTERPRISE = 'ENTERPRISE',
}

export enum OAuthProvider {
  GOOGLE    = 'google',
  APPLE     = 'apple',
  MICROSOFT = 'microsoft',
}

export enum NotificationType {
  TASK_ASSIGNED      = 'TASK_ASSIGNED',
  TASK_STATUS_CHANGE = 'TASK_STATUS_CHANGE',
  PROJECT_INVITE     = 'PROJECT_INVITE',
  COMMENT_MENTION    = 'COMMENT_MENTION',
  SYSTEM             = 'SYSTEM',
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGINATION
// ─────────────────────────────────────────────────────────────────────────────

export const paginationSchema = z.object({
  page:    z.coerce.number().int().min(1).default(1),
  limit:   z.coerce.number().int().min(1).max(100).default(20),
  sortBy:  z.string().optional(),
  sortDir: z.enum(['asc', 'desc']).default('desc'),
});

export type PaginationQuery = z.infer<typeof paginationSchema>;

export interface PaginatedResponse<T> {
  data:  T[];
  meta: {
    page:       number;
    limit:      number;
    total:      number;
    totalPages: number;
    hasNext:    boolean;
    hasPrev:    boolean;
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// TENANT
// ─────────────────────────────────────────────────────────────────────────────

export const createTenantSchema = z.object({
  name: z.string().min(2).max(100),
  slug: z
    .string()
    .min(2)
    .max(63)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens only.'),
  plan: z.nativeEnum(TenantPlan).default(TenantPlan.FREE),
});

export type CreateTenantDto = z.infer<typeof createTenantSchema>;

export interface TenantDto {
  id:        string;
  slug:      string;
  name:      string;
  plan:      TenantPlan;
  createdAt: string;
  updatedAt: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// USER
// ─────────────────────────────────────────────────────────────────────────────

export const registerUserSchema = z.object({
  name:             z.string().min(2).max(100),
  email:            z.string().email(),
  password:         z.string().min(8).regex(/[A-Z]/).regex(/[0-9]/),
  organizationName: z.string().min(2).max(100),
});

export type RegisterUserDto = z.infer<typeof registerUserSchema>;

export const loginSchema = z.object({
  email:    z.string().email(),
  password: z.string().min(8),
});

export type LoginDto = z.infer<typeof loginSchema>;

export interface UserDto {
  id:            string;
  email:         string;
  name:          string | null;
  tenantId:      string;
  role:          UserRole;
  emailVerified: boolean;
  mfaEnabled:    boolean;
  createdAt:     string;
  updatedAt:     string;
}

export const updateUserSchema = z.object({
  name:       z.string().min(2).max(100).optional(),
  mfaEnabled: z.boolean().optional(),
});

export type UpdateUserDto = z.infer<typeof updateUserSchema>;

// ─────────────────────────────────────────────────────────────────────────────
// AUTH
// ─────────────────────────────────────────────────────────────────────────────

export interface AuthTokensDto {
  accessToken:  string;
  refreshToken: string;
  expiresIn:    number;
}

export interface AuthResponseDto {
  user:   UserDto;
  tokens: AuthTokensDto;
}

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});

export type RefreshTokenDto = z.infer<typeof refreshTokenSchema>;

// ─────────────────────────────────────────────────────────────────────────────
// PROJECT
// ─────────────────────────────────────────────────────────────────────────────

export const createProjectSchema = z.object({
  name:        z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  status:      z.nativeEnum(ProjectStatus).default(ProjectStatus.ACTIVE),
});

export type CreateProjectDto = z.infer<typeof createProjectSchema>;

export const updateProjectSchema = createProjectSchema.partial();
export type UpdateProjectDto = z.infer<typeof updateProjectSchema>;

export interface ProjectDto {
  id:          string;
  tenantId:    string;
  name:        string;
  description: string | null;
  status:      ProjectStatus;
  ownerId:     string;
  createdAt:   string;
  updatedAt:   string;
}

// ─────────────────────────────────────────────────────────────────────────────
// TASK
// ─────────────────────────────────────────────────────────────────────────────

export const createTaskSchema = z.object({
  title:          z.string().min(1).max(500),
  description:    z.string().max(5000).optional(),
  status:         z.nativeEnum(TaskStatus).default(TaskStatus.BACKLOG),
  priority:       z.nativeEnum(TaskPriority).default(TaskPriority.MEDIUM),
  assigneeId:     z.string().uuid().optional(),
  dueDate:        z.string().datetime().optional(),
  estimatedHours: z.number().nonnegative().optional(),
  order:          z.number().int().nonnegative().default(0),
});

export type CreateTaskDto = z.infer<typeof createTaskSchema>;

export const updateTaskSchema = createTaskSchema.partial();
export type UpdateTaskDto = z.infer<typeof updateTaskSchema>;

export interface TaskDto {
  id:             string;
  projectId:      string;
  tenantId:       string;
  title:          string;
  description:    string | null;
  status:         TaskStatus;
  priority:       TaskPriority;
  assigneeId:     string | null;
  reporterId:     string;
  dueDate:        string | null;
  estimatedHours: number | null;
  actualHours:    number | null;
  order:          number;
  createdAt:      string;
  updatedAt:      string;
}

// ─────────────────────────────────────────────────────────────────────────────
// AUDIT LOG
// ─────────────────────────────────────────────────────────────────────────────

export interface AuditLogDto {
  id:           string;
  tenantId:     string;
  userId:       string;
  action:       string;
  resourceType: string;
  resourceId:   string;
  before:       Record<string, unknown> | null;
  after:        Record<string, unknown> | null;
  ipAddress:    string | null;
  userAgent:    string | null;
  createdAt:    string;
}

// ─────────────────────────────────────────────────────────────────────────────
// NOTIFICATION
// ─────────────────────────────────────────────────────────────────────────────

export interface NotificationDto {
  id:        string;
  tenantId:  string;
  userId:    string;
  type:      NotificationType;
  title:     string;
  body:      string;
  read:      boolean;
  metadata:  Record<string, unknown>;
  createdAt: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// FILE ATTACHMENT
// ─────────────────────────────────────────────────────────────────────────────

export interface FileAttachmentDto {
  id:         string;
  tenantId:   string;
  projectId:  string;
  uploadedBy: string;
  s3Key:      string;
  s3Bucket:   string;
  fileName:   string;
  mimeType:   string;
  sizeBytes:  number;
  createdAt:  string;
}

// ─────────────────────────────────────────────────────────────────────────────
// API ERROR
// ─────────────────────────────────────────────────────────────────────────────

export interface ApiErrorDto {
  statusCode: number;
  message:    string | string[];
  error:      string;
  requestId?: string;
  timestamp:  string;
}

// ─────────────────────────────────────────────────────────────────────────────
// GENERIC API RESPONSE WRAPPER
// ─────────────────────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data:    T;
  meta?:   Record<string, unknown>;
}
