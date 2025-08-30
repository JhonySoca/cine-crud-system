<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Carbon\Carbon;

class Turno extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'pelicula_id',
        'sala',
        'inicio',
        'fin',
        'precio',
        'idioma',
        'formato',
        'aforo',
        'estado',
        'created_by',
        'updated_by'
    ];

    protected $casts = [
        'inicio' => 'datetime',
        'fin' => 'datetime',
        'precio' => 'decimal:2',
        'aforo' => 'integer'
    ];

    public function pelicula()
    {
        return $this->belongsTo(Pelicula::class);
    }

    public function createdBy()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updatedBy()
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    public function scopeByPelicula($query, $peliculaId)
    {
        if ($peliculaId) {
            return $query->where('pelicula_id', $peliculaId);
        }
        return $query;
    }

    public function scopeBySala($query, $sala)
    {
        if ($sala) {
            return $query->where('sala', $sala);
        }
        return $query;
    }

    public function scopeByRangoFecha($query, $desde, $hasta)
    {
        if ($desde && $hasta) {
            return $query->whereBetween('inicio', [$desde, $hasta]);
        }
        return $query;
    }

    public function validarSolapamiento($excluirId = null)
    {
        $query = self::where('sala', $this->sala)
                    ->where(function ($q) {
                        $q->whereBetween('inicio', [$this->inicio, $this->fin])
                          ->orWhereBetween('fin', [$this->inicio, $this->fin])
                          ->orWhere(function ($q2) {
                              $q2->where('inicio', '<=', $this->inicio)
                                 ->where('fin', '>=', $this->fin);
                          });
                    });

        if ($excluirId) {
            $query->where('id', '!=', $excluirId);
        }

        return $query->exists();
    }
}
