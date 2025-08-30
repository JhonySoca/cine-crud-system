export interface Pelicula {
  id: number
  titulo: string
  sinopsis?: string
  duracion_min: number
  clasificacion: string
  estado: 'activo' | 'inactivo'
  fecha_estreno: string
  generos: Genero[]
  created_by?: number
  updated_by?: number
  created_at?: string
  updated_at?: string
}

export interface Genero {
  id: number
  nombre: string
}

export interface PeliculasResponse {
  success: boolean
  data: Pelicula[]
  pagination: {
    current_page: number
    total_pages: number
    per_page: number
    total: number
  }
}

export interface PeliculaResponse {
  success: boolean
  data: Pelicula
  message?: string
}

export interface GenerosResponse {
  success: boolean
  data: Genero[]
}

export interface PeliculaFormData {
  titulo: string
  sinopsis?: string
  duracion_min: number
  clasificacion: string
  estado: 'activo' | 'inactivo'
  fecha_estreno: string
  generos: number[]
}