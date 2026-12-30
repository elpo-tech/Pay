<?php

namespace App\Http\Controllers\Dash;

use App\Http\Controllers\Controller;
use App\Models\Contest;
use App\Models\ContestCategory;
use App\Models\Nominee;
use App\Models\User;
use App\Notifications\EventNotice;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class ContestManageController extends Controller
{
    public function show(Request $request, Contest $contest)
    {
        $this->allow($request, $contest);

        $user = $request->user();
        $url = fn(?string $path) => $path ? "/storage/{$path}" : null;

        return Inertia::render('vote/view', [
            'contest' => [
                ...$contest->only('id', 'title', 'description', 'mode', 'status', 'review_note'),
                'price' => $contest->price_cents / 100,
                'opens' => $contest->starts_at->format('j M Y, g:i A'),
                'closes' => $contest->ends_at->format('j M Y, g:i A'),
                'banner' => $url($contest->banner_path),
                'link' => config('app.url') . "/contests/{$contest->slug}",
            ],
            'categories' => $contest->categories()->with('nominees')->orderBy('id')->get()->map(fn($c) => [
                'id' => $c->id,
                'name' => $c->name,
                'nominees' => $c->nominees->sortBy('id')->values()->map(fn($n) => [
                    ...$n->only('id', 'name', 'bio', 'code', 'votes_count'),
                    'photo' => $url($n->photo_path),
                ]),
            ]),
            'problems' => $this->problems($contest),
            'canEdit' => $user->role === 'admin' || $contest->status === 'draft',
            'isAdmin' => $user->role === 'admin',
            'needsReview' => $this->needsReview($user, $contest),
        ]);
    }

    public function addCategory(Request $request, Contest $contest)
    {
        $this->allowChange($request, $contest);
        $data = $request->validate(['name' => ['required', 'string', 'max:60']]);

        if ($contest->categories()->whereLike('name', $data['name'])->exists()) {
            throw ValidationException::withMessages(['name' => 'That category already exists.']);
        }

        $contest->categories()->create($data);

        return back()->with('success', 'Category added.');
    }

    public function removeCategory(Request $request, Contest $contest, ContestCategory $category)
    {
        $this->allowChange($request, $contest);
        abort_unless($category->contest_id === $contest->id, 404);

        if ($category->nominees()->where('votes_count', '>', 0)->exists()) {
            return back()->with('error', 'This category already has votes.');
        }

        $category->delete();

        return back()->with('success', 'Category removed.');
    }

    public function saveNominee(Request $request, Contest $contest, ?Nominee $nominee = null)
    {
        $this->allowChange($request, $contest);
        abort_if($nominee && $nominee->contest_id !== $contest->id, 404);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'bio' => ['nullable', 'string', 'max:300'],
            'category_id' => ['required', 'integer'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png', 'max:2048'],
        ]);

        $category = $contest->categories()->findOrFail($data['category_id']);
        $nominee ??= new Nominee(['contest_id' => $contest->id, 'code' => Str::random(12)]);
        $isNew = ! $nominee->exists;
        $old = $nominee->photo_path;

        $nominee->fill(['name' => $data['name'], 'bio' => $data['bio'] ?? null, 'contest_category_id' => $category->id]);

        if ($request->hasFile('photo')) {
            $nominee->photo_path = $request->file('photo')->store('nominees', 'public');
        }

        $nominee->save();

        if ($isNew) {
            $nominee->update(['code' => 'ELP' . $nominee->id]); // short code voters can quote
        } elseif ($old && $old !== $nominee->photo_path) {
            Storage::disk('public')->delete($old);
        }

        return back()->with('success', 'Nominee saved.');
    }

    public function removeNominee(Request $request, Contest $contest, Nominee $nominee)
    {
        $this->allowChange($request, $contest);
        abort_unless($nominee->contest_id === $contest->id, 404);

        if ($nominee->votes_count > 0) {
            return back()->with('error', 'This nominee already has votes.');
        }

        $nominee->delete();

        return back()->with('success', 'Nominee removed.');
    }

    public function banner(Request $request, Contest $contest)
    {
        $this->allowChange($request, $contest);
        $request->validate(['banner' => ['required', 'image', 'mimes:jpg,jpeg,png', 'max:2048']]);

        $old = $contest->banner_path;
        $contest->forceFill(['banner_path' => $request->file('banner')->store('banners', 'public')])->save();

        if ($old) {
            Storage::disk('public')->delete($old);
        }

        return back()->with('success', 'Banner saved.');
    }

    public function publish(Request $request, Contest $contest)
    {
        $this->allow($request, $contest);
        abort_unless($contest->status === 'draft', 409);

        if ($this->problems($contest)) {
            return back()->with('error', 'The contest is not complete yet.');
        }

        if ($this->needsReview($request->user(), $contest)) {
            $contest->forceFill(['status' => 'pending_review', 'review_note' => null])->save();

            User::where('role', 'admin')->get()->each(fn($admin) => rescue(fn() => $admin->notify(
                new EventNotice('Contest to review', "{$contest->title} is waiting for approval.", "/vote/{$contest->id}")
            )));

            return back()->with('success', 'Submitted for approval.');
        }

        $contest->forceFill(['status' => 'published', 'approved_at' => now(), 'review_note' => null])->save();

        return back()->with('success', 'Your contest is published.');
    }

    public function approve(Contest $contest)
    {
        abort_unless($contest->status === 'pending_review', 409);

        if ($this->problems($contest)) {
            return back()->with('error', 'This contest is incomplete or has ended. Send it back.');
        }

        $contest->forceFill(['status' => 'published', 'approved_at' => now()])->save();
        $this->tellOrganizer($contest, 'Contest approved', "{$contest->title} is now published.");

        return back()->with('success', 'Contest approved.');
    }

    public function reject(Request $request, Contest $contest)
    {
        abort_unless(in_array($contest->status, ['pending_review', 'published', 'paused']), 409);
        $data = $request->validate(['note' => ['required', 'string', 'max:500']]);

        $contest->forceFill(['status' => 'draft', 'review_note' => $data['note']])->save();
        $this->tellOrganizer($contest, 'Contest needs changes', "{$contest->title}: {$data['note']}");

        return back()->with('success', 'Sent back to the organizer.');
    }

    public function pause(Contest $contest)
    {
        abort_unless($contest->status === 'published', 409);

        $contest->forceFill(['status' => 'paused'])->save();
        $this->tellOrganizer($contest, 'Contest paused', "{$contest->title} has been paused by ELPO PAY.");

        return back()->with('success', 'Contest paused.');
    }

    public function resume(Contest $contest)
    {
        abort_unless($contest->status === 'paused', 409);

        $contest->forceFill(['status' => 'published'])->save();
        $this->tellOrganizer($contest, 'Contest resumed', "{$contest->title} is published again.");

        return back()->with('success', 'Contest resumed.');
    }

    private function tellOrganizer(Contest $contest, string $title, string $message): void
    {
        rescue(fn() => $contest->organizer->notify(new EventNotice($title, $message, "/vote/{$contest->id}")));
    }

    private function allow(Request $request, Contest $contest): void
    {
        $user = $request->user();

        abort_unless($user->role === 'admin' || $contest->user_id === $user->id, 403);
    }

    // Organizers may change drafts only. Admin may adjust at any time.
    private function allowChange(Request $request, Contest $contest): void
    {
        $this->allow($request, $contest);
        abort_if($contest->finalized_at, 409, 'Final results are published.');
        //abort_unless($request->user()->role === 'admin' || $contest->status === 'draft', 409);
    }

    private function problems(Contest $contest): array
    {
        $categories = $contest->categories()->withCount('nominees')->get();
        $owner = $contest->organizer;

        return array_values(array_filter([
            $contest->ends_at->isPast() ? 'Set a closing time in the future.' : null,
            $categories->isEmpty() ? 'Add at least one category.' : null,
            $categories->contains(fn($c) => $c->nominees_count < 2) ? 'Every category needs at least two nominees.' : null,
            $owner->role !== 'admin' && $owner->kyc_level < 1 ? 'The organizer must verify their identity on the profile page.' : null,
        ]));
    }

    private function needsReview(User $user, Contest $contest): bool
    {
        if ($user->role === 'admin') {
            return false;
        }

        // A sent-back contest, or a first contest, is checked by an admin.
        return $contest->review_note
            || ! Contest::withTrashed()->where('user_id', $contest->user_id)->whereNotNull('approved_at')->exists();
    }
}
