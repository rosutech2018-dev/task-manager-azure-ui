import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';

import { HeaderComponent } from '../../../shared/components/header/header.component';
import { UserService } from '../user.service';
import { UserFormComponent } from '../user-form/user-form.component';
import { User } from '../../../core/models/user.model';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink,
    HeaderComponent,
    MatButtonModule,
    MatCardModule,
    MatChipsModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTableModule,
    MatTooltipModule,
  ],
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.scss',
})
export class UserListComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly authService = inject(AuthService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly displayedColumns = ['username', 'role', 'createdAt', 'actions'];

  users = signal<User[]>([]);
  loading = signal(false);

  readonly currentUserId = this.authService.currentUser()?.id;

  ngOnInit(): void {
    this.loadUsers();
  }

  openCreateDialog(): void {
    this.dialog
      .open(UserFormComponent, { width: '420px', autoFocus: 'first-tabbable' })
      .afterClosed()
      .subscribe(created => { if (created) this.loadUsers(); });
  }

  deleteUser(user: User): void {
    if (!confirm(`Delete user "${user.username}"? Their tasks will also be deleted.`)) return;

    this.userService.delete(user.id).subscribe({
      next: () => {
        this.users.update(list => list.filter(u => u.id !== user.id));
        this.notify(`User "${user.username}" deleted`);
      },
      error: () => this.notify('Failed to delete user'),
    });
  }

  private loadUsers(): void {
    this.loading.set(true);
    this.userService.getAll().subscribe({
      next: users => {
        this.users.set(users);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.notify('Failed to load users');
      },
    });
  }

  private notify(message: string): void {
    this.snackBar.open(message, 'Close', { duration: 3000 });
  }
}
