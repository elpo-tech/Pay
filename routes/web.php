<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\WebSite;
use App\Http\Controllers\Auth\LogReg;
use App\Http\Controllers\Auth\GoogleController;
use App\Http\Controllers\Auth\PasswordController;
use App\Http\Controllers\Dash\DashController;
use App\Http\Middleware\EnsureAdmin;
use App\Http\Controllers\Dash\ProfileController;
use App\Http\Controllers\Dash\EventController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\Dash\ManageController;
use App\Http\Controllers\ScanController;

//The website routes
Route::get('/', [WebSite::class, 'index']);

//public events routes
Route::get('/events', [WebSite::class, 'events']);
Route::get('/events/{event:slug}', [WebSite::class, 'event']);
Route::post('/events/{event:slug}/checkout', [CheckoutController::class, 'store'])->middleware('throttle:10,1');
Route::get('/orders/{order:reference}', [CheckoutController::class, 'show']);

//Staff to scan tickets
Route::get('/scan/{token}', [ScanController::class, 'show']);
Route::post('/scan/{token}', [ScanController::class, 'check'])->middleware('throttle:120,1');

Route::get('/terms', [WebSite::class, 'terms']);
Route::get('/privacy', [WebSite::class, 'privacy']);

//Authentication routes
Route::middleware('guest')->group(function () {
    Route::get('/signin', [LogReg::class, 'signin'])->name('login');
    Route::post('/signin', [LogReg::class, 'login']);
    Route::get('/signup', [LogReg::class, 'signup']);
    Route::post('/signup', [LogReg::class, 'register']);

    Route::get('/auth/google/redirect', [GoogleController::class, 'redirect']);
    Route::get('/auth/google/callback', [GoogleController::class, 'callback']);

    Route::get('/reset-password', [PasswordController::class, 'request']);
    Route::post('/reset-password', [PasswordController::class, 'email'])->middleware('throttle:5,1');

    Route::get('/reset-password/{token}', [PasswordController::class, 'reset']);
    Route::post('/new-password', [PasswordController::class, 'update']);
});



Route::middleware('auth')->group(function () {
    Route::post('/logout', [LogReg::class, 'logout']);

    Route::get('/dashboard', [DashController::class, 'index'])->name('dashboard');
    Route::post('/notifications/read', [DashController::class, 'readNotifications']);

    Route::get('/admin', [DashController::class, 'admin'])->middleware(EnsureAdmin::class);

    foreach (['fund', 'vote', 'wallet'] as $page) {
        Route::get("/$page", [DashController::class, 'soon']);

        Route::get('/profile', [ProfileController::class, 'show']);
        Route::put('/profile', [ProfileController::class, 'update']);
        Route::put('/profile/password', [ProfileController::class, 'password']);
        Route::post('/profile/phone', [ProfileController::class, 'sendCode']);
        Route::post('/profile/phone/verify', [ProfileController::class, 'verifyCode']);
        Route::post('/profile/kyc', [ProfileController::class, 'kyc']);

        Route::get('/tickets', [EventController::class, 'index']);
        Route::get('/tickets/create', [EventController::class, 'create']);
        Route::post('/tickets', [EventController::class, 'store']);
        Route::get('/tickets/{event}/edit', [EventController::class, 'edit']);
        Route::put('/tickets/{event}', [EventController::class, 'update']);
        Route::get('/tickets/{event}', [ManageController::class, 'show'])->whereNumber('event');
        Route::post('/tickets/{event}/staff', [ManageController::class, 'addStaff']);
        Route::delete('/tickets/{event}/staff/{staff}', [ManageController::class, 'removeStaff']);
        Route::get('/tickets/{event}/attendees.csv', [ManageController::class, 'export']);
        Route::post('/tickets/{event}/poster', [EventController::class, 'poster']);
        Route::post('/tickets/{event}/types', [EventController::class, 'types']);

        Route::post('/tickets/{event}/publish', [EventController::class, 'publish']);
        Route::post('/tickets/{event}/approve', [EventController::class, 'approve'])->middleware(EnsureAdmin::class);
        Route::post('/tickets/{event}/reject', [EventController::class, 'reject'])->middleware(EnsureAdmin::class);

        Route::delete('/tickets/{event}', [EventController::class, 'destroy']);
        Route::post('/tickets/{event}/pause', [EventController::class, 'pause'])->middleware(EnsureAdmin::class);
        Route::post('/tickets/{event}/resume', [EventController::class, 'resume'])->middleware(EnsureAdmin::class);
    }
});
