import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';

import { HeaderComponent } from '../../../shared/components/header/header.component';
import { Task, TaskStatus, ALL_STATUSES, STATUS_LABELS } from '../../../core/models/task.model';
import { TaskService } from '../task.service';
import { TaskFormComponent } from '../task-form/task-form.component';

type FilterKey = 'ALL' | TaskStatus;

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [
    HeaderComponent,
    MatButtonToggleModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
  ],
  templateUrl: './task-list.component.html',
  styleUrl: './task-list.component.scss',
})
export class TaskListComponent implements OnInit {
  private readonly taskService = inject(TaskService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly allStatuses = ALL_STATUSES;

  tasks = signal<Task[]>([]);
  loading = signal(false);
  activeFilter = signal<FilterKey>('ALL');

  filteredTasks = computed(() => {
    const filter = this.activeFilter();
    return filter === 'ALL' ? this.tasks() : this.tasks().filter(t => t.status === filter);
  });

  counts = computed(() => ({
    ALL: this.tasks().length,
    TO_DO: this.tasks().filter(t => t.status === 'TO_DO').length,
    IN_PROGRESS: this.tasks().filter(t => t.status === 'IN_PROGRESS').length,
    DONE: this.tasks().filter(t => t.status === 'DONE').length,
  }));

  ngOnInit(): void {
    this.loadTasks();
  }

  statusLabel(status: TaskStatus): string {
    return STATUS_LABELS[status];
  }

  statusClass(status: TaskStatus): string {
    return `status-badge status-${status.toLowerCase().replace('_', '-')}`;
  }

  statusIcon(status: TaskStatus): string {
    const icons: Record<TaskStatus, string> = {
      TO_DO: 'radio_button_unchecked',
      IN_PROGRESS: 'pending',
      DONE: 'check_circle',
    };
    return icons[status];
  }

  openCreateDialog(): void {
    this.dialog
      .open(TaskFormComponent, { width: '480px', data: null, autoFocus: 'first-tabbable' })
      .afterClosed()
      .subscribe(saved => { if (saved) this.loadTasks(); });
  }

  openEditDialog(task: Task): void {
    this.dialog
      .open(TaskFormComponent, { width: '480px', data: task, autoFocus: 'first-tabbable' })
      .afterClosed()
      .subscribe(saved => { if (saved) this.loadTasks(); });
  }

  changeStatus(task: Task, status: TaskStatus): void {
    this.taskService.updateStatus(task.id, status).subscribe({
      next: updated =>
        this.tasks.update(list => list.map(t => (t.id === updated.id ? updated : t))),
      error: () => this.notify('Failed to update status'),
    });
  }

  deleteTask(task: Task): void {
    if (!confirm(`Delete "${task.title}"?`)) return;

    this.taskService.delete(task.id).subscribe({
      next: () => {
        this.tasks.update(list => list.filter(t => t.id !== task.id));
        this.notify('Task deleted');
      },
      error: () => this.notify('Failed to delete task'),
    });
  }

  private loadTasks(): void {
    this.loading.set(true);
    this.taskService.getAll().subscribe({
      next: tasks => {
        this.tasks.set(tasks);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.notify('Failed to load tasks');
      },
    });
  }

  private notify(message: string): void {
    this.snackBar.open(message, 'Close', { duration: 3000 });
  }
}
