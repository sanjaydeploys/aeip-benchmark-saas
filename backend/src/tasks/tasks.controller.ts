import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  Req,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  MessageEvent,
  Sse,
} from '@nestjs/common';
import { Request } from 'express';
import { Observable, Subject } from 'rxjs';
import { map } from 'rxjs/operators';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

/**
 * Exposes CRUD operations and a Server-Sent Events (SSE) stream for Tasks
 * scoped to a Project.
 *
 * Route prefix: /projects/:projectId/tasks
 *
 * SSE endpoint: GET /projects/:projectId/tasks/events
 *   Streams MessageEvent objects whenever a task in the project is created,
 *   updated or deleted. Clients should connect with EventSource.
 *
 * Security: All endpoints are guarded by JwtAuthGuard. The service layer is
 * responsible for verifying that the authenticated user has access to the
 * requested project.
 */
@UseGuards(JwtAuthGuard)
@Controller('projects/:projectId/tasks')
export class TasksController {
  /**
   * Per-project SSE subjects. In production this would be replaced by a
   * shared event bus (e.g. Redis pub/sub) so all instances receive updates.
   * Key: projectId → Subject that emits task-update payloads.
   */
  private readonly sseSubjects = new Map<string, Subject<unknown>>();

  constructor(private readonly tasksService: TasksService) {}

  // ─── Helpers ────────────────────────────────────────────────────────────────

  /**
   * Returns (or lazily creates) the SSE Subject for a given projectId.
   */
  private getSubject(projectId: string): Subject<unknown> {
    if (!this.sseSubjects.has(projectId)) {
      this.sseSubjects.set(projectId, new Subject<unknown>());
    }
    return this.sseSubjects.get(projectId)!;
  }

  /**
   * Broadcasts a task-update event to all SSE subscribers of the project.
   */
  private emit(projectId: string, payload: unknown): void {
    this.getSubject(projectId).next(payload);
  }

  // ─── SSE ────────────────────────────────────────────────────────────────────

  /**
   * GET /projects/:projectId/tasks/events
   *
   * Server-Sent Events stream. Clients receive a MessageEvent for every task
   * mutation (create / update / delete) that occurs on the project.
   *
   * NOTE: This route is intentionally declared BEFORE the `:id` routes so that
   * NestJS does not attempt to parse "events" as a UUID.
   */
  @Sse('events')
  streamTaskEvents(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Req() _req: Request,
  ): Observable<MessageEvent> {
    return this.getSubject(projectId).pipe(
      map(
        (data): MessageEvent => ({
          data: JSON.stringify(data),
          type: 'task-update',
          id: Date.now().toString(),
          retry: 5000,
        }),
      ),
    );
  }

  // ─── CRUD ───────────────────────────────────────────────────────────────────

  /**
   * POST /projects/:projectId/tasks
   * Create a new task inside the project.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Body() createTaskDto: CreateTaskDto,
    @Req() req: Request,
  ) {
    const task = await this.tasksService.create(projectId, createTaskDto, req);
    this.emit(projectId, { event: 'created', task });
    return task;
  }

  /**
   * GET /projects/:projectId/tasks
   * List all tasks belonging to the project.
   */
  @Get()
  async findAll(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Req() req: Request,
  ) {
    return this.tasksService.findAll(projectId, req);
  }

  /**
   * GET /projects/:projectId/tasks/:id
   * Retrieve a single task by its UUID.
   */
  @Get(':id')
  async findOne(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: Request,
  ) {
    return this.tasksService.findOne(projectId, id, req);
  }

  /**
   * PATCH /projects/:projectId/tasks/:id
   * Partially update a task's attributes.
   */
  @Patch(':id')
  async update(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTaskDto: UpdateTaskDto,
    @Req() req: Request,
  ) {
    const task = await this.tasksService.update(
      projectId,
      id,
      updateTaskDto,
      req,
    );
    this.emit(projectId, { event: 'updated', task });
    return task;
  }

  /**
   * DELETE /projects/:projectId/tasks/:id
   * Remove a task from the project.
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: Request,
  ) {
    await this.tasksService.remove(projectId, id, req);
    this.emit(projectId, { event: 'deleted', taskId: id });
  }
}
