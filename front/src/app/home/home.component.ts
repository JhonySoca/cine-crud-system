import { Component, inject, signal } from '@angular/core'
import { CommonModule } from '@angular/common'
import { Router } from '@angular/router'
import { AuthService } from '../auth/auth.service'
import { TokenStorageService } from '../auth/token-storage.service'
import { RouterLink } from '@angular/router'

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
  <div class="p-4">
    <h1 class="text-2xl font-semibold">Bienvenido</h1>
    <p class="mt-2">Usuario: {{ userName() || 'Desconocido' }}</p>

    <div class="mt-4 flex gap-2 flex-wrap">
      <a routerLink="/peliculas" class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded">Ir a Películas</a>
      <button class="bg-gray-800 text-white px-3 py-2 rounded" (click)="logout()">Cerrar sesión</button>
    </div>

    <p class="text-sm mt-2 text-gray-600">Para asignar funciones/turnos, entra a "Películas" y en la columna Acciones haz clic en "Turnos" de la película que quieras.</p>
  </div>
  `,
  styles: [`
    .p-4{padding:1rem}
    .mt-2{margin-top:.5rem}
    .mt-4{margin-top:1rem}
    .text-2xl{font-size:1.5rem}
    .font-semibold{font-weight:600}
    .bg-gray-800{background:#1f2937}
    .bg-blue-600{background:#2563eb}
    .hover\:bg-blue-700:hover{background:#1d4ed8}
    .text-white{color:#fff}
    .rounded{border-radius:.5rem}
    .flex{display:flex}
    .gap-2{gap:.5rem}
    .flex-wrap{flex-wrap:wrap}
    .text-sm{font-size:.875rem}
    .text-gray-600{color:#475569}
  `]
})
export class HomeComponent {
  private auth = inject(AuthService)
  private tokens = inject(TokenStorageService)
  private router = inject(Router)

  userName = signal<string | null>(this.tokens.getUser()?.name ?? null)

  logout() {
    this.auth.logout().subscribe({
      next: () => {},
      error: () => {
        this.tokens.clear()
        this.router.navigate(['/login'])
      }
    })
  }
}
