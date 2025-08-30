<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Turno;

class TurnoSeeder extends Seeder
{
    public function run(): void
    {
        $turnos = [
            [
                'pelicula_id' => 1,
                'sala' => 'Sala 1',
                'inicio' => '2024-12-01 18:00:00',
                'fin' => '2024-12-01 21:00:00',
                'precio' => 12.50,
                'idioma' => 'doblado',
                'formato' => '2D',
                'aforo' => 150,
                'estado' => 'activo'
            ],
            [
                'pelicula_id' => 2,
                'sala' => 'Sala 2',
                'inicio' => '2024-12-01 19:00:00',
                'fin' => '2024-12-01 21:15:00',
                'precio' => 15.00,
                'idioma' => 'subtitulado',
                'formato' => '2D',
                'aforo' => 100,
                'estado' => 'activo'
            ],
            [
                'pelicula_id' => 3,
                'sala' => 'Sala 1',
                'inicio' => '2024-12-01 15:00:00',
                'fin' => '2024-12-01 16:45:00',
                'precio' => 10.00,
                'idioma' => 'doblado',
                'formato' => '3D',
                'aforo' => 150,
                'estado' => 'activo'
            ],
            [
                'pelicula_id' => 1,
                'sala' => 'Sala 3',
                'inicio' => '2024-12-01 20:00:00',
                'fin' => '2024-12-01 23:00:00',
                'precio' => 14.00,
                'idioma' => 'subtitulado',
                'formato' => '3D',
                'aforo' => 80,
                'estado' => 'activo'
            ]
        ];

        foreach ($turnos as $turno) {
            Turno::create(array_merge($turno, [
                'created_by' => 1
            ]));
        }
    }
}
