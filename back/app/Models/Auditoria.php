<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Auditoria extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'tabla',
        'registro_id',
        'accion'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
