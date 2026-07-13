<?php

namespace App\Http\Controllers;

use App\Models\Buffer;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BufferController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Buffer/Index', [
            'buffers' => Buffer::paginate(20)
                ->through(fn ($b) => [
                    'id'           => $b->id,
                    'name'         => $b->name,
                    'poi_type'     => $b->poi_type,
                    'radius_meter' => $b->radius_meter,
                    'description'  => $b->description,
                    'is_active'    => $b->is_active,
                    'color'        => $b->color,
                ]),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Buffer/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'         => 'required|string|max:255',
            'poi_type'     => 'required|string|max:100',
            'radius_meter' => 'required|integer|min:1',
            'description'  => 'nullable|string',
            'is_active'    => 'boolean',
            'color'        => 'nullable|string|max:20',
        ]);

        $validated['user_id'] = auth()->id();

        $buffer = Buffer::create($validated);

        return redirect()->route('buffer.show', $buffer)->with('message', 'Buffer zone created successfully.');
    }

    public function show(Buffer $buffer): Response
    {
        return Inertia::render('Buffer/Show', [
            'buffer' => [
                'id'           => $buffer->id,
                'name'         => $buffer->name,
                'poi_type'     => $buffer->poi_type,
                'radius_meter' => $buffer->radius_meter,
                'description'  => $buffer->description,
                'is_active'    => $buffer->is_active,
                'color'        => $buffer->color,
            ],
        ]);
    }

    public function edit(Buffer $buffer): Response
    {
        return Inertia::render('Buffer/Edit', [
            'buffer' => $buffer,
        ]);
    }

    public function update(Request $request, Buffer $buffer)
    {
        $validated = $request->validate([
            'name'         => 'required|string|max:255',
            'poi_type'     => 'required|string|max:100',
            'radius_meter' => 'required|integer|min:1',
            'description'  => 'nullable|string',
            'is_active'    => 'boolean',
            'color'        => 'nullable|string|max:20',
        ]);

        $buffer->update($validated);

        return redirect()->route('buffer.show', $buffer)->with('message', 'Buffer zone updated successfully.');
    }

    public function destroy(Buffer $buffer)
    {
        $buffer->delete();

        return redirect()->route('buffer.index')->with('message', 'Buffer zone deleted successfully.');
    }
}
