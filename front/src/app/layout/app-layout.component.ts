import { Component, inject } from '@angular/core'
import { CommonModule } from '@angular/common'
import { Router, RouterLink, RouterOutlet } from '@angular/router'
import { TokenStorageService } from '../auth/token-storage.service'
import { AuthService } from '../auth/auth.service'

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterOutlet],
  template: `
  <div class="min-vh-100 d-flex flex-column">
    <header class="app-bg-gradient py-3">
      <div class="container d-flex align-items-center justify-content-between">
        <a routerLink="/home" class="navbar-brand text-white fw-semibold">Cinema La Sirena</a>
        <ul class="nav navbar-pills">
          <li class="nav-item"><a routerLink="/peliculas" class="nav-link active"><i class="bi bi-film"></i> Películas</a></li>
        </ul>
        <div class="d-flex align-items-center gap-3 text-white">
          <span class="opacity-75">{{ tokens.getUser()?.name }}</span>
          <button class="btn btn-light btn-sm" (click)="logout()">Logout</button>
        </div>
      </div>
    </header>

    <main class="container container-page flex-grow-1">
      <router-outlet></router-outlet>
    </main>
  </div>
  `,
  styles: [``]
})
export class AppLayoutComponent {
  tokens = inject(TokenStorageService)
  private auth = inject(AuthService)
  private router = inject(Router)

  logout(){
    this.auth.logout().subscribe({
      next: () => {},
      error: () => { this.tokens.clear(); this.router.navigate(['/login']) }
    })
  }
}
