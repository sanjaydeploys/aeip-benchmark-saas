import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project } from '../../projects/entities/project.entity';

/**
 * Service providing full-text search across projects using PostgreSQL tsvector and GIN index.
 * Returns limited results ordered by relevance score.
 */
@Injectable()
export class SearchService {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepo: Repository<Project>,
  ) {}

  async searchProjects(query: string, limit = 20): Promise<Project[]> {
    if (!query) {
      return [];
    }
    const sanitized = query.replace(/['";--]/g, ''); // basic sanitisation
    const qb = this.projectRepo.createQueryBuilder('project');
    qb.where("to_tsvector('english', project.title || ' ' || project.description) @@ plainto_tsquery(:q)", { q: sanitized })
      .orderBy("ts_rank(to_tsvector('english', project.title || ' ' || project.description), plainto_tsquery(:q))", 'DESC')
      .limit(limit);
    return qb.getMany();
  }
}
