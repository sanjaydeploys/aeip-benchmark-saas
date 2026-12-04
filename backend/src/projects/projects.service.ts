import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, EntityManager } from 'typeorm';
import { Project, ProjectStatus } from './entities/project.entity';

export interface CreateProjectDto {
  name: string;
  description?: string;
  status?: ProjectStatus;
  createdBy: string;
}

export interface UpdateProjectDto {
  name?: string;
  description?: string;
  status?: ProjectStatus;
}

/**
 * ProjectsService
 *
 * Every public method opens a transaction and immediately calls
 *   SET LOCAL app.organization_id = $1
 * so that PostgreSQL RLS policies activate for the duration of that
 * transaction only (SET LOCAL is scoped to the current transaction).
 */
@Injectable()
export class ProjectsService {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  // ---------------------------------------------------------------------------
  // Internal helper — sets the RLS context for the current transaction
  // ---------------------------------------------------------------------------
  private async withRls<T>(
    organizationId: string,
    work: (manager: EntityManager) => Promise<T>,
  ): Promise<T> {
    return this.dataSource.transaction(async (manager) => {
      // Validate organizationId is a valid UUID to prevent injection
      if (
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          organizationId,
        )
      ) {
        throw new ForbiddenException('Invalid organizationId format');
      }

      // Activate RLS for this transaction
      await manager.query(
        `SET LOCAL app.organization_id = $1`,
        [organizationId],
      );

      return work(manager);
    });
  }

  // ---------------------------------------------------------------------------
  // create
  // ---------------------------------------------------------------------------
  async create(
    organizationId: string,
    dto: CreateProjectDto,
  ): Promise<Project> {
    return this.withRls(organizationId, async (manager) => {
      const repo = manager.getRepository(Project);
      const project = repo.create({
        organizationId,
        name: dto.name,
        description: dto.description ?? null,
        status: dto.status ?? ProjectStatus.ACTIVE,
        createdBy: dto.createdBy,
      });
      return repo.save(project);
    });
  }

  // ---------------------------------------------------------------------------
  // findAll
  // ---------------------------------------------------------------------------
  async findAll(organizationId: string): Promise<Project[]> {
    return this.withRls(organizationId, async (manager) => {
      return manager
        .getRepository(Project)
        .createQueryBuilder('project')
        .where('project.organization_id = :organizationId', { organizationId })
        .orderBy('project.created_at', 'DESC')
        .getMany();
    });
  }

  // ---------------------------------------------------------------------------
  // findOne
  // ---------------------------------------------------------------------------
  async findOne(id: string, organizationId: string): Promise<Project> {
    return this.withRls(organizationId, async (manager) => {
      const project = await manager
        .getRepository(Project)
        .createQueryBuilder('project')
        .where('project.id = :id', { id })
        .andWhere('project.organization_id = :organizationId', {
          organizationId,
        })
        .getOne();

      if (!project) {
        throw new NotFoundException(`Project ${id} not found`);
      }
      return project;
    });
  }

  // ---------------------------------------------------------------------------
  // update
  // ---------------------------------------------------------------------------
  async update(
    id: string,
    organizationId: string,
    dto: UpdateProjectDto,
  ): Promise<Project> {
    return this.withRls(organizationId, async (manager) => {
      const repo = manager.getRepository(Project);

      const project = await repo
        .createQueryBuilder('project')
        .where('project.id = :id', { id })
        .andWhere('project.organization_id = :organizationId', {
          organizationId,
        })
        .getOne();

      if (!project) {
        throw new NotFoundException(`Project ${id} not found`);
      }

      if (dto.name !== undefined) project.name = dto.name;
      if (dto.description !== undefined) project.description = dto.description;
      if (dto.status !== undefined) project.status = dto.status;

      return repo.save(project);
    });
  }

  // ---------------------------------------------------------------------------
  // remove
  // ---------------------------------------------------------------------------
  async remove(id: string, organizationId: string): Promise<void> {
    return this.withRls(organizationId, async (manager) => {
      const repo = manager.getRepository(Project);

      const project = await repo
        .createQueryBuilder('project')
        .where('project.id = :id', { id })
        .andWhere('project.organization_id = :organizationId', {
          organizationId,
        })
        .getOne();

      if (!project) {
        throw new NotFoundException(`Project ${id} not found`);
      }

      await repo.remove(project);
    });
  }
}
