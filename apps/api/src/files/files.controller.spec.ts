import { Test, TestingModule } from '@nestjs/testing';
import { FilesController } from './files.controller';
import { FilesService } from './files.service';

describe('FilesController', () => {
  let controller: FilesController;
  const mockService = {
    createFile: jest.fn().mockResolvedValue('file_123'),
    getPresignedUrl: jest.fn().mockResolvedValue('https://example.com/key?sig=abc'),
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FilesController],
      providers: [{ provide: FilesService, useValue: mockService }],
    }).compile();
    controller = module.get<FilesController>(FilesController);
  });

  it('should create file and return id', async () => {
    const result = await controller.create({ name: 'a.txt', mimeType: 'text/plain', size: 10 });
    expect(result).toEqual({ id: 'file_123' });
    expect(mockService.createFile).toHaveBeenCalled();
  });

  it('should return presigned url', async () => {
    const result = await controller.presigned({ key: 'a.txt', operation: 'get' });
    expect(result).toEqual({ url: 'https://example.com/key?sig=abc' });
    expect(mockService.getPresignedUrl).toHaveBeenCalled();
  });
});
