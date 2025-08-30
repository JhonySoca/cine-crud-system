<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PeliculaController;
use App\Http\Controllers\Api\TurnoController;
use App\Http\Controllers\Api\GeneroController;
use App\Http\Controllers\Api\AuditoriaController;


Route::post('/login', [AuthController::class, 'login']);
Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth.jwt');
Route::get('/me', [AuthController::class, 'me'])->middleware('auth.jwt');


Route::middleware('auth.jwt')->group(function () {


    Route::get('/peliculas', [PeliculaController::class, 'index']);
    Route::post('/peliculas', [PeliculaController::class, 'store']);
    Route::get('/peliculas/{id}', [PeliculaController::class, 'show']);
    Route::put('/peliculas/{id}', [PeliculaController::class, 'update']);
    Route::patch('/peliculas/{id}', [PeliculaController::class, 'update']);
    Route::delete('/peliculas/{id}', [PeliculaController::class, 'destroy']);


    Route::get('/turnos', [TurnoController::class, 'index']);
    Route::post('/turnos', [TurnoController::class, 'store']);
    Route::get('/turnos/{id}', [TurnoController::class, 'show']);
    Route::put('/turnos/{id}', [TurnoController::class, 'update']);
    Route::patch('/turnos/{id}', [TurnoController::class, 'update']);
    Route::delete('/turnos/{id}', [TurnoController::class, 'destroy']);


    Route::get('/generos', [GeneroController::class, 'index']);
    Route::post('/generos', [GeneroController::class, 'store']);
    Route::get('/generos/{id}', [GeneroController::class, 'show']);
    Route::put('/generos/{id}', [GeneroController::class, 'update']);
    Route::patch('/generos/{id}', [GeneroController::class, 'update']);
    Route::delete('/generos/{id}', [GeneroController::class, 'destroy']);


    Route::get('/auditorias', [AuditoriaController::class, 'index']);
    Route::get('/auditorias/{id}', [AuditoriaController::class, 'show']);
    Route::get('/auditorias/tabla/{tabla}/{registro_id}', [AuditoriaController::class, 'historialRegistro']);

});


Route::middleware('auth.jwt')->post('/peliculas/{id}/turnos:bulkCreate', function() {
    return response()->json([
        'success' => false,
        'message' => 'Funcionalidad no implementada - opcional'
    ], 501);
});
