<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Cache;
use App\Models\User;
use App\Services\JwtService;


class AuthController extends Controller
{

    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required|string'
        ]);


        $user = User::where('email', $request->input('email'))->first();
        if (!$user || !Hash::check($request->input('password'), $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Credenciales incorrectas'
            ], 401);
        }

        /** @var JwtService $jwt */
        $jwt = app(JwtService::class);
        $token = $jwt->createToken($user);

        $payload = $jwt->verify($token) ?? [];
        $expiresIn = isset($payload['exp']) ? max($payload['exp'] - time(), 0) : null;

        return response()->json([
            'success' => true,
            'message' => 'Login exitoso',
            'token_type' => 'Bearer',
            'access_token' => $token,
            'expires_in' => $expiresIn,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email
            ]
        ], 200);
    }


    public function me()
    {
        $user = Auth::user();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'No autenticado'
            ], 401);
        }

        return response()->json([
            'success' => true,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email
            ]
        ], 200);
    }


    public function logout(Request $request)
    {
        $authHeader = $request->header('Authorization');
        if (!$authHeader || !preg_match('/^Bearer\s+(.+)$/i', $authHeader, $m)) {
            return response()->json([
                'success' => false,
                'message' => 'Token no provisto'
            ], 400);
        }
        $token = $m[1];

        /** @var JwtService $jwt */
        $jwt = app(JwtService::class);
        $payload = $jwt->verify($token);
        if (!$payload || !isset($payload['jti'])) {
            return response()->json([
                'success' => false,
                'message' => 'Token inválido'
            ], 400);
        }

        $now = time();
        $ttl = isset($payload['exp']) ? max($payload['exp'] - $now, 0) : 0;
        
        Cache::put('jwt_blacklist:' . $payload['jti'], true, $ttl > 0 ? $ttl : 1);

        return response()->json([
            'success' => true,
            'message' => 'Logout exitoso (token revocado)'
        ], 200);
    }
}
