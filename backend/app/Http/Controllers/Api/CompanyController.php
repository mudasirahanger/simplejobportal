<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Company;
use Illuminate\Http\Request;

class CompanyController extends Controller
{
    public function show(Request $request)
    {
        return response()->json($request->user()->company);
    }

    public function upsert(Request $request)
    {
        $data = $request->validate([
            'name'        => 'required|string|max:255',
            'website'     => 'nullable|url',
            'location'    => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'logo'        => 'nullable|image|max:2048',
        ]);

        if ($request->hasFile('logo')) {
            $data['logo'] = $request->file('logo')->store('logos', 'public');
        }

        $company = Company::updateOrCreate(['user_id' => $request->user()->id], $data);
        return response()->json($company);
    }
}
