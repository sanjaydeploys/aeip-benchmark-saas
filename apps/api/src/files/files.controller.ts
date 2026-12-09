import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { FilesService } from './files.service';
import { CreateFileDto } from './dto/create-file.dto';
import { GetPresignedUrlDto } from './dto/get-presigned-url.dto';

@Controller('files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Post()
  async create(@Body() createFileDto: CreateFileDto): Promise<{ id: string }> {
    const id = await this.filesService.createFile(createFileDto);
    return { id };
  }

  @Get('presigned')
  async presigned(@Query() query: GetPresignedUrlDto): Promise<{ url: string }> {
    const url = await this.filesService.getPresignedUrl(query);
    return { url };
  }
}
