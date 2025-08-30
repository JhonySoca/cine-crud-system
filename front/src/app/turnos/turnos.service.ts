import { Injectable, inject } from '@angular/core'
import { HttpClient, HttpParams } from '@angular/common/http'
import { Observable } from 'rxjs'

export interface Turno {
  id: number
  pelicula_id: number
  sala: string
  inicio: string
  fin: string
  precio: number
  idioma: 'doblado'|'subtitulado'
  formato: '2D'|'3D'
  aforo: number
  estado: 'activo'|'inactivo'
  created_at?: string
  updated_at?: string
  pelicula?: { id: number; titulo: string; duracion_min: number }
}

export interface TurnosListResponse {
  success: boolean
  data: Turno[]
}

export interface TurnoResponse {
  success: boolean
  data: Turno
}

@Injectable({ providedIn: 'root' })
export class TurnosService {
  private http = inject(HttpClient)
  private base = '/api/turnos'

  list(params: { peliculaId?: number; sala?: string; desde?: string; hasta?: string }): Observable<TurnosListResponse> {
    let hp = new HttpParams()
    if (params.peliculaId) hp = hp.set('peliculaId', params.peliculaId)
    if (params.sala) hp = hp.set('sala', params.sala)

    const norm = (v: string) => {
      if (!v) return v
      if (v.includes('T')) {
        const base = v.replace('T', ' ')
        return base.length === 16 ? base + ':00' : base
      }
      return v.length === 16 ? v + ':00' : v
    }

    if (params.desde) hp = hp.set('desde', norm(params.desde))
    if (params.hasta) hp = hp.set('hasta', norm(params.hasta))
    return this.http.get<TurnosListResponse>(this.base, { params: hp })
  }

  get(id: number): Observable<TurnoResponse> {
    return this.http.get<TurnoResponse>(`${this.base}/${id}`)
  }

  create(data: Omit<Turno, 'id'|'created_at'|'updated_at'|'pelicula'>): Observable<TurnoResponse> {
    return this.http.post<TurnoResponse>(this.base, data)
  }

  update(id: number, data: Omit<Turno, 'id'|'created_at'|'updated_at'|'pelicula'>): Observable<TurnoResponse> {
    return this.http.put<TurnoResponse>(`${this.base}/${id}`, data)
  }

  delete(id: number){
    return this.http.delete(`${this.base}/${id}`)
  }
}
