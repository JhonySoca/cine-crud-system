<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Genero;
use Illuminate\Http\Request;

class GeneroController extends Controller
{
    public function __construct()
    {
        $this->middleware('auth.jwt');
    }


    public function index()
    {
        $generos = Genero::all();

        return response()->json([
            'success' => true,
            'data' => $generos
        ], 200);
    }


    public function store(Request $request)
    {
        $request->validate([
            'nombre' => 'required|string|max:100|unique:generos'
        ]);

        try {
            $genero = Genero::create([
                'nombre' => $request->nombre
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Género creado exitosamente',
                'data' => $genero
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al crear género',
                'details' => $e->getMessage()
            ], 500);
        }
    }


    public function show($id)
    {
        $genero = Genero::with('peliculas')->find($id);

        if (!$genero) {
            return response()->json([
                'success' => false,
                'message' => 'Género no encontrado'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $genero
        ], 200);
    }


    public function update(Request $request, $id)
    {
        $genero = Genero::find($id);

        if (!$genero) {
            return response()->json([
                'success' => false,
                'message' => 'Género no encontrado'
            ], 404);
        }

        $request->validate([
            'nombre' => 'required|string|max:100|unique:generos,nombre,' . $id
        ]);

        try {
            $genero->update([
                'nombre' => $request->nombre
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Género actualizado exitosamente',
                'data' => $genero
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar género',
                'details' => $e->getMessage()
            ], 500);
        }
    }


    public function destroy($id)
    {
        $genero = Genero::find($id);

        if (!$genero) {
            return response()->json([
                'success' => false,
                'message' => 'Género no encontrado'
            ], 404);
        }


        if ($genero->peliculas()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'No se puede eliminar un género que tiene películas asociadas'
            ], 409);
        }

        try {
            
            $genero->delete();

            return response()->json([
                'success' => true,
                'message' => 'Género eliminado exitosamente'
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al eliminar género',
                'details' => $e->getMessage()
            ], 500);
        }
    }
}
