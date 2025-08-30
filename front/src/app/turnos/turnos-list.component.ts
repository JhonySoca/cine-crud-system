import { Component, OnInit, inject, signal } from '@angular/core'
import { CommonModule } from '@angular/common'
import { ActivatedRoute, RouterLink, Router } from '@angular/router'
import { ReactiveFormsModule, FormBuilder } from '@angular/forms'
import { TurnosService, Turno } from './turnos.service'
import { PeliculasService } from '../peliculas/peliculas.service'
import { Pelicula } from '../peliculas/pelicula.interface'

@Component({
  selector: 'app-turnos-list',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  template: `
    <div class="d-flex align-items-center justify-content-between mb-3">
      <div class="d-flex align-items-center gap-2">
        <button class="btn btn-outline-secondary btn-sm" (click)="back()">« Volver</button>
        <h2 class="section-title m-0">Turnos de {{ pelicula()?.titulo || ('película #' + id()) }}</h2>
      </div>
      <button class="btn btn-primary" (click)="goNuevo()">Nuevo turno</button>
    </div>

    <div *ngIf="pelicula()" class="alert alert-light border">
      <span class="me-2">Duración película:</span>
      <span class="fw-semibold">{{ pelicula()!.duracion_min }}</span> min
    </div>

    <form [formGroup]="filtros" (ngSubmit)="aplicarFiltros()" class="row gy-2 gx-3 align-items-end mb-3">
      <div class="col-12 col-md-4">
        <label class="form-label">Sala</label>
        <input class="form-control" type="text" formControlName="sala" placeholder="Sala" />
      </div>
      <div class="col-6 col-md-4">
        <label class="form-label">Desde</label>
        <input class="form-control" type="datetime-local" formControlName="desde" />
      </div>
      <div class="col-6 col-md-4">
        <label class="form-label">Hasta</label>
        <input class="form-control" type="datetime-local" formControlName="hasta" />
      </div>
      <div class="col-12 d-flex gap-2">
        <button class="btn btn-soft-primary" type="submit">Aplicar</button>
        <button class="btn btn-outline-secondary" type="button" (click)="limpiarFiltros()">Limpiar</button>
      </div>
    </form>

    <div class="card card-quiet">
      <div class="table-responsive">
        <table class="table table-sm align-middle">
          <thead class="table-light">
            <tr>
              <th>#</th>
              <th>Sala</th>
              <th>Inicio</th>
              <th>Fin</th>
              <th>Precio</th>
              <th>Idioma</th>
              <th>Formato</th>
              <th>Aforo</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let t of turnos(); let i = index">
              <td>{{ i + 1 }}</td>
              <td>{{ t.sala }}</td>
              <td>{{ t.inicio }}</td>
              <td>{{ t.fin }}</td>
              <td>{{ t.precio | currency:'USD' }}</td>
              <td class="text-capitalize">{{ t.idioma }}</td>
              <td>{{ t.formato }}</td>
              <td>{{ t.aforo }}</td>
              <td class="text-capitalize">{{ t.estado }}</td>
              <td>
                <a class="btn btn-outline-primary btn-sm" [routerLink]="['/peliculas', id(), 'turnos', t.id, 'editar']">Editar</a>
                <button class="btn btn-outline-danger btn-sm ms-2" (click)="eliminar(t)">Eliminar</button>
              </td>
            </tr>
            <tr *ngIf="!loading() && turnos().length===0">
              <td colspan="10" class="text-center text-muted py-4">No hay turnos</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [``]
})
export class TurnosListComponent implements OnInit {
  private route = inject(ActivatedRoute)
  private router = inject(Router)
  private fb = inject(FormBuilder)
  private turnosService = inject(TurnosService)
  private peliculasService = inject(PeliculasService)

  id = signal<number|undefined>(undefined)
  pelicula = signal<Pelicula|undefined>(undefined)
  turnos = signal<Turno[]>([])
  loading = signal(false)
  error = signal<string|undefined>(undefined)

  filtros = this.fb.group({
    sala: [''],
    desde: [''],
    hasta: ['']
  })

  ngOnInit(){
    const pid = Number(this.route.snapshot.paramMap.get('id'))
    if (!pid) { this.router.navigate(['/peliculas']); return }
    this.id.set(pid)

    this.peliculasService.get(pid).subscribe(r => this.pelicula.set(r.data))

    this.cargar()
  }

  cargar(){
    if (!this.id()) return
    this.loading.set(true)
    this.error.set(undefined)

    const { sala, desde, hasta } = this.filtros.value
    this.turnosService.list({
      peliculaId: this.id(),
      sala: sala || undefined,
      desde: desde || undefined,
      hasta: hasta || undefined
    }).subscribe({
      next: (r) => { this.turnos.set(r.data); this.loading.set(false) },
      error: (e) => { this.error.set('Error cargando turnos'); this.loading.set(false) }
    })
  }

  aplicarFiltros(){ this.cargar() }
  limpiarFiltros(){ this.filtros.reset(); this.cargar() }

  goNuevo(){ this.router.navigate(['/peliculas', this.id(), 'turnos', 'nuevo']) }

  eliminar(t: Turno){
    if (!confirm('¿Eliminar este turno?')) return
    this.turnosService.delete(t.id).subscribe({
      next: () => this.cargar(),
      error: () => this.error.set('No se pudo eliminar el turno')
    })
  }

  back(){ this.router.navigate(['/peliculas']) }
}