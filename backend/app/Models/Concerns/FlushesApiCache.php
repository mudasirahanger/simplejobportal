<?php

namespace App\Models\Concerns;

use Illuminate\Support\Facades\Cache;

trait FlushesApiCache
{
    protected static function bootFlushesApiCache(): void
    {
        static::saved(fn () => Cache::tags(['api'])->flush());
        static::deleted(fn () => Cache::tags(['api'])->flush());
    }
}