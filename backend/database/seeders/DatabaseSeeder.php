<?php

namespace Database\Seeders;

use App\Models\{Category, User};
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;


class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
   public function run(): void
{
    foreach (['IT & Software', 'Marketing', 'Sales', 'Finance', 'Design', 'Customer Support'] as $name) {
        Category::create(['name' => $name, 'slug' => Str::slug($name)]);
    }

    $employer = User::create(['name' => 'Acme HR', 'email' => 'employer@test.com',
        'password' => 'password', 'role' => 'employer']);

    $company = $employer->company()->create(['name' => 'Acme Tech', 'location' => 'Srinagar',
        'description' => 'A software company.']);

    foreach (['Laravel Developer', 'React Developer', 'SEO Executive'] as $i => $title) {
        $company->jobs()->create([
            'title' => $title, 'slug' => Str::slug($title) . '-' . ($i + 1),
            'description' => "We are hiring a $title.", 'location' => 'Srinagar',
            'type' => 'full_time', 'category_id' => 1, 'salary_min' => 30000, 'salary_max' => 60000,
        ]);
    }

    User::create(['name' => 'Test Candidate', 'email' => 'candidate@test.com',
        'password' => 'password', 'role' => 'candidate']);
}
}
