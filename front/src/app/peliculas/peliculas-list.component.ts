import { Component, OnInit, inject, signal, computed } from '@angular/core'
import { CommonModule } from '@angular/common'
import { FormBuilder, ReactiveFormsModule } from '@angular/forms'
import { RouterLink } from '@angular/router'
import { Router } from '@angular/router'
import { PeliculasService } from './peliculas.service'
import { Genero, Pelicula } from './pelicula.interface'

@Component({
  selector: 'app-peliculas-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
  <div class="d-flex align-items-center justify-content-between mb-3">
    <h2 class="section-title m-0">Gestión de Películas</h2>
    <button class="btn btn-primary" (click)="goCreate()">+ Nueva Película</button>
  </div>

  <form [formGroup]="filters" (ngSubmit)="applyFilters()" class="row gy-2 gx-3 align-items-end filters-bar mb-3">
    <div class="col-12 col-md-4">
      <label class="form-label">Buscar por título</label>
      <input type="text" class="form-control" placeholder="Título de la película..." formControlName="search" />
    </div>
    <div class="col-6 col-md-3">
      <label class="form-label">Género</label>
      <select class="form-select" formControlName="genero">
        <option value="">Todos los géneros</option>
        <option *ngFor="let g of generos()" [value]="g.id">{{ g.nombre }}</option>
      </select>
    </div>
    <div class="col-6 col-md-3">
      <label class="form-label">Estado</label>
      <select class="form-select" formControlName="estado">
        <option value="">Todos</option>
        <option value="activo">Activo</option>
        <option value="inactivo">Inactivo</option>
      </select>
    </div>
    <div class="col-12 col-md-2 d-grid">
      <button class="btn btn-soft-primary" type="submit">Filtrar</button>
    </div>
  </form>

  <div class="row g-3">
    <div class="col-12 col-md-6 col-lg-4" *ngFor="let p of peliculas(); let i = index">
      <div class="card card-quiet h-100">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title mb-1">{{ p.titulo }}</h5>
          <div class="text-muted small mb-2">Duración: {{ p.duracion_min }} min | Clasificación: {{ p.clasificacion }}</div>
          <div class="text-muted small mb-2">Estreno: {{ p.fecha_estreno | date: 'yyyy-MM-dd' }}</div>
          <div class="mb-3 d-flex flex-wrap gap-2">
            <span class="badge badge-soft" *ngFor="let g of p.generos">{{ g.nombre }}</span>
          </div>
          <div class="mt-auto d-flex gap-2">
            <a class="btn btn-outline-primary btn-sm" [routerLink]="['/peliculas', p.id, 'turnos']">Ver Turnos</a>
            <a class="btn btn-outline-secondary btn-sm" [routerLink]="['/peliculas', p.id, 'editar']">Editar</a>
            <button class="btn btn-outline-danger btn-sm" (click)="remove(p)">Eliminar</button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="d-flex align-items-center justify-content-between mt-3">
    <button class="btn btn-outline-secondary" [disabled]="page()<=1" (click)="goTo(page()-1)">Anterior</button>
    <div class="d-flex align-items-center gap-2">
      <span>Página {{ page() }} de {{ totalPages() }}</span>
      <select class="form-select form-select-sm w-auto" [value]="pageSize" (change)="changePageSize($event)">
        <option [value]="5">5</option>
        <option [value]="10">10</option>
        <option [value]="20">20</option>
      </select>
    </div>
    <button class="btn btn-outline-secondary" [disabled]="page()>=totalPages()" (click)="goTo(page()+1)">Siguiente</button>
  </div>
  `,
  styles: [`
  `]
})
export class PeliculasListComponent implements OnInit {
  private service = inject(PeliculasService)
  private fb = inject(FormBuilder)
  private router = inject(Router)

  generos = signal<Genero[]>([])
  peliculas = signal<Pelicula[]>([])
  total = signal(0)
  totalPages = signal(1)
  page = signal(1)
  pageSize = 10

  filters = this.fb.group({
    search: [''],
    genero: [''],
    estado: ['']
  })

  ngOnInit(){
    this.loadGeneros()
    this.load()
  }

  applyFilters(){
    this.page.set(1)
    this.load()
  }

  changePageSize(e: Event){
    const v = Number((e.target as HTMLSelectElement).value)
    this.pageSize = v
    this.page.set(1)
    this.load()
  }

  goTo(p: number){
    this.page.set(p)
    this.load()
  }

  loadGeneros(){
    this.service.generos().subscribe(r=>{
      this.generos.set(r.data)
    })
  }

  load(){
    const f = this.filters.value
    this.service.list({
      search: f.search || undefined,
      genero: f.genero || undefined,
      estado: (f.estado as any) || undefined,
      page: this.page(),
      pageSize: this.pageSize
    }).subscribe(r=>{
      this.peliculas.set(r.data)
      this.total.set(r.pagination.total)
      this.totalPages.set(r.pagination.total_pages)
    })
  }

  remove(p: Pelicula){
    if (!confirm(`¿Eliminar "${p.titulo}"?`)) return
    this.service.delete(p.id).subscribe({
      next: () => this.load(),
      error: (err) => {
        alert(err?.error?.message || 'No se pudo eliminar')
      }
    })
  }

  goCreate(){ this.router.navigate(['/peliculas/nuevo']) }
  goEdit(p: Pelicula){ this.router.navigate(['/peliculas', p.id, 'editar']) }
  goTurnos(p: Pelicula){ this.router.navigate(['/peliculas', p.id, 'turnos']) }
  displayGeneros(p: Pelicula){
    return (p.generos || []).map(g => g.nombre).join(', ')
  }
}