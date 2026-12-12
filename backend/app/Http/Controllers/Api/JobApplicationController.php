<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\JobApplication;
use App\Models\JobListing;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class JobApplicationController extends Controller
{
    // Candidate: apply
    public function store(Request $request, JobListing $job)
    {
        abort_if($job->status !== 'open', 422, 'This job is closed.');

        $request->validate([
            'cover_letter' => 'nullable|string|max:5000',
            'resume'       => 'required|file|mimes:pdf,doc,docx|max:5120',
        ]);

        if ($job->applications()->where('user_id', $request->user()->id)->exists()) {
            return response()->json(['message' => 'You already applied for this job.'], 422);
        }

        $path = $request->file('resume')->store('resumes'); // private disk, not public

        $application = $job->applications()->create([
            'user_id'      => $request->user()->id,
            'cover_letter' => $request->cover_letter,
            'resume_path'  => $path,
        ]);

        return response()->json($application, 201);
    }

    // Candidate: my applications
    public function mine(Request $request)
    {
        return $request->user()->applications()
            ->with('job:id,uuid,title,slug,location,company_id', 'job.company:id,name,logo')
            ->latest()->get();
    }

    // Employer: applicants for one job
    public function forJob(Request $request, JobListing $job)
    {
        abort_unless($job->company->user_id === $request->user()->id, 403);
        return $job->applications()->with('user:id,name,email')->latest()->get();
    }

    // Employer: change status
    public function updateStatus(Request $request, JobApplication $application)
    {
        abort_unless($application->job->company->user_id === $request->user()->id, 403);
        $request->validate(['status' => 'required|in:pending,reviewed,shortlisted,rejected']);
        $application->update(['status' => $request->status]);
        return $application;
    }

    // Employer: download resume
    public function resume(Request $request, JobApplication $application)
    {
        abort_unless($application->job->company->user_id === $request->user()->id, 403);
        return Storage::download($application->resume_path);
    }
}