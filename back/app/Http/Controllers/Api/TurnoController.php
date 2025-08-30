<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Turno;
use App\Models\Pelicula;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class TurnoController extends Controller
{
    public function __construct()
    {
        $this->middleware('auth.jwt');
    }


    public function index(Request $request)
    {
        $query = Turno::with('pelicula');


        $query->byPelicula($request->peliculaId)
              ->bySala($request->sala)
              ->byRangoFecha($request->desde, $request->hasta);

        $turnos = $query->get();

        return response()->json([
            'success' => true,
            'data' => $turnos
        ], 200);
    }


    public function store(Request $request)
    {
        $request->validate([
            'pelicula_id' => 'required|exists:peliculas,id',
            'sala' => 'required|string|max:50',
            'inicio' => 'required|date_format:Y-m-d H:i:s',
            'fin' => 'required|date_format:Y-m-d H:i:s|after:inicio',
            'precio' => 'required|numeric|min:0',
            'idioma' => 'required|in:doblado,subtitulado',
            'formato' => 'required|in:2D,3D',
            'aforo' => 'required|integer|min:1',
            'estado' => 'required|in:activo,inactivo'
        ]);

        try {

            $turno = new Turno($request->all());


            $pelicula = Pelicula::find($request->pelicula_id);
            $inicioCarbon = \Carbon\Carbon::createFromFormat('Y-m-d H:i:s', $request->inicio);
            $finCarbon = \Carbon\Carbon::createFromFormat('Y-m-d H:i:s', $request->fin);
            $duracionTurno = $inicioCarbon->diffInMinutes($finCarbon);



            if (($duracionTurno + 1) < $pelicula->duracion_min) {
                return response()->json([
                    'success' => false,
                    'message' => 'La duración del turno es menor a la duración de la película',
                    'details' => "Duración película: {$pelicula->duracion_min} min, Duración turno: {$duracionTurno} min"
                ], 422);
            }


            if ($turno->validarSolapamiento()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Ya existe un turno que se solapa en la misma sala en ese horario'
                ], 400);
            }


            $turnoCreado = Turno::create([
                'pelicula_id' => $request->pelicula_id,
                'sala' => $request->sala,
                'inicio' => $request->inicio,
                'fin' => $request->fin,
                'precio' => $request->precio,
                'idioma' => $request->idioma,
                'formato' => $request->formato,
                'aforo' => $request->aforo,
                'estado' => $request->estado,
                'created_by' => Auth::id()
            ]);

            $turnoCreado->load('pelicula');

            return response()->json([
                'success' => true,
                'message' => 'Turno creado exitosamente',
                'data' => $turnoCreado
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al crear turno',
                'details' => $e->getMessage()
            ], 500);
        }
    }


    public function show($id)
    {
        $turno = Turno::with('pelicula')->find($id);

        if (!$turno) {
            return response()->json([
                'success' => false,
                'message' => 'Turno no encontrado'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $turno
        ], 200);
    }


    public function update(Request $request, $id)
    {
        $turno = Turno::find($id);

        if (!$turno) {
            return response()->json([
                'success' => false,
                'message' => 'Turno no encontrado'
            ], 404);
        }

        $request->validate([
            'pelicula_id' => 'required|exists:peliculas,id',
            'sala' => 'required|string|max:50',
            'inicio' => 'required|date_format:Y-m-d H:i:s',
            'fin' => 'required|date_format:Y-m-d H:i:s|after:inicio',
            'precio' => 'required|numeric|min:0',
            'idioma' => 'required|in:doblado,subtitulado',
            'formato' => 'required|in:2D,3D',
            'aforo' => 'required|integer|min:1',
            'estado' => 'required|in:activo,inactivo'
        ]);

        try {

            $turnoTemp = new Turno($request->all());


            $pelicula = Pelicula::find($request->pelicula_id);
            $inicioCarbon = \Carbon\Carbon::createFromFormat('Y-m-d H:i:s', $request->inicio);
            $finCarbon = \Carbon\Carbon::createFromFormat('Y-m-d H:i:s', $request->fin);
            $duracionTurno = $inicioCarbon->diffInMinutes($finCarbon);


            if (($duracionTurno + 1) < $pelicula->duracion_min) {
                return response()->json([
                    'success' => false,
                    'message' => 'La duración del turno es menor a la duración de la película',
                    'details' => "Duración película: {$pelicula->duracion_min} min, Duración turno: {$duracionTurno} min"
                ], 422);
            }


            if ($turnoTemp->validarSolapamiento($id)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Ya existe un turno que se solapa en la misma sala en ese horario'
                ], 400);
            }


            $turno->update([
                'pelicula_id' => $request->pelicula_id,
                'sala' => $request->sala,
                'inicio' => $request->inicio,
                'fin' => $request->fin,
                'precio' => $request->precio,
                'idioma' => $request->idioma,
                'formato' => $request->formato,
                'aforo' => $request->aforo,
                'estado' => $request->estado,
                'updated_by' => Auth::id()
            ]);

            $turno->load('pelicula');

            return response()->json([
                'success' => true,
                'message' => 'Turno actualizado exitosamente',
                'data' => $turno
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar turno',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    public function destroy($id)
    {
        $turno = Turno::find($id);

        if (!$turno) {
            return response()->json([
                'success' => false,
                'message' => 'Turno no encontrado'
            ], 404);
        }

        try {
           
            $turno->delete();

            return response()->json([
                'success' => true,
                'message' => 'Turno eliminado exitosamente'
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al eliminar turno',
                'details' => $e->getMessage()
            ], 500);
        }
    }
}
