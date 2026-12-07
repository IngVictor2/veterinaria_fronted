import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ChangePasswordRequest,
  LoginRequest,
  LoginResponse,
  MensajeResponse,
  RegisterRequest,
  RestablecerPasswordRequest,
  SolicitarRecuperacionRequest,
} from '../models/auth';

@Injectable({ providedIn: 'root' })
export class AuthApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/auth`;

  login(data: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/login`, data);
  }

  register(data: RegisterRequest): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/register`, data);
  }

  cambiarPassword(data: ChangePasswordRequest): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/cambiar-password`, data);
  }

  logout(): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/logout`, {});
  }

  solicitarRecuperacion(data: SolicitarRecuperacionRequest): Observable<MensajeResponse> {
    return this.http.post<MensajeResponse>(`${this.baseUrl}/solicitar-recuperacion`, data);
  }

  resetPassword(token: string, data: RestablecerPasswordRequest): Observable<unknown> {
    return this.http.post(
      `${this.baseUrl}/reset-password?token=${encodeURIComponent(token)}`,
      data,
    );
  }
}
