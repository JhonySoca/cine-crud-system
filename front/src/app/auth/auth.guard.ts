import { CanActivateFn, Router, UrlTree } from '@angular/router'
import { inject } from '@angular/core'
import { TokenStorageService } from './token-storage.service'

export const authGuard: CanActivateFn = () => {
  const tokens = inject(TokenStorageService)
  const router = inject(Router)
  if (tokens.hasValidToken) {
    return true
  }
  return router.createUrlTree(['/login']) as UrlTree
}