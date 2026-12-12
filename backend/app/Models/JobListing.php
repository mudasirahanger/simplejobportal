<?php

namespace App\Models;

use App\Models\Concerns\FlushesApiCache;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

use Illuminate\Database\Eloquent\Model;

class JobListing extends Model
{
    //
    use HasUuids, FlushesApiCache;

    protected $fillable = ['company_id', 'category_id', 'title', 'slug', 'description',
        'location', 'type', 'salary_min', 'salary_max', 'status', 'deadline'];

    protected function casts(): array { return ['deadline' => 'date']; }

    // Generate a UUID for the 'uuid' column (NOT the primary key)
    public function uniqueIds(): array
    {
        return ['uuid'];
    }

    // Route model binding uses uuid: /jobs/{job} → WHERE uuid = ?
    public function getRouteKeyName(): string
    {
        return 'uuid';
    }

    public function company()      { return $this->belongsTo(Company::class); }
    public function category()     { return $this->belongsTo(Category::class); }
    public function applications() { return $this->hasMany(JobApplication::class); }
}
