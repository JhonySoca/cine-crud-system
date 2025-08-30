import { Component, OnInit, inject, signal } from '@angular/core'
import { CommonModule } from '@angular/common'
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms'
import { ActivatedRoute, Router } from '@angular/router'
import { PeliculasService } from './peliculas.service'
import { Genero, Pelicula, PeliculaFormData } from './pelicula.interface'

@Component({
  selector: 'app-peliculas-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
  <div class="space-y-4 max-w-2xl">
    <h2 class="text-2xl font-semibold">{{ isEdit() ? 'Editar' : 'Nueva' }} Película</h2>
    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-3">
      <div>
        <label class="block text-sm">Título</label>
        <input class="w-full border rounded px-2 py-1" type="text" formControlName="titulo"/>
      </div>
      <div>
        <label class="block text-sm">Sinopsis</label>
        <textarea class="w-full border rounded px-2 py-1" rows="3" formControlName="sinopsis"></textarea>
      </div>
      <div class="grid" style="grid-template-columns:repeat(3, minmax(0,1fr)); gap:.75rem;">
        <div>
          <label class="block text-sm">Duración (min)</label>
          <input class="w-full border rounded px-2 py-1" type="number" formControlName="duracion_min"/>
        </div>
        <div>
          <label class="block text-sm">Clasificación</label>
          <input class="w-full border rounded px-2 py-1" type="text" formControlName="clasificacion"/>
        </div>
        <div>
          <label class="block text-sm">Estado</label>
          <select class="w-full border rounded px-2 py-1" formControlName="estado">
            <option value="activo">Activo</option>
            <option value="inactivo">Inactivo</option>
          </select>
        </div>
      </div>
      <div class="grid" style="grid-template-columns:repeat(2, minmax(0,1fr)); gap:.75rem;">
        <div>
          <label class="block text-sm">Fecha de estreno</label>
          <input class="w-full border rounded px-2 py-1" type="date" formControlName="fecha_estreno"/>
        </div>
        <div>
          <label class="block text-sm">Géneros</label>
          <div class="border rounded p-2" style="max-height:140px; overflow:auto;">
            <label class="block" *ngFor="let g of generos()">
              <input type="checkbox" [value]="g.id" (change)="toggleGenero(g.id, $event)" [checked]="form.value.generos?.includes(g.id)"/>
              <span class="ml-1">{{ g.nombre }}</span>
            </label>
          </div>
        </div>
      </div>

      <div class="text-red-700" *ngIf="error()">{{ error() }}</div>

      <div class="flex gap-2">
        <button class="bg-blue-600 text-white px-3 py-1 rounded" type="submit" [disabled]="form.invalid || saving()">{{ saving() ? 'Guardando...' : 'Guardar' }}</button>
        <button class="border px-3 py-1 rounded" type="button" (click)="cancel()">Cancelar</button>
      </div>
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
    .text-red-700{color:#b91c1c}
    .bg-blue-600{background:#2563eb}
    .text-white{color:#fff}
    .flex{display:flex}
    .gap-2{gap:.5rem}
    .ml-1{margin-left:.25rem}
    .text-2xl{font-size:1.5rem}
    .font-semibold{font-weight:600}
  `]
})
export class PeliculasFormComponent implements OnInit {
  private service = inject(PeliculasService)
  private fb = inject(FormBuilder)
  private route = inject(ActivatedRoute)
  private router = inject(Router)

  isEdit = signal(false)
  saving = signal(false)
  error = signal<string|undefined>(undefined)
  generos = signal<Genero[]>([])

  form = this.fb.group({
    titulo: ['', [Validators.required, Validators.maxLength(255)]],
    sinopsis: [''],
    duracion_min: [90, [Validators.required, Validators.min(1)]],
    clasificacion: ['APT', [Validators.required, Validators.maxLength(10)]],
    estado: ['activo', [Validators.required]],
    fecha_estreno: ['', [Validators.required]],
    generos: this.fb.control<number[]>([], { nonNullable: true })
  })

  ngOnInit(){
    this.service.generos().subscribe(r => this.generos.set(r.data))

    const id = this.route.snapshot.paramMap.get('id')
    if (id) {
      this.isEdit.set(true)
      this.service.get(Number(id)).subscribe(r => {
        const p = r.data
        this.form.patchValue({
          titulo: p.titulo,
          sinopsis: p.sinopsis || '',
          duracion_min: p.duracion_min,
          clasificacion: p.clasificacion,
          estado: p.estado as any,
          fecha_estreno: p.fecha_estreno?.slice(0,10),
          generos: p.generos?.map(g => g.id) || []
        })
      })
    }
  }

  toggleGenero(id: number, ev: Event){
    const checked = (ev.target as HTMLInputElement).checked
    const arr = new Set(this.form.value.generos || [])
    if (checked) arr.add(id)
    else arr.delete(id)
    this.form.patchValue({ generos: Array.from(arr) })
  }

  onSubmit(){
    if (this.form.invalid) { this.form.markAllAsTouched(); return }
    this.saving.set(true)
    this.error.set(undefined)

    const payload = this.form.value as unknown as PeliculaFormData
    const id = this.route.snapshot.paramMap.get('id')
    const obs = id
      ? this.service.update(Number(id), payload)
      : this.service.create(payload)

    obs.subscribe({
      next: () => { this.saving.set(false); this.router.navigate(['/peliculas']) },
      error: err => { this.saving.set(false); this.error.set(err?.error?.message || 'No se pudo guardar') }
    })
  }

  cancel(){
    this.router.navigate(['/peliculas'])
  }
}