<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Pelicula;

class PeliculaSeeder extends Seeder
{
    public function run(): void
    {
        $peliculas = [
            [
                'titulo' => 'Avengers: Endgame',
                'sinopsis' => 'Los Vengadores se unen para derrotar a Thanos.',
                'duracion_min' => 180,
                'clasificacion' => 'PG-13',
                'estado' => 'activo',
                'fecha_estreno' => '2019-04-26',
                'generos' => [1, 5] 
            ],
            [
                'titulo' => 'Parasitos',
                'sinopsis' => 'Una familia pobre se infiltra en la vida de una familia rica.',
                'duracion_min' => 132,
                'clasificacion' => 'R',
                'estado' => 'activo',
                'fecha_estreno' => '2019-05-30',
                'generos' => [2, 4]
            ],
            [
                'titulo' => 'Toy Story 4',
                'sinopsis' => 'Woody y sus amigos viven nuevas aventuras.',
                'duracion_min' => 100,
                'clasificacion' => 'G',
                'estado' => 'activo',
                'fecha_estreno' => '2019-06-21',
                'generos' => [3]
            ]
        ];

        foreach ($peliculas as $peliculaData) {
            $generos = $peliculaData['generos'];
            unset($peliculaData['generos']);

            $pelicula = Pelicula::create(array_merge($peliculaData, [
                'created_by' => 1
            ]));

            $pelicula->generos()->attach($generos);
        }
    }
}
