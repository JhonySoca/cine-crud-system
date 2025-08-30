import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http'
import { inject } from '@angular/core'
import { Router } from '@angular/router'
import { catchError } from 'rxjs/operators'
import { throwError } from 'rxjs'
import { TokenStorageService } from './token-storage.service'

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokens = inject(TokenStorageService)
  const router = inject(Router)

  const authHeader = tokens.getAuthHeader()
  const isApi = req.url.startsWith('/api') || /^https?:\/\//.test(req.url)

  const cloned = authHeader && isApi
    ? req.clone({ setHeaders: { Authorization: authHeader } })
    : req

  return next(cloned).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401) {
        tokens.clear()
        if (!router.url.includes('/login')) {
          router.navigate(['/login'])
        }
      }
      return throwError(() => err)
    })
  )
}