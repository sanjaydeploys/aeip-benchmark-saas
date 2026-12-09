import { Injectable } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

export interface Task {
  id: string;
  title: string;
  description?: string;
}

@Injectable()
export class TasksService {
  private tasks: Task[] = [];

  create(dto: CreateTaskDto): Task {
    const task: Task = { id: Date.now().toString(), ...dto };
    this.tasks.push(task);
    return task;
  }

  findAll(): Task[] {
    return this.tasks;
  }

  findOne(id: string): Task {
    return this.tasks.find(t => t.id === id);
  }

  update(id: string, dto: UpdateTaskDto): Task {
    const task = this.findOne(id);
    if (task) {
      Object.assign(task, dto);
    }
    return task;
  }

  remove(id: string): void {
    this.tasks = this.tasks.filter(t => t.id !== id);
  }
}
