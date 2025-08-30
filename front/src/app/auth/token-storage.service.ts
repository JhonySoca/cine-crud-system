import { Injectable } from '@angular/core'

export interface StoredUser {
  id: number
  name: string
  email: string
}

@Injectable({ providedIn: 'root' })
export class TokenStorageService {
  private tokenKey = 'auth.access_token'
  private tokenTypeKey = 'auth.token_type'
  private expiresAtKey = 'auth.expires_at'
  private userKey = 'auth.user'


  private memory: Record<string, string> = {}

  private get storage(): Storage | null {
    try {
      if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
        return window.localStorage
      }
    } catch {
    }
    return null
  }

  private setItem(key: string, value: string) {
    const s = this.storage
    if (s) s.setItem(key, value)
    else this.memory[key] = value
  }
  private getItem(key: string): string | null {
    const s = this.storage
    if (s) return s.getItem(key)
    return Object.prototype.hasOwnProperty.call(this.memory, key) ? this.memory[key] : null
  }
  private removeItem(key: string) {
    const s = this.storage
    if (s) s.removeItem(key)
    else delete this.memory[key]
  }

  setToken(tokenType: string, accessToken: string, expiresInSeconds?: number) {
    this.setItem(this.tokenKey, accessToken)
    this.setItem(this.tokenTypeKey, tokenType)
    if (typeof expiresInSeconds === 'number') {
      const expiresAt = Date.now() + expiresInSeconds * 1000
      this.setItem(this.expiresAtKey, String(expiresAt))
    }
  }

  get token(): string | null {
    return this.getItem(this.tokenKey)
  }

  get tokenType(): string | null {
    return this.getItem(this.tokenTypeKey)
  }

  get isExpired(): boolean {
    const v = this.getItem(this.expiresAtKey)
    if (!v) return false
    const expiresAt = Number(v)
    return Number.isFinite(expiresAt) && Date.now() > expiresAt
  }

  get hasValidToken(): boolean {
    return !!this.token && !this.isExpired
  }

  getAuthHeader(): string | null {
    const t = this.token
    const type = this.tokenType || 'Bearer'
    if (!t) return null
    return `${type} ${t}`
  }

  setUser(user: StoredUser) {
    this.setItem(this.userKey, JSON.stringify(user))
  }

  getUser(): StoredUser | null {
    const raw = this.getItem(this.userKey)
    try {
      return raw ? (JSON.parse(raw) as StoredUser) : null
    } catch {
      return null
    }
  }

  clear() {
    this.removeItem(this.tokenKey)
    this.removeItem(this.tokenTypeKey)
    this.removeItem(this.expiresAtKey)
    this.removeItem(this.userKey)
  }
}
