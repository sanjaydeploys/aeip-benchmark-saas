import { Injectable } from '@nestjs/common';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

export type Project = {
  id: string;
  name: string;
  description?: string;
};

@Injectable()
export class ProjectsService {
  private readonly projects = new Map<string, Project>();

  create(dto: CreateProjectDto): Project {
    const id = Date.now().toString();
    const project: Project = { id, ...dto };
    this.projects.set(id, project);
    return project;
  }

  findAll(): Project[] {
    return Array.from(this.projects.values());
  }

  findOne(id: string): Project | undefined {
    return this.projects.get(id);
  }

  update(id: string, dto: UpdateProjectDto): Project | undefined {
    const existing = this.projects.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...dto };
    this.projects.set(id, updated);
    return updated;
  }

  remove(id: string): boolean {
    return this.projects.delete(id);
  }
}
