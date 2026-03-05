import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';

import { TaskService } from '../task.service';
import { Task, TaskStatus, ALL_STATUSES, STATUS_LABELS } from '../../../core/models/task.model';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatIconModule,
  ],
  templateUrl: './task-form.component.html',
  styles: [`
    mat-dialog-content {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding-top: 8px !important;
    }

    .full-width {
      width: 100%;
    }

    .saving-spinner {
      display: inline-block;
      margin-right: 4px;
      vertical-align: middle;
    }
  `],
})
export class TaskFormComponent {
  private readonly taskService = inject(TaskService);
  private readonly dialogRef = inject(MatDialogRef<TaskFormComponent>);

  // null = create mode, Task = edit mode
  readonly taskData = inject(MAT_DIALOG_DATA) as Task | null;
  readonly isEditMode = !!this.taskData;

  readonly allStatuses = ALL_STATUSES;
  readonly statusLabels = STATUS_LABELS;

  readonly form = new FormGroup({
    title: new FormControl(this.taskData?.title ?? '', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(255)],
    }),
    description: new FormControl(this.taskData?.description ?? '', { nonNullable: true }),
    status: new FormControl<TaskStatus>(this.taskData?.status ?? 'TO_DO', { nonNullable: true }),
  });

  saving = signal(false);

  save(): void {
    if (this.form.invalid) return;

    const { title, description, status } = this.form.getRawValue();
    this.saving.set(true);

    const request$ = this.isEditMode
      ? this.taskService.update(this.taskData!.id, { title, description, status })
      : this.taskService.create({ title, description });

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.dialogRef.close(true);
      },
      error: () => this.saving.set(false),
    });
  }

  cancel(): void {
    this.dialogRef.close(false);
  }
}
