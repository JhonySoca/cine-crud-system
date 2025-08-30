<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Pelicula extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'titulo',
        'sinopsis',
        'duracion_min',
        'clasificacion',
        'estado',
        'fecha_estreno',
        'created_by',
        'updated_by'
    ];

    protected $casts = [
        'fecha_estreno' => 'date',
        'duracion_min' => 'integer'
    ];


    public function turnos()
    {
        return $this->hasMany(Turno::class);
    }

    public function generos()
    {
        return $this->belongsToMany(Genero::class, 'pelicula_genero');
    }

    public function createdBy()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updatedBy()
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    public function scopeSearch($query, $search)
    {
        if ($search) {
            return $query->where('titulo', 'like', "%{$search}%");
        }
        return $query;
    }

    public function scopeByEstado($query, $estado)
    {
        if ($estado) {
            return $query->where('estado', $estado);
        }
        return $query;
    }

    public function scopeByGenero($query, $genero)
    {
        if ($genero === null || $genero === '') {
            return $query;
        }

        return $query->whereHas('generos', function ($q) use ($genero) {
            if (is_numeric($genero)) {
                $q->where('generos.id', $genero);
            } else {
                $q->where('generos.nombre', 'like', "%{$genero}%");
            }
        });
    }
}
