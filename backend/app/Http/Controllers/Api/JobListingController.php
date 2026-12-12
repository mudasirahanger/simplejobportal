<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\JobListing;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class JobListingController extends Controller
{
    // Public: list and search
    public function index(Request $request)
    {
        return JobListing::with(['company:id,name,logo,location', 'category:id,name'])
            ->where('status', 'open')
            ->when($request->search, fn ($q, $s) => $q->where(fn ($q) =>
                $q->where('title', 'like', "%$s%")->orWhere('description', 'like', "%$s%")))
            ->when($request->location, fn ($q, $l) => $q->where('location', 'like', "%$l%"))
            ->when($request->type, fn ($q, $t) => $q->where('type', $t))
            ->when($request->category, fn ($q, $c) => $q->where('category_id', $c))
            ->latest()
            ->paginate(10);
    }

    // Public: job details
    public function show(JobListing $job)
    {
        return $job->load('company', 'category');
    }

    // Employer: my posted jobs
    public function myJobs(Request $request)
    {
        $company = $request->user()->company;
        if (! $company) return response()->json([]);

        return $company->jobs()->withCount('applications')->latest()->get();
    }

    public function store(Request $request)
    {
        $company = $request->user()->company;
        abort_unless($company, 422, 'Please create your company profile first.');

        $data = $this->validateJob($request);
        $data['slug'] = Str::slug($data['title']) . '-' . Str::lower(Str::random(6));

        return response()->json($company->jobs()->create($data), 201);
    }

    public function update(Request $request, JobListing $job)
    {
        $this->authorizeOwner($request, $job);
        $job->update($this->validateJob($request));
        return $job;
    }

    public function destroy(Request $request, JobListing $job)
    {
        $this->authorizeOwner($request, $job);
        $job->delete();
        return response()->json(['message' => 'Job deleted']);
    }

    private function validateJob(Request $request, bool $updating = false): array
{
    // When updating, only validate the fields that were sent
    $required = $updating ? ['sometimes', 'required'] : ['required'];

    return $request->validate([
        'title'       => [...$required, 'string', 'max:255'],
        'description' => [...$required, 'string'],
        'location'    => [...$required, 'string', 'max:255'],
        'type'        => [...$required, 'in:full_time,part_time,contract,internship,remote'],
        'category_id' => ['nullable', 'exists:categories,id'],
        'salary_min'  => ['nullable', 'integer', 'min:0'],
        'salary_max'  => ['nullable', 'integer', 'min:0'],
        'deadline'    => ['nullable', 'date', 'after:today'],
        'status'      => ['sometimes', 'in:open,closed'],
    ]);
}

    private function authorizeOwner(Request $request, JobListing $job): void
    {
        abort_unless($job->company->user_id === $request->user()->id, 403, 'Not your job post.');
    }
}
