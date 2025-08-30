import { Component, OnInit, inject, signal } from '@angular/core'
import { CommonModule } from '@angular/common'
import { FormBuilder, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms'
import { ActivatedRoute, Router } from '@angular/router'
import { PeliculasService } from '../peliculas/peliculas.service'
import { Pelicula } from '../peliculas/pelicula.interface'
import { TurnosService } from './turnos.service'

@Component({
  selector: 'app-turnos-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="space-y-4 max-w-3xl">
      <div class="flex items-center gap-2">
        <button class="border px-3 py-1 rounded" (click)="back()">« Volver</button>
        <h2 class="text-xl font-semibold">{{ isEdit() ? 'Editar' : 'Nuevo' }} turno</h2>
      </div>

      <div *ngIf="pelicula()" class="p-2 border rounded bg-gray-50">
        <div class="font-semibold">Película: {{ pelicula()!.titulo }}</div>
        <div>Duración: {{ pelicula()!.duracion_min }} min</div>
      </div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-3">
        <div class="grid" style="grid-template-columns: repeat(3, minmax(0,1fr)); gap:.75rem;">
          <div>
            <label class="block text-sm">Sala</label>
            <input class="w-full border rounded px-2 py-1" formControlName="sala"/>
          </div>
          <div>
            <label class="block text-sm">Inicio</label>
            <input class="w-full border rounded px-2 py-1" type="datetime-local" formControlName="inicio"/>
          </div>
          <div>
            <label class="block text-sm">Fin</label>
            <input class="w-full border rounded px-2 py-1" type="datetime-local" formControlName="fin"/>
          </div>
        </div>
        <div class="grid" style="grid-template-columns: repeat(4, minmax(0,1fr)); gap:.75rem;">
          <div>
            <label class="block text-sm">Precio</label>
            <input class="w-full border rounded px-2 py-1" type="number" step="0.01" formControlName="precio"/>
          </div>
          <div>
            <label class="block text-sm">Idioma</label>
            <select class="w-full border rounded px-2 py-1" formControlName="idioma">
              <option value="doblado">Doblado</option>
              <option value="subtitulado">Subtitulado</option>
            </select>
          </div>
          <div>
            <label class="block text-sm">Formato</label>
            <select class="w-full border rounded px-2 py-1" formControlName="formato">
              <option value="2D">2D</option>
              <option value="3D">3D</option>
            </select>
          </div>
          <div>
            <label class="block text-sm">Aforo</label>
            <input class="w-full border rounded px-2 py-1" type="number" formControlName="aforo"/>
          </div>
        </div>
        <div>
          <label class="block text-sm">Estado</label>
          <select class="w-full border rounded px-2 py-1" formControlName="estado">
            <option value="activo">Activo</option>
            <option value="inactivo">Inactivo</option>
          </select>
        </div>

        <div class="text-red-700" *ngIf="form.errors?.['rangoInvalido']">El fin debe ser posterior al inicio.</div>
        <div class="text-red-700" *ngIf="form.errors?.['duracionInvalida']">La duración del turno es menor a la duración de la película.</div>
        <div class="text-red-700" *ngIf="error()">{{ error() }}</div>
        <button class="bg-blue-600 text-white px-3 py-1 rounded" [disabled]="form.invalid || saving()" type="submit">{{ saving() ? 'Guardando...' : 'Guardar' }}</button>
      </form>
    </div>
  `,
  styles: [`
    .space-y-4>*+*{margin-top:1rem}
    .space-y-3>*+*{margin-top:.75rem}
    .w-full{width:100%}
    .border{border:1px solid #e2e8f0}
    .rounded{border-radius:.5rem}
    .p-2{padding:.5rem}
    .bg-gray-50{background:#f9fafb}
    .text-red-700{color:#b91c1c}
    .bg-blue-600{background:#2563eb}
    .text-white{color:#fff}
    .flex{display:flex}
    .items-center{align-items:center}
    .gap-2{gap:.5rem}
    .text-xl{font-size:1.25rem}
    .font-semibold{font-weight:600}
  `]
})
export class TurnosFormComponent implements OnInit {
  private fb = inject(FormBuilder)
  private route = inject(ActivatedRoute)
  private router = inject(Router)
  private peliculasService = inject(PeliculasService)
  private turnosService = inject(TurnosService)

  isEdit = signal(false)
  saving = signal(false)
  error = signal<string|undefined>(undefined)
  pelicula = signal<Pelicula|undefined>(undefined)
  turnoId = signal<number|undefined>(undefined)

  form = this.fb.group({
    pelicula_id: [0, [Validators.required]],
    sala: ['', [Validators.required, Validators.maxLength(50)]],
    inicio: ['', [Validators.required]],
    fin: ['', [Validators.required]],
    precio: [0, [Validators.required, Validators.min(0)]],
    idioma: ['doblado', [Validators.required]],
    formato: ['2D', [Validators.required]],
    aforo: [50, [Validators.required, Validators.min(1)]],
    estado: ['activo', [Validators.required]]
  })


  private createValidarRango() {
    return (group: AbstractControl): ValidationErrors | null => {
      const inicio = group.get('inicio')?.value as string
      const fin = group.get('fin')?.value as string

      if (!inicio || !fin) return null

      try {
        const di = new Date(inicio)
        const df = new Date(fin)

        if (isNaN(di.valueOf()) || isNaN(df.valueOf())) return null

        if (df <= di) return { rangoInvalido: true }

        const peli = this.pelicula()
        if (peli && peli.duracion_min) {
          const duracionTurnoMin = Math.round((df.getTime() - di.getTime()) / 60000)
          console.log('Duración película:', peli.duracion_min, 'min')
          console.log('Duración turno:', duracionTurnoMin, 'min')

          if (duracionTurnoMin < peli.duracion_min) {
            return { duracionInvalida: true }
          }
        }
      } catch (error) {
        console.error('Error en validación de rango:', error)
      }

      return null
    }
  }

  private toApiDateTime(v: string): string {
    if (!v) return v
    if (v.includes('T')) {
      const base = v.replace('T', ' ')
      return base.length === 16 ? base + ':00' : base
    }
    return v.length === 16 ? v + ':00' : v
  }

  ngOnInit(){
    const pid = Number(this.route.snapshot.paramMap.get('id'))
    if (!pid) {
      this.router.navigate(['/peliculas'])
      return
    }
    this.form.patchValue({ pelicula_id: pid })

    this.peliculasService.get(pid).subscribe(r => {
      this.pelicula.set(r.data)

      this.form.setValidators(this.createValidarRango())
      this.form.updateValueAndValidity()
    })

    const turnoId = this.route.snapshot.paramMap.get('turnoId')
    if (turnoId) {
      this.isEdit.set(true)
      this.turnoId.set(Number(turnoId))
      this.turnosService.get(Number(turnoId)).subscribe(r => {
        const t = r.data
        this.form.patchValue({
          pelicula_id: t.pelicula_id,
          sala: t.sala,
          inicio: (t.inicio || '').replace(' ', 'T').slice(0,16),
          fin: (t.fin || '').replace(' ', 'T').slice(0,16),
          precio: t.precio,
          idioma: t.idioma,
          formato: t.formato,
          aforo: t.aforo,
          estado: t.estado
        })
        this.form.updateValueAndValidity()
      })
    }
  }

  onSubmit(){
    if (this.form.invalid) {
      this.form.markAllAsTouched()
      return
    }

    this.saving.set(true)
    this.error.set(undefined)

    const payload = {
      ...this.form.value,
      inicio: this.toApiDateTime(this.form.value.inicio as string),
      fin: this.toApiDateTime(this.form.value.fin as string),
    } as any

    const pid = this.form.value.pelicula_id as number

    const obs = this.isEdit() && this.turnoId()
      ? this.turnosService.update(this.turnoId()!, payload)
      : this.turnosService.create(payload)

    obs.subscribe({
      next: () => {
        this.saving.set(false)
        this.router.navigate(['/peliculas', pid, 'turnos'])
      },
      error: (e) => {
        this.saving.set(false)
        if (e.status === 400 || e.status === 422) {
          const msg = (e.error?.message || 'Validación del backend') + (e.error?.details ? ` — ${e.error.details}` : '')
          this.error.set(msg)
        } else {
          this.error.set('Ocurrió un error')
        }
      }
    })
  }

  back(){
    this.router.navigate(['/peliculas', this.form.value.pelicula_id, 'turnos'])
  }
}
