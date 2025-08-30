<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Pelicula;
use App\Models\Genero;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class PeliculaController extends Controller
{
    public function __construct()
    {
        $this->middleware('auth.jwt');
    }

   
    public function index(Request $request)
    {
        $query = Pelicula::with('generos');


        $query->search($request->search)
              ->byEstado($request->estado)
              ->byGenero($request->genero);


        $pageSize = $request->pageSize ?? 10;
        $peliculas = $query->paginate($pageSize);

        return response()->json([
            'success' => true,
            'data' => $peliculas->items(),
            'pagination' => [
                'current_page' => $peliculas->currentPage(),
                'total_pages' => $peliculas->lastPage(),
                'per_page' => $peliculas->perPage(),
                'total' => $peliculas->total()
            ]
        ], 200);
    }


    public function store(Request $request)
    {
        $request->validate([
            'titulo' => 'required|string|max:255|unique:peliculas',
            'sinopsis' => 'nullable|string',
            'duracion_min' => 'required|integer|min:1',
            'clasificacion' => 'required|string|max:10',
            'estado' => 'required|in:activo,inactivo',
            'fecha_estreno' => 'required|date',
            'generos' => 'required|array',
            'generos.*' => 'exists:generos,id'
        ]);

        try {
            $pelicula = Pelicula::create([
                'titulo' => $request->titulo,
                'sinopsis' => $request->sinopsis,
                'duracion_min' => $request->duracion_min,
                'clasificacion' => $request->clasificacion,
                'estado' => $request->estado,
                'fecha_estreno' => $request->fecha_estreno,
                'created_by' => Auth::id()
            ]);


            $pelicula->generos()->attach($request->generos);


            $pelicula->load('generos');

            return response()->json([
                'success' => true,
                'message' => 'Película creada exitosamente',
                'data' => $pelicula
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al crear película',
                'details' => $e->getMessage()
            ], 500);
        }
    }


    public function show($id)
    {
        $pelicula = Pelicula::with(['generos', 'turnos'])->find($id);

        if (!$pelicula) {
            return response()->json([
                'success' => false,
                'message' => 'Película no encontrada'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $pelicula
        ], 200);
    }


    public function update(Request $request, $id)
    {
        $pelicula = Pelicula::find($id);

        if (!$pelicula) {
            return response()->json([
                'success' => false,
                'message' => 'Película no encontrada'
            ], 404);
        }

        $request->validate([
            'titulo' => ['required', 'string', 'max:255', Rule::unique('peliculas')->ignore($id)],
            'sinopsis' => 'nullable|string',
            'duracion_min' => 'required|integer|min:1',
            'clasificacion' => 'required|string|max:10',
            'estado' => 'required|in:activo,inactivo',
            'fecha_estreno' => 'required|date',
            'generos' => 'required|array',
            'generos.*' => 'exists:generos,id'
        ]);

        try {
            $pelicula->update([
                'titulo' => $request->titulo,
                'sinopsis' => $request->sinopsis,
                'duracion_min' => $request->duracion_min,
                'clasificacion' => $request->clasificacion,
                'estado' => $request->estado,
                'fecha_estreno' => $request->fecha_estreno,
                'updated_by' => Auth::id()
            ]);


            $pelicula->generos()->sync($request->generos);

            $pelicula->load('generos');

            return response()->json([
                'success' => true,
                'message' => 'Película actualizada exitosamente',
                'data' => $pelicula
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar película',
                'details' => $e->getMessage()
            ], 500);
        }
    }


    public function destroy($id)
    {
        $pelicula = Pelicula::find($id);

        if (!$pelicula) {
            return response()->json([
                'success' => false,
                'message' => 'Película no encontrada'
            ], 404);
        }


        if ($pelicula->turnos()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'No se puede eliminar una película con turnos asignados'
            ], 409);
        }

        try {

            $pelicula->delete();

            return response()->json([
                'success' => true,
                'message' => 'Película eliminada exitosamente'
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al eliminar película',
                'details' => $e->getMessage()
            ], 500);
        }
    }
}
