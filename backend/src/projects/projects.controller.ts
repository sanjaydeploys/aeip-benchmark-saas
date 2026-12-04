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
  ForbiddenException,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

/**
 * Exposes CRUD operations for Projects scoped to an Organization.
 *
 * Route prefix: /organizations/:orgId/projects
 *
 * Security: Every handler verifies that the :orgId route parameter matches
 * the organizationId claim embedded in the authenticated JWT, preventing
 * cross-tenant data access.
 */
@UseGuards(JwtAuthGuard)
@Controller('organizations/:orgId/projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  // ─── Helper ─────────────────────────────────────────────────────────────────

  /**
   * Extracts the organizationId claim from the validated JWT payload and
   * asserts it matches the :orgId route parameter.
   *
   * @throws ForbiddenException when the claim and param diverge.
   */
  private assertOrgAccess(req: Request, orgId: string): void {
    const jwtOrgId: string | undefined = (req as any).user?.organizationId;
    if (!jwtOrgId || jwtOrgId !== orgId) {
      throw new ForbiddenException(
        'You do not have access to this organization.',
      );
    }
  }

  // ─── Endpoints ──────────────────────────────────────────────────────────────

  /**
   * POST /organizations/:orgId/projects
   * Create a new project inside the organization.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Body() createProjectDto: CreateProjectDto,
    @Req() req: Request,
  ) {
    this.assertOrgAccess(req, orgId);
    return this.projectsService.create(orgId, createProjectDto);
  }

  /**
   * GET /organizations/:orgId/projects
   * List all projects that belong to the organization.
   */
  @Get()
  async findAll(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Req() req: Request,
  ) {
    this.assertOrgAccess(req, orgId);
    return this.projectsService.findAll(orgId);
  }

  /**
   * GET /organizations/:orgId/projects/:id
   * Retrieve a single project by its UUID.
   */
  @Get(':id')
  async findOne(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: Request,
  ) {
    this.assertOrgAccess(req, orgId);
    return this.projectsService.findOne(orgId, id);
  }

  /**
   * PATCH /organizations/:orgId/projects/:id
   * Partially update a project's attributes.
   */
  @Patch(':id')
  async update(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateProjectDto: UpdateProjectDto,
    @Req() req: Request,
  ) {
    this.assertOrgAccess(req, orgId);
    return this.projectsService.update(orgId, id, updateProjectDto);
  }

  /**
   * DELETE /organizations/:orgId/projects/:id
   * Soft- or hard-delete a project (delegated to service layer).
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: Request,
  ) {
    this.assertOrgAccess(req, orgId);
    await this.projectsService.remove(orgId, id);
  }
}
