import { Test, TestingModule } from '@nestjs/testing';
import { FilesService } from './files.service';
import { CreateFileDto } from './dto/create-file.dto';
import { GetPresignedUrlDto } from './dto/get-presigned-url.dto';

describe('FilesService', () => {
  let service: FilesService;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FilesService],
    }).compile();
    service = module.get<FilesService>(FilesService);
  });

  it('should create a file and return id', async () => {
    const dto: CreateFileDto = { name: 'test.txt', mimeType: 'text/plain', size: 123 };
    const result = await service.createFile(dto);
    expect(result).toMatch(/^file_/);
  });

  it('should return a presigned url', async () => {
    const dto: GetPresignedUrlDto = { key: 'test.txt', operation: 'get' };
    const url = await service.getPresignedUrl(dto);
    expect(url).toContain('example.com');
  });
});
