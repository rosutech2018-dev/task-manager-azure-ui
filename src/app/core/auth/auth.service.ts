import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, switchMap, tap, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private static readonly TOKEN_KEY = 'tm_auth_token';
  private static readonly USER_KEY = 'tm_auth_user';

  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly _token = signal<string | null>(
    localStorage.getItem(AuthService.TOKEN_KEY)
  );
  private readonly _user = signal<User | null>(this.loadStoredUser());

  readonly isAuthenticated = computed(() => !!this._token());
  readonly currentUser = this._user.asReadonly();

  /** POST /api/auth/login → store token → GET /api/auth/me → cache user → navigate to /tasks */
  login(username: string, password: string): Observable<void> {
    return this.http
      .post<{ token: string }>(`${environment.apiUrl}/api/auth/login`, { username, password })
      .pipe(
        tap(({ token }) => {
          localStorage.setItem(AuthService.TOKEN_KEY, token);
          this._token.set(token);
        }),
        switchMap(() => this.http.get<User>(`${environment.apiUrl}/api/auth/me`)),
        tap(user => {
          this._user.set(user);
          localStorage.setItem(AuthService.USER_KEY, JSON.stringify(user));
        }),
        map(() => void 0)
      );
  }

  getToken(): string | null {
    return this._token();
  }

  logout(): void {
    localStorage.removeItem(AuthService.TOKEN_KEY);
    localStorage.removeItem(AuthService.USER_KEY);
    this._token.set(null);
    this._user.set(null);
    this.router.navigate(['/login']);
  }

  private loadStoredUser(): User | null {
    const raw = localStorage.getItem(AuthService.USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  }
}
