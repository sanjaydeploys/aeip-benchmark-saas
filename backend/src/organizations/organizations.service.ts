import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization } from './entities/organization.entity';
import {
  Membership,
  MembershipRole,
} from '../memberships/entities/membership.entity';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';

@Injectable()
export class OrganizationsService {
  constructor(
    @InjectRepository(Organization)
    private readonly orgRepo: Repository<Organization>,

    @InjectRepository(Membership)
    private readonly membershipRepo: Repository<Membership>,
  ) {}

  // ─── Helpers ────────────────────────────────────────────────────────────────

  /** Convert a display name to a URL-safe slug (lowercase, hyphenated). */
  private slugify(name: string): string {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')   // strip non-word chars except hyphens
      .replace(/[\s_]+/g, '-')    // spaces / underscores → hyphen
      .replace(/-+/g, '-');       // collapse consecutive hyphens
  }

  // ─── CRUD ────────────────────────────────────────────────────────────────────

  /**
   * Create a new organization and seed an OWNER membership for the creator.
   */
  async create(userId: string, dto: CreateOrganizationDto): Promise<Organization> {
    const slug = this.slugify(dto.name);

    const org = this.orgRepo.create({
      name: dto.name,
      slug,
      ...(dto.plan ? { plan: dto.plan as any } : {}),
    });

    const savedOrg = await this.orgRepo.save(org);

    const membership = this.membershipRepo.create({
      organizationId: savedOrg.id,
      userId,
      role: MembershipRole.OWNER,
    });
    await this.membershipRepo.save(membership);

    return savedOrg;
  }

  /**
   * Return all organizations the given user belongs to.
   */
  async findAllForUser(userId: string): Promise<Organization[]> {
    return this.orgRepo
      .createQueryBuilder('org')
      .innerJoin(
        'org.memberships',
        'membership',
        'membership.userId = :userId',
        { userId },
      )
      .where('org.deletedAt IS NULL')
      .orderBy('org.createdAt', 'DESC')
      .getMany();
  }

  /**
   * Retrieve a single organization, enforcing that the caller belongs to it
   * (row-level security via organizationId claim).
   */
  async findOne(id: string, organizationId: string): Promise<Organization> {
    if (id !== organizationId) {
      throw new ForbiddenException(
        'You do not have access to this organization.',
      );
    }

    const org = await this.orgRepo.findOne({
      where: { id },
      relations: ['memberships'],
    });

    if (!org) {
      throw new NotFoundException(`Organization with id "${id}" not found.`);
    }

    return org;
  }

  /**
   * Partial update — verifies organizationId for RLS before applying changes.
   */
  async update(
    id: string,
    organizationId: string,
    dto: UpdateOrganizationDto,
  ): Promise<Organization> {
    const org = await this.findOne(id, organizationId);

    if (dto.name) {
      org.name = dto.name;
      org.slug = this.slugify(dto.name);
    }

    if (dto.plan) {
      org.plan = dto.plan as any;
    }

    return this.orgRepo.save(org);
  }

  /**
   * Soft-delete — only the OWNER of the organization may delete it.
   */
  async remove(id: string, organizationId: string, userId: string): Promise<void> {
    // RLS check
    await this.findOne(id, organizationId);

    const membership = await this.membershipRepo.findOne({
      where: { organizationId: id, userId },
    });

    if (!membership || membership.role !== MembershipRole.OWNER) {
      throw new ForbiddenException(
        'Only the organization OWNER can delete it.',
      );
    }

    await this.orgRepo.softDelete(id);
  }
}
