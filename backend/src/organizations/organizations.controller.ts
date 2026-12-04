import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { Request } from 'express';
import { OrganizationsService } from './organizations.service';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

/** Shape of the authenticated user payload attached to req.user by JwtStrategy. */
interface JwtPayload {
  sub: string;           // userId
  organizationId: string;
  [key: string]: unknown;
}

@Controller('organizations')
@UseGuards(JwtAuthGuard)
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  /**
   * POST /organizations
   * Create a new organization; the caller automatically becomes its OWNER.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Req() req: Request & { user: JwtPayload },
    @Body() dto: CreateOrganizationDto,
  ) {
    const { sub: userId } = req.user;
    return this.organizationsService.create(userId, dto);
  }

  /**
   * GET /organizations
   * List all organizations the authenticated user is a member of.
   */
  @Get()
  findAll(@Req() req: Request & { user: JwtPayload }) {
    const { sub: userId } = req.user;
    return this.organizationsService.findAllForUser(userId);
  }

  /**
   * GET /organizations/:id
   * Retrieve one organization; enforces organizationId RLS from JWT claim.
   */
  @Get(':id')
  findOne(
    @Param('id') id: string,
    @Req() req: Request & { user: JwtPayload },
  ) {
    const { organizationId } = req.user;
    return this.organizationsService.findOne(id, organizationId);
  }

  /**
   * PATCH /organizations/:id
   * Partial update; name change regenerates slug automatically.
   */
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Req() req: Request & { user: JwtPayload },
    @Body() dto: UpdateOrganizationDto,
  ) {
    const { organizationId } = req.user;
    return this.organizationsService.update(id, organizationId, dto);
  }

  /**
   * DELETE /organizations/:id
   * Soft-delete; restricted to OWNER role.
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param('id') id: string,
    @Req() req: Request & { user: JwtPayload },
  ) {
    const { sub: userId, organizationId } = req.user;
    return this.organizationsService.remove(id, organizationId, userId);
  }
}
