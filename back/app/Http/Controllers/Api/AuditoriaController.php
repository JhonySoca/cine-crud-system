<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Auditoria;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class AuditoriaController extends Controller
{
    public function __construct()
    {
        $this->middleware('auth.jwt');
    }


    public function index(Request $request)
    {
        $query = Auditoria::with('user');


        if ($request->tabla) {
            $query->where('tabla', $request->tabla);
        }

        if ($request->registro_id) {
            $query->where('registro_id', $request->registro_id);
        }

        if ($request->accion) {
            $query->where('accion', $request->accion);
        }

        if ($request->user_id) {
            $query->where('user_id', $request->user_id);
        }


        $query->orderBy('created_at', 'desc');


        $pageSize = $request->pageSize ?? 15;
        $auditorias = $query->paginate($pageSize);

        return response()->json([
            'success' => true,
            'data' => $auditorias->items(),
            'pagination' => [
                'current_page' => $auditorias->currentPage(),
                'total_pages' => $auditorias->lastPage(),
                'per_page' => $auditorias->perPage(),
                'total' => $auditorias->total()
            ]
        ], 200);
    }


    public function show($id)
    {
        $auditoria = Auditoria::with('user')->find($id);

        if (!$auditoria) {
            return response()->json([
                'success' => false,
                'message' => 'Auditoría no encontrada'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $auditoria
        ], 200);
    }


    public function historialRegistro($tabla, $registro_id)
    {
        $auditorias = Auditoria::with('user')
                              ->where('tabla', $tabla)
                              ->where('registro_id', $registro_id)
                              ->orderBy('created_at', 'desc')
                              ->get();

        return response()->json([
            'success' => true,
            'data' => $auditorias,
            'total' => $auditorias->count()
        ], 200);
    }

    
}
