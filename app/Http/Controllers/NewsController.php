<?php

namespace App\Http\Controllers;

use App\Models\News;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NewsController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('News/Index', [
            'news' => News::with('user')
                ->orderBy('published_at', 'desc')
                ->paginate(15)
                ->through(fn ($n) => [
                    'id' => $n->id,
                    'title' => $n->title,
                    'slug' => $n->slug,
                    'content' => substr($n->content, 0, 150) . '...',
                    'category' => $n->category,
                    'image_url' => $n->image_url,
                    'views' => $n->views,
                    'is_published' => $n->is_published,
                    'published_at' => $n->published_at?->format('Y-m-d H:i'),
                    'user' => $n->user ? ['id' => $n->user->id, 'name' => $n->user->name] : null,
                ]),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('News/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'category' => 'nullable|string|max:100',
            'image_url' => 'nullable|string|url',
            'is_published' => 'boolean',
            'published_at' => 'nullable|date',
        ]);

        $validated['user_id'] = auth()->id();
        $validated['slug'] = str()->slug($request->title);

        $news = News::create($validated);

        return redirect()->route('dashboard')->with('success', 'News created successfully.');
    }

    public function show(News $news): Response
    {
        $news->load('user');
        $news->increment('views');

        return Inertia::render('News/Show', [
            'news' => [
                'id' => $news->id,
                'title' => $news->title,
                'content' => $news->content,
                'slug' => $news->slug,
                'category' => $news->category,
                'image_url' => $news->image_url,
                'views' => $news->views,
                'is_published' => $news->is_published,
                'published_at' => $news->published_at?->format('Y-m-d H:i'),
                'user' => $news->user ? ['id' => $news->user->id, 'name' => $news->user->name] : null,
            ],
        ]);
    }

    public function edit(News $news): Response
    {
        return Inertia::render('News/Edit', [
            'news' => $news,
        ]);
    }

    public function update(Request $request, News $news)
    {
        $this->authorize('update', $news);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'category' => 'nullable|string|max:100',
            'image_url' => 'nullable|string|url',
            'is_published' => 'boolean',
            'published_at' => 'nullable|date',
        ]);

        $validated['slug'] = str()->slug($request->title);

        $news->update($validated);

        return redirect()->route('dashboard')->with('success', 'News updated successfully.');
    }

    public function destroy(News $news)
    {
        $this->authorize('delete', $news);

        $news->delete();

        return redirect()->route('dashboard')->with('success', 'News deleted successfully.');
    }
}

