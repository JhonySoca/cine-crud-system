<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Auth;
use App\Services\JwtService;
use App\Models\User;

class JwtAuth
{
    public function handle(Request $request, Closure $next)
    {
        $authHeader = $request->header('Authorization');
        if (!$authHeader || !preg_match('/^Bearer\s+(.+)$/i', $authHeader, $m)) {
            return response()->json([
                'success' => false,
                'message' => 'No autenticado'
            ], 401);
        }
        $token = $m[1];

        /** @var JwtService $jwt */
        $jwt = app(JwtService::class);
        $payload = $jwt->verify($token);
        if (!$payload || !isset($payload['sub'], $payload['jti'])) {
            return response()->json([
                'success' => false,
                'message' => 'Token inválido'
            ], 401);
        }

        if (Cache::get('jwt_blacklist:' . $payload['jti'])) {
            return response()->json([
                'success' => false,
                'message' => 'Token revocado'
            ], 401);
        }

        $userId = (int) $payload['sub'];
        $user = User::find($userId);
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Usuario no encontrado'
            ], 401);
        }

        Auth::setUser($user);

        return $next($request);
    }
}
