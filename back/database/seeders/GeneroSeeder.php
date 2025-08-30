<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Genero;

class GeneroSeeder extends Seeder
{
    public function run(): void
    {
        $generos = [
            'Acción',
            'Drama',
            'Comedia',
            'Terror',
            'Ciencia Ficción'
        ];

        foreach ($generos as $genero) {
            Genero::create(['nombre' => $genero]);
        }
    }
}
