import { Injectable, inject } from '@angular/core'
import { HttpClient, HttpParams } from '@angular/common/http'
import { Observable } from 'rxjs'
import { Pelicula, PeliculasResponse, PeliculaResponse, PeliculaFormData, GenerosResponse } from './pelicula.interface'

@Injectable({ providedIn: 'root' })
export class PeliculasService {
  private http = inject(HttpClient)
  private baseUrl = '/api'

  list(params: {
    search?: string
    genero?: number | string
    estado?: 'activo' | 'inactivo' | ''
    page?: number
    pageSize?: number
  }): Observable<PeliculasResponse> {
    let p = new HttpParams()
    if (params.search) p = p.set('search', params.search)
    if (params.genero !== undefined && params.genero !== null && params.genero !== '') p = p.set('genero', String(params.genero))
    if (params.estado) p = p.set('estado', params.estado)
    if (params.page) p = p.set('page', params.page)
    if (params.pageSize) p = p.set('pageSize', params.pageSize)
    return this.http.get<PeliculasResponse>(`${this.baseUrl}/peliculas`, { params: p })
  }

  get(id: number): Observable<PeliculaResponse> {
    return this.http.get<PeliculaResponse>(`${this.baseUrl}/peliculas/${id}`)
  }

  create(data: PeliculaFormData): Observable<PeliculaResponse> {
    return this.http.post<PeliculaResponse>(`${this.baseUrl}/peliculas`, data)
  }

  update(id: number, data: PeliculaFormData): Observable<PeliculaResponse> {
    return this.http.put<PeliculaResponse>(`${this.baseUrl}/peliculas/${id}`, data)
  }

  delete(id: number) {
    return this.http.delete(`${this.baseUrl}/peliculas/${id}`)
  }

  generos(): Observable<GenerosResponse> {
    return this.http.get<GenerosResponse>(`${this.baseUrl}/generos`)
  }
}