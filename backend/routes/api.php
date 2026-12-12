<?php

use App\Http\Controllers\Api\{AuthController, CompanyController, JobListingController, JobApplicationController};
use App\Models\Category;
use Illuminate\Support\Facades\Route;

// Public
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::get('/jobs', [JobListingController::class, 'index']);
Route::get('/jobs/{job}', [JobListingController::class, 'show']);
Route::get('/categories', fn () => Category::orderBy('name')->get());

// Logged in
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::middleware('role:employer')->group(function () {
        Route::get('/company', [CompanyController::class, 'show']);
        Route::post('/company', [CompanyController::class, 'upsert']);
        Route::get('/employer/jobs', [JobListingController::class, 'myJobs']);
        Route::post('/jobs', [JobListingController::class, 'store']);
        Route::put('/jobs/{job}', [JobListingController::class, 'update']);
        Route::delete('/jobs/{job}', [JobListingController::class, 'destroy']);
        Route::get('/jobs/{job}/applications', [JobApplicationController::class, 'forJob']);
        Route::patch('/applications/{application}/status', [JobApplicationController::class, 'updateStatus']);
        Route::get('/applications/{application}/resume', [JobApplicationController::class, 'resume']);
    });

    Route::middleware('role:candidate')->group(function () {
        Route::post('/jobs/{job}/apply', [JobApplicationController::class, 'store']);
        Route::get('/my-applications', [JobApplicationController::class, 'mine']);
    });
});