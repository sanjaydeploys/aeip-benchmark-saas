import { Test, TestingModule } from '@nestjs/testing';
import { TenantsService } from './tenants.service';
import { CreateTenantDto } from './dto/create-tenant.dto';

describe('TenantsService', () => {
  let service: TenantsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TenantsService],
    }).compile();
    service = module.get<TenantsService>(TenantsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create a tenant', async () => {
    const dto: CreateTenantDto = { name: 'Acme Corp' } as any;
    const result = await service.create(dto);
    expect(result).toMatchObject({ name: dto.name });
  });
});
