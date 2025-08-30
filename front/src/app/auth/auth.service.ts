import { Injectable, inject } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { Observable, tap } from 'rxjs'
import { Router } from '@angular/router'
import { TokenStorageService } from './token-storage.service'

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  success: boolean
  message: string
  token_type: string
  access_token: string
  expires_in: number | null
  user: { id: number; name: string; email: string }
}

export interface MeResponse {
  success: boolean
  user: { id: number; name: string; email: string }
}

export interface ApiResponse<T> {
  success: boolean
  message?: string
  data?: T
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient)
  private tokens = inject(TokenStorageService)
  private router = inject(Router)

  private baseUrl = '/api'

  login(payload: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/login`, payload).pipe(
      tap(res => {
        if (res?.access_token && res?.token_type) {
          this.tokens.setToken(res.token_type, res.access_token, res.expires_in ?? undefined)
          this.tokens.setUser(res.user)
        }
      })
    )
  }

  me(): Observable<MeResponse> {
    return this.http.get<MeResponse>(`${this.baseUrl}/me`)
  }

  logout(): Observable<ApiResponse<unknown>> {
    return this.http.post<ApiResponse<unknown>>(`${this.baseUrl}/logout`, {}).pipe(
      tap(() => {
        this.tokens.clear()
        this.router.navigate(['/login'])
      })
    )
  }
}