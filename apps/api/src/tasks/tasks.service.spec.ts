import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TasksService } from './tasks.service';
import { PrismaService } from '../database/prisma.service';

vi.mock('../database/prisma.service');

describe('TasksService', () => {
  let service: TasksService;
  let prisma: PrismaService;

  beforeEach(() => {
    prisma = new PrismaService() as any;
    service = new TasksService(prisma);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('creates a task', async () => {
    const data = { title: 'Test', description: 'Desc', projectId: 'proj1' } as any;
    prisma.task.create = vi.fn().mockResolvedValue({ id: '1', ...data });
    const result = await service.createTask(data);
    expect(result.id).toBe('1');
    expect(prisma.task.create).toHaveBeenCalled();
  });
});
