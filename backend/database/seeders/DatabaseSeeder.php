<?php

namespace Database\Seeders;

use App\Models\Lesson;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::create([
            'name' => 'Admin',
            'email' => 'admin@siakad.test',
            'password' => Hash::make('password'),
            'role' => 'admin',
        ]);

        $teacherUser = User::create([
            'name' => 'Budi Santoso',
            'email' => 'teacher@siakad.test',
            'password' => Hash::make('password'),
            'role' => 'teacher',
        ]);
        $teacher = Teacher::create([
            'user_id' => $teacherUser->id,
            'nip' => '001',
            'full_name' => 'Budi Santoso',
            'phone' => '08123456789',
        ]);

        $studentUser = User::create([
            'name' => 'Ani Wijaya',
            'email' => 'student@siakad.test',
            'password' => Hash::make('password'),
            'role' => 'student',
        ]);
        $student = Student::create([
            'user_id' => $studentUser->id,
            'nis' => '1001',
            'full_name' => 'Ani Wijaya',
            'class' => 'X-A',
        ]);

        Lesson::create([
            'code' => 'MAT-10',
            'name' => 'Mathematics',
            'description' => 'Basic mathematics for grade 10',
            'teacher_id' => $teacher->id,
        ]);
        Lesson::create([
            'code' => 'ENG-10',
            'name' => 'English',
            'description' => 'English language',
            'teacher_id' => $teacher->id,
        ]);
    }
}
