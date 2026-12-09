import { Injectable } from '@nestjs/common';
import { CreateTenantDto } from './dto/create-tenant.dto';

export interface Tenant { id: string; name: string; }

@Injectable()
export class TenantsService {
  private tenants: Tenant[] = [];
  create(dto: CreateTenantDto): Tenant {
    const tenant: Tenant = { id: Date.now().toString(), ...dto };
    this.tenants.push(tenant);
    return tenant;
  }
  findAll(): Tenant[] { return this.tenants; }
}
