<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AssignmentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Assignment::with('lesson');
        if ($request->has('lesson_id')) {
            $query->where('lesson_id', $request->lesson_id);
        }
        if ($request->has('search') && $request->search) {
            $query->where('title', 'like', '%' . $request->search . '%');
        }
        $assignments = $query->orderBy('due_at', 'desc')->paginate($request->get('per_page', 15));
        return response()->json($assignments);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'lesson_id' => 'required|exists:lessons,id',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'instructions' => 'nullable|string',
            'due_at' => 'nullable|date',
            'max_score' => 'nullable|integer|min:0|max:1000',
        ]);
        $validated['max_score'] = $validated['max_score'] ?? 100;
        $assignment = Assignment::create($validated);
        $assignment->load('lesson');
        return response()->json($assignment, 201);
    }

    public function show(Assignment $assignment): JsonResponse
    {
        $assignment->load('lesson.teacher', 'submissions.student');
        return response()->json($assignment);
    }

    public function update(Request $request, Assignment $assignment): JsonResponse
    {
        $validated = $request->validate([
            'lesson_id' => 'sometimes|exists:lessons,id',
            'title' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'instructions' => 'nullable|string',
            'due_at' => 'nullable|date',
            'max_score' => 'nullable|integer|min:0|max:1000',
        ]);
        $assignment->update($validated);
        $assignment->load('lesson');
        return response()->json($assignment);
    }

    public function destroy(Assignment $assignment): JsonResponse
    {
        $assignment->delete();
        return response()->json(['message' => 'Assignment deleted'], 200);
    }

    public function submit(Request $request, Assignment $assignment): JsonResponse
    {
        $user = $request->user();
        $student = $user->student;
        if (! $student) {
            return response()->json(['message' => 'Only students can submit assignments'], 403);
        }
        $validated = $request->validate([
            'content' => 'required|string',
            'attachment_path' => 'nullable|string',
        ]);
        $submission = AssignmentSubmission::updateOrCreate(
            [
                'assignment_id' => $assignment->id,
                'student_id' => $student->id,
            ],
            [
                'content' => $validated['content'],
                'attachment_path' => $validated['attachment_path'] ?? null,
                'submitted_at' => now(),
            ]
        );
        $submission->load('assignment', 'student');
        return response()->json($submission, 201);
    }

    public function grade(Request $request, Assignment $assignment, AssignmentSubmission $submission): JsonResponse
    {
        $validated = $request->validate([
            'score' => 'required|integer|min:0|max:' . $assignment->max_score,
        ]);
        $submission->update(['score' => $validated['score']]);
        $submission->load('student');
        return response()->json($submission);
    }
}
