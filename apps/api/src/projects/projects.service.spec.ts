import { Test, TestingModule } from '@nestjs/testing';
import { ProjectsService } from '../../src/projects/projects.service';
import { PrismaService } from '../../src/database/prisma.service';

describe('ProjectsService', () => {
  let service: ProjectsService;
  const mockPrisma = { project: { create: jest.fn().mockResolvedValue({ id: 'proj1' }) } } as any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProjectsService, { provide: PrismaService, useValue: mockPrisma }],
    }).compile();
    service = module.get<ProjectsService>(ProjectsService);
  });

  it('should create project', async () => {
    const result = await service.createProject({ name: 'Test' } as any);
    expect(result.id).toBe('proj1');
    expect(mockPrisma.project.create).toHaveBeenCalled();
  });
});
