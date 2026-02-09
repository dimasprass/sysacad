<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Student;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class StudentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Student::with('user');
        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('nis', 'like', "%{$search}%")
                    ->orWhere('full_name', 'like', "%{$search}%")
                    ->orWhere('class', 'like', "%{$search}%")
                    ->orWhereHas('user', fn ($u) => $u->where('email', 'like', "%{$search}%"));
            });
        }
        $students = $query->orderBy('full_name')->paginate($request->get('per_page', 15));
        return response()->json($students);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nis' => 'required|string|max:30|unique:students,nis',
            'full_name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8|confirmed',
            'class' => 'nullable|string|max:50',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
        ]);
        $user = User::create([
            'name' => $validated['full_name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => 'student',
        ]);
        $student = Student::create([
            'user_id' => $user->id,
            'nis' => $validated['nis'],
            'full_name' => $validated['full_name'],
            'class' => $validated['class'] ?? null,
            'phone' => $validated['phone'] ?? null,
            'address' => $validated['address'] ?? null,
        ]);
        $student->load('user');
        return response()->json($student, 201);
    }

    public function show(Student $student): JsonResponse
    {
        $student->load('user');
        return response()->json($student);
    }

    public function update(Request $request, Student $student): JsonResponse
    {
        $validated = $request->validate([
            'nis' => 'sometimes|string|max:30|unique:students,nis,' . $student->id,
            'full_name' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|unique:users,email,' . $student->user_id,
            'password' => 'nullable|string|min:8|confirmed',
            'class' => 'nullable|string|max:50',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
        ]);
        if (! empty($validated['full_name'])) {
            $student->user->update(['name' => $validated['full_name']]);
        }
        if (! empty($validated['email'])) {
            $student->user->update(['email' => $validated['email']]);
        }
        if (! empty($validated['password'])) {
            $student->user->update(['password' => Hash::make($validated['password'])]);
        }
        $student->update([
            'nis' => $validated['nis'] ?? $student->nis,
            'full_name' => $validated['full_name'] ?? $student->full_name,
            'class' => $validated['class'] ?? $student->class,
            'phone' => $validated['phone'] ?? $student->phone,
            'address' => $validated['address'] ?? $student->address,
        ]);
        $student->load('user');
        return response()->json($student);
    }

    public function destroy(Student $student): JsonResponse
    {
        $student->user->delete();
        return response()->json(['message' => 'Student deleted'], 200);
    }
}
