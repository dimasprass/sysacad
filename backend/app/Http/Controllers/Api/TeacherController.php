<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class TeacherController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Teacher::with('user');
        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('nip', 'like', "%{$search}%")
                    ->orWhere('full_name', 'like', "%{$search}%")
                    ->orWhereHas('user', fn ($u) => $u->where('email', 'like', "%{$search}%"));
            });
        }
        $teachers = $query->orderBy('full_name')->paginate($request->get('per_page', 15));
        return response()->json($teachers);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nip' => 'required|string|max:30|unique:teachers,nip',
            'full_name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8|confirmed',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
        ]);
        $user = User::create([
            'name' => $validated['full_name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => 'teacher',
        ]);
        $teacher = Teacher::create([
            'user_id' => $user->id,
            'nip' => $validated['nip'],
            'full_name' => $validated['full_name'],
            'phone' => $validated['phone'] ?? null,
            'address' => $validated['address'] ?? null,
        ]);
        $teacher->load('user');
        return response()->json($teacher, 201);
    }

    public function show(Teacher $teacher): JsonResponse
    {
        $teacher->load('user', 'lessons');
        return response()->json($teacher);
    }

    public function update(Request $request, Teacher $teacher): JsonResponse
    {
        $validated = $request->validate([
            'nip' => 'sometimes|string|max:30|unique:teachers,nip,' . $teacher->id,
            'full_name' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|unique:users,email,' . $teacher->user_id,
            'password' => 'nullable|string|min:8|confirmed',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
        ]);
        if (! empty($validated['full_name'])) {
            $teacher->user->update(['name' => $validated['full_name']]);
        }
        if (! empty($validated['email'])) {
            $teacher->user->update(['email' => $validated['email']]);
        }
        if (! empty($validated['password'])) {
            $teacher->user->update(['password' => Hash::make($validated['password'])]);
        }
        $teacher->update([
            'nip' => $validated['nip'] ?? $teacher->nip,
            'full_name' => $validated['full_name'] ?? $teacher->full_name,
            'phone' => $validated['phone'] ?? $teacher->phone,
            'address' => $validated['address'] ?? $teacher->address,
        ]);
        $teacher->load('user');
        return response()->json($teacher);
    }

    public function destroy(Teacher $teacher): JsonResponse
    {
        $teacher->user->delete();
        return response()->json(['message' => 'Teacher deleted'], 200);
    }
}
