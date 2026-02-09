<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Lesson;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LessonController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Lesson::with('teacher');
        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('code', 'like', "%{$search}%")
                    ->orWhere('name', 'like', "%{$search}%");
            });
        }
        $lessons = $query->orderBy('code')->paginate($request->get('per_page', 15));
        return response()->json($lessons);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'code' => 'required|string|max:20|unique:lessons,code',
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'teacher_id' => 'nullable|exists:teachers,id',
        ]);
        $lesson = Lesson::create($validated);
        $lesson->load('teacher');
        return response()->json($lesson, 201);
    }

    public function show(Lesson $lesson): JsonResponse
    {
        $lesson->load('teacher', 'assignments');
        return response()->json($lesson);
    }

    public function update(Request $request, Lesson $lesson): JsonResponse
    {
        $validated = $request->validate([
            'code' => 'sometimes|string|max:20|unique:lessons,code,' . $lesson->id,
            'name' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'teacher_id' => 'nullable|exists:teachers,id',
        ]);
        $lesson->update($validated);
        $lesson->load('teacher');
        return response()->json($lesson);
    }

    public function destroy(Lesson $lesson): JsonResponse
    {
        $lesson->delete();
        return response()->json(['message' => 'Lesson deleted'], 200);
    }
}
