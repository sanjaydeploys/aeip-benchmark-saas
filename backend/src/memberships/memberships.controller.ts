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
  ForbiddenException,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { MembershipsService } from './memberships.service';
import { InviteMemberDto } from './dto/invite-member.dto';
import { UpdateMemberRoleDto } from './dto/update-member-role.dto';

/**
 * Permitted roles for administrative mutations (update role, remove member).
 * Extend this list when additional elevated roles are introduced.
 */
const ADMIN_ROLES = ['ADMIN', 'OWNER'] as const;
type AdminRole = (typeof ADMIN_ROLES)[number];

/**
 * Exposes membership management endpoints scoped to an Organization.
 *
 * Route prefix: /organizations/:orgId/members
 *
 * Role enforcement:
 *   - PATCH  /:userId  — requires ADMIN or OWNER role in the organization.
 *   - DELETE /:userId  — requires ADMIN or OWNER role in the organization.
 *   - POST   /         — any authenticated member of the org may invite.
 *   - GET    /         — any authenticated member of the org may list.
 *
 * Security: All endpoints are guarded by JwtAuthGuard. The organizationId JWT
 * claim is verified against the :orgId route parameter on every request.
 */
@UseGuards(JwtAuthGuard)
@Controller('organizations/:orgId/members')
export class MembershipsController {
  constructor(private readonly membershipsService: MembershipsService) {}

  // ─── Helpers ────────────────────────────────────────────────────────────────

  /**
   * Asserts the JWT organizationId claim matches :orgId.
   */
  private assertOrgAccess(req: Request, orgId: string): void {
    const jwtOrgId: string | undefined = (req as any).user?.organizationId;
    if (!jwtOrgId || jwtOrgId !== orgId) {
      throw new ForbiddenException(
        'You do not have access to this organization.',
      );
    }
  }

  /**
   * Asserts the authenticated user holds an ADMIN-level role within the org.
   * The role is sourced from the JWT payload to avoid an extra DB round-trip on
   * the hot path; the service layer may re-validate from the database if
   * stronger guarantees are needed.
   */
  private assertAdminRole(req: Request): void {
    const role: string | undefined = (req as any).user?.role;
    if (!role || !(ADMIN_ROLES as readonly string[]).includes(role)) {
      throw new ForbiddenException(
        'Only ADMIN or OWNER members may perform this action.',
      );
    }
  }

  // ─── Endpoints ──────────────────────────────────────────────────────────────

  /**
   * POST /organizations/:orgId/members
   * Invite a new user to the organization (creates a pending membership).
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async invite(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Body() inviteMemberDto: InviteMemberDto,
    @Req() req: Request,
  ) {
    this.assertOrgAccess(req, orgId);
    return this.membershipsService.invite(orgId, inviteMemberDto, req);
  }

  /**
   * GET /organizations/:orgId/members
   * List all members (and their roles) of the organization.
   */
  @Get()
  async findAll(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Req() req: Request,
  ) {
    this.assertOrgAccess(req, orgId);
    return this.membershipsService.findAll(orgId);
  }

  /**
   * PATCH /organizations/:orgId/members/:userId
   * Update the role of an existing member. Restricted to ADMIN+ callers.
   */
  @Patch(':userId')
  async updateRole(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
    @Body() updateMemberRoleDto: UpdateMemberRoleDto,
    @Req() req: Request,
  ) {
    this.assertOrgAccess(req, orgId);
    this.assertAdminRole(req);
    return this.membershipsService.updateRole(
      orgId,
      userId,
      updateMemberRoleDto,
      req,
    );
  }

  /**
   * DELETE /organizations/:orgId/members/:userId
   * Remove a member from the organization. Restricted to ADMIN+ callers.
   */
  @Delete(':userId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('orgId', ParseUUIDPipe) orgId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
    @Req() req: Request,
  ) {
    this.assertOrgAccess(req, orgId);
    this.assertAdminRole(req);
    await this.membershipsService.remove(orgId, userId, req);
  }
}
