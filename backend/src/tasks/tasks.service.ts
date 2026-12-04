import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, EntityManager } from 'typeorm';
import { Task, TaskStatus, TaskPriority } from './entities/task.entity';

export interface CreateTaskDto {
  projectId: string;
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: string;
  createdBy: string;
  position?: number;
}

export interface UpdateTaskDto {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: string | null;
  position?: number;
}

/**
 * TasksService
 *
 * RLS enforcement: every method calls
 *   SET LOCAL app.organization_id = $1
 * inside a transaction before touching any task rows.
 *
 * Audit trail: on status change an audit_event row is inserted within the
 * same transaction so it is covered by the same RLS context.
 *
 * SSE notification: a lightweight in-process EventEmitter broadcast is
 * triggered after the transaction commits so callers (e.g. a Gateway or
 * Controller) can push a Server-Sent Event to subscribed clients.
 */
@Injectable()
export class TasksService {
  /**
   * Simple in-process SSE event bus.
   * Replace with an EventEmitter2 / Redis pub-sub for multi-instance deploys.
   */
  private readonly statusChangeListeners: Array<
    (payload: TaskStatusChangeEvent) => void
  > = [];

  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  // ---------------------------------------------------------------------------
  // SSE subscription API
  // ---------------------------------------------------------------------------
  onStatusChange(
    listener: (payload: TaskStatusChangeEvent) => void,
  ): () => void {
    this.statusChangeListeners.push(listener);
    return () => {
      const idx = this.statusChangeListeners.indexOf(listener);
      if (idx !== -1) this.statusChangeListeners.splice(idx, 1);
    };
  }

  private emitStatusChange(payload: TaskStatusChangeEvent): void {
    for (const listener of this.statusChangeListeners) {
      try {
        listener(payload);
      } catch {
        // non-blocking — listener errors must not affect the calling flow
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Internal helper — sets the RLS context for the current transaction
  // ---------------------------------------------------------------------------
  private async withRls<T>(
    organizationId: string,
    work: (manager: EntityManager) => Promise<T>,
  ): Promise<T> {
    return this.dataSource.transaction(async (manager) => {
      if (
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          organizationId,
        )
      ) {
        throw new ForbiddenException('Invalid organizationId format');
      }

      await manager.query(`SET LOCAL app.organization_id = $1`, [
        organizationId,
      ]);

      return work(manager);
    });
  }

  // ---------------------------------------------------------------------------
  // Audit helper — inserts a row into audit_events (covered by RLS)
  // ---------------------------------------------------------------------------
  private async insertAuditEvent(
    manager: EntityManager,
    params: {
      organizationId: string;
      entityType: string;
      entityId: string;
      actorId: string;
      eventType: string;
      payload: Record<string, unknown>;
    },
  ): Promise<void> {
    await manager.query(
      `INSERT INTO audit_events
         (id, organization_id, entity_type, entity_id, actor_id, event_type, payload, created_at)
       VALUES
         (uuid_generate_v4(), $1, $2, $3, $4, $5, $6, now())`,
      [
        params.organizationId,
        params.entityType,
        params.entityId,
        params.actorId,
        params.eventType,
        JSON.stringify(params.payload),
      ],
    );
  }

  // ---------------------------------------------------------------------------
  // create
  // ---------------------------------------------------------------------------
  async create(
    organizationId: string,
    dto: CreateTaskDto,
  ): Promise<Task> {
    return this.withRls(organizationId, async (manager) => {
      const repo = manager.getRepository(Task);
      const task = repo.create({
        projectId: dto.projectId,
        organizationId,
        title: dto.title,
        description: dto.description ?? null,
        status: dto.status ?? TaskStatus.TODO,
        priority: dto.priority ?? TaskPriority.MEDIUM,
        assigneeId: dto.assigneeId ?? null,
        createdBy: dto.createdBy,
        position: dto.position ?? 0,
      });
      return repo.save(task);
    });
  }

  // ---------------------------------------------------------------------------
  // findAll
  // ---------------------------------------------------------------------------
  async findAll(
    projectId: string,
    organizationId: string,
  ): Promise<Task[]> {
    return this.withRls(organizationId, async (manager) => {
      return manager
        .getRepository(Task)
        .createQueryBuilder('task')
        .where('task.project_id = :projectId', { projectId })
        .andWhere('task.organization_id = :organizationId', { organizationId })
        .orderBy('task.position', 'ASC')
        .addOrderBy('task.created_at', 'ASC')
        .getMany();
    });
  }

  // ---------------------------------------------------------------------------
  // findOne
  // ---------------------------------------------------------------------------
  async findOne(id: string, organizationId: string): Promise<Task> {
    return this.withRls(organizationId, async (manager) => {
      const task = await manager
        .getRepository(Task)
        .createQueryBuilder('task')
        .where('task.id = :id', { id })
        .andWhere('task.organization_id = :organizationId', { organizationId })
        .getOne();

      if (!task) {
        throw new NotFoundException(`Task ${id} not found`);
      }
      return task;
    });
  }

  // ---------------------------------------------------------------------------
  // update  (emits SSE event + writes audit_event on status change)
  // ---------------------------------------------------------------------------
  async update(
    id: string,
    organizationId: string,
    dto: UpdateTaskDto,
    actorId: string,
  ): Promise<Task> {
    let statusChangeEvent: TaskStatusChangeEvent | null = null;

    const updated = await this.withRls(organizationId, async (manager) => {
      const repo = manager.getRepository(Task);

      const task = await repo
        .createQueryBuilder('task')
        .where('task.id = :id', { id })
        .andWhere('task.organization_id = :organizationId', { organizationId })
        .getOne();

      if (!task) {
        throw new NotFoundException(`Task ${id} not found`);
      }

      const previousStatus = task.status;

      if (dto.title !== undefined) task.title = dto.title;
      if (dto.description !== undefined) task.description = dto.description;
      if (dto.status !== undefined) task.status = dto.status;
      if (dto.priority !== undefined) task.priority = dto.priority;
      if (dto.assigneeId !== undefined) task.assigneeId = dto.assigneeId;
      if (dto.position !== undefined) task.position = dto.position;

      const saved = await repo.save(task);

      // --- Audit trail on status change (same transaction / RLS context) ---
      if (dto.status !== undefined && dto.status !== previousStatus) {
        await this.insertAuditEvent(manager, {
          organizationId,
          entityType: 'task',
          entityId: saved.id,
          actorId,
          eventType: 'task.status_changed',
          payload: {
            previousStatus,
            newStatus: dto.status,
            taskTitle: saved.title,
          },
        });

        // Capture for post-commit SSE emission
        statusChangeEvent = {
          taskId: saved.id,
          projectId: saved.projectId,
          organizationId,
          previousStatus,
          newStatus: dto.status,
          actorId,
          changedAt: new Date(),
        };
      }

      return saved;
    });

    // Emit SSE event AFTER the transaction commits (non-blocking)
    if (statusChangeEvent !== null) {
      this.emitStatusChange(statusChangeEvent);
    }

    return updated;
  }

  // ---------------------------------------------------------------------------
  // remove
  // ---------------------------------------------------------------------------
  async remove(
    id: string,
    organizationId: string,
    actorId: string,
  ): Promise<void> {
    return this.withRls(organizationId, async (manager) => {
      const repo = manager.getRepository(Task);

      const task = await repo
        .createQueryBuilder('task')
        .where('task.id = :id', { id })
        .andWhere('task.organization_id = :organizationId', { organizationId })
        .getOne();

      if (!task) {
        throw new NotFoundException(`Task ${id} not found`);
      }

      await this.insertAuditEvent(manager, {
        organizationId,
        entityType: 'task',
        entityId: task.id,
        actorId,
        eventType: 'task.deleted',
        payload: { taskTitle: task.title, status: task.status },
      });

      await repo.remove(task);
    });
  }
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
export interface TaskStatusChangeEvent {
  taskId: string;
  projectId: string;
  organizationId: string;
  previousStatus: TaskStatus;
  newStatus: TaskStatus;
  actorId: string;
  changedAt: Date;
}
