import { Component, inject, signal } from '@angular/core'
import { CommonModule } from '@angular/common'
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms'
import { Router } from '@angular/router'
import { AuthService } from './auth.service'

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
  <div class="min-h-screen flex items-center justify-center bg-gray-100 p-4">
    <div class="w-full max-w-md bg-white shadow rounded p-6">
      <h1 class="text-2xl font-semibold mb-4">Iniciar sesión</h1>
      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
        <div>
          <label class="block text-sm font-medium mb-1">Email</label>
          <input type="email" formControlName="email" class="w-full border rounded px-3 py-2" placeholder="you@example.com" />
          <div class="text-red-600 text-sm mt-1" *ngIf="form.controls.email.touched && form.controls.email.invalid">
            Email válido es requerido
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Password</label>
          <input type="password" formControlName="password" class="w-full border rounded px-3 py-2" placeholder="••••••••" />
          <div class="text-red-600 text-sm mt-1" *ngIf="form.controls.password.touched && form.controls.password.invalid">
            Password es requerido
          </div>
        </div>

        <div class="text-red-700" *ngIf="error()">{{ error() }}</div>

        <button type="submit" [disabled]="form.invalid || loading()" class="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded">
          {{ loading() ? 'Ingresando...' : 'Ingresar' }}
        </button>
      </form>
    </div>
  </div>
  `,
  styles: [`
    /* estilos sencillos; si no hay tailwind, los inputs siguen siendo usables */
    .min-h-screen{min-height:100vh}
    .bg-gray-100{background:#f7fafc}
    .bg-white{background:#fff}
    .shadow{box-shadow:0 1px 3px rgba(0,0,0,0.1)}
    .rounded{border-radius:.5rem}
    .p-6{padding:1.5rem}
    .p-4{padding:1rem}
    .mb-4{margin-bottom:1rem}
    .w-full{width:100%}
    .border{border:1px solid #e2e8f0}
    .px-3{padding-left:.75rem;padding-right:.75rem}
    .py-2{padding-top:.5rem;padding-bottom:.5rem}
    .text-2xl{font-size:1.5rem}
    .font-semibold{font-weight:600}
    .space-y-4 > * + * {margin-top:1rem}
    .text-sm{font-size:.875rem}
    .text-red-600{color:#dc2626}
    .text-red-700{color:#b91c1c}
    .bg-blue-600{background:#2563eb}
    .hover\:bg-blue-700:hover{background:#1d4ed8}
    .text-white{color:#fff}
  `]
})
export class LoginComponent {
  private fb = inject(FormBuilder)
  private auth = inject(AuthService)
  private router = inject(Router)

  loading = signal(false)
  error = signal<string | null>(null)

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  })

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched()
      return
    }
    this.loading.set(true)
    this.error.set(null)
    this.auth.login(this.form.value as any).subscribe({
      next: res => {
        this.loading.set(false)
        this.router.navigate(['/home'])
      },
      error: err => {
        this.loading.set(false)
        const msg = err?.error?.message || 'Error al iniciar sesión'
        this.error.set(msg)
      }
    })
  }
}