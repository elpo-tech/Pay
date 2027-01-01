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
use App\Http\Controllers\Dash\WalletController;
use App\Http\Controllers\Dash\ContestController;
use App\Http\Controllers\Dash\ContestManageController;
use App\Http\Controllers\VotingController;
use App\Http\Controllers\Dash\ResultsController;
use App\Http\Controllers\Dash\CampaignController;
use App\Http\Controllers\DonationController;
use App\Http\Controllers\Dash\AdminController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\Dash\SiteStatusController;


//The website routes
Route::get('/', [WebSite::class, 'index']);
Route::get('/about', [WebSite::class, 'about']);
Route::get('/contact', [ContactController::class, 'show']);
Route::post('/contact', [ContactController::class, 'send'])->middleware('throttle:3,10');

//public events routes
Route::get('/events', [WebSite::class, 'events']);
Route::get('/events/{event:slug}', [WebSite::class, 'event']);
Route::post('/events/{event:slug}/checkout', [CheckoutController::class, 'store'])->middleware('throttle:10,1');
Route::get('/orders/{order:reference}', [CheckoutController::class, 'show']);

//public voting routes
Route::get('/contests', [VotingController::class, 'index']);
Route::get('/contests/{contest:slug}', [VotingController::class, 'show']);
Route::post('/contests/{contest:slug}/code', [VotingController::class, 'sendCode'])->middleware('throttle:20,1');
Route::post('/contests/{contest:slug}/free', [VotingController::class, 'freeVote'])->middleware('throttle:20,1');
Route::post('/contests/{contest:slug}/pay', [VotingController::class, 'pay'])->middleware('throttle:10,1');
Route::get('/votes/{order:reference}', [VotingController::class, 'status']);


//public donation routes
Route::get('/campaigns', [DonationController::class, 'index']);
Route::get('/campaigns/{campaign:slug}', [DonationController::class, 'show']);
Route::post('/campaigns/{campaign:slug}/donate', [DonationController::class, 'donate'])->middleware('throttle:10,1');
Route::post('/campaigns/{campaign:slug}/report', [DonationController::class, 'report'])->middleware('throttle:3,10');
Route::get('/donations/{order:reference}', [DonationController::class, 'status']);

//Staff to scan tickets
Route::get('/scan/{token}', [ScanController::class, 'show']);
Route::post('/scan/{token}', [ScanController::class, 'check'])->middleware('throttle:120,1');

//For payments
Route::post('/payments/callback/{secret}', [CheckoutController::class, 'callback']);

//Terms
Route::get('/terms', [WebSite::class, 'terms']);
Route::get('/privacy', [WebSite::class, 'privacy']);
Route::get('/cookies', [WebSite::class, 'cookies']);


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
    Route::post('/dashboard/target', [DashController::class, 'saveTarget']);
    Route::post('/notifications/read', [DashController::class, 'readNotifications']);

    Route::get('/admin', [DashController::class, 'admin'])->middleware(EnsureAdmin::class);
    Route::middleware(EnsureAdmin::class)->prefix('admin')->controller(AdminController::class)->group(function () {
        Route::get('/site', [SiteStatusController::class, 'edit']);
        Route::post('/site', [SiteStatusController::class, 'update']);
        Route::get('/site/preview', [SiteStatusController::class, 'preview']);
        Route::get('/organizers', 'organizers');
        Route::get('/organizers.csv', 'exportOrganizers');
        Route::post('/organizers/{user}/status', 'setStatus');
        Route::get('/transactions', 'transactions');
        Route::get('/transactions.csv', 'exportTransactions');
    });


    Route::get("/coming-soon", [DashController::class, 'soon']);

    Route::get('/profile', [ProfileController::class, 'show']);
    Route::put('/profile', [ProfileController::class, 'update']);
    Route::put('/profile/password', [ProfileController::class, 'password']);
    Route::post('/profile/phone', [ProfileController::class, 'sendCode']);
    Route::post('/profile/phone/verify', [ProfileController::class, 'verifyCode']);
    Route::post('/profile/kyc', [ProfileController::class, 'kyc']);

    //Event routes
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

    //Wallet routes
    Route::get('/wallet', [WalletController::class, 'index']);
    Route::post('/wallet/withdraw', [WalletController::class, 'store']);
    Route::post('/payouts/{payout}/paid', [WalletController::class, 'paid'])->middleware(EnsureAdmin::class);
    Route::post('/payouts/{payout}/reject', [WalletController::class, 'reject'])->middleware(EnsureAdmin::class);


    //Contest routes
    Route::get('/vote', [ContestController::class, 'index']);
    Route::get('/vote/create', [ContestController::class, 'create']);
    Route::post('/vote', [ContestController::class, 'store']);
    Route::get('/vote/{contest}/edit', [ContestController::class, 'edit']);
    Route::put('/vote/{contest}', [ContestController::class, 'update']);
    Route::delete('/vote/{contest}', [ContestController::class, 'destroy']);

    Route::controller(ContestManageController::class)->prefix('vote/{contest}')->group(function () {
        Route::get('/', 'show')->whereNumber('contest');
        Route::post('/categories', 'addCategory');
        Route::delete('/categories/{category}', 'removeCategory');
        Route::post('/nominees', 'saveNominee');
        Route::post('/nominees/{nominee}', 'saveNominee');
        Route::delete('/nominees/{nominee}', 'removeNominee');
        Route::post('/banner', 'banner');
        Route::post('/publish', 'publish');

        Route::middleware(EnsureAdmin::class)->group(function () {
            Route::post('/approve', 'approve');
            Route::post('/reject', 'reject');
            Route::post('/pause', 'pause');
            Route::post('/resume', 'resume');
        });
    });

    Route::get('/vote/{contest}/results', [ResultsController::class, 'show']);
    Route::get('/vote/{contest}/results.csv', [ResultsController::class, 'export']);
    Route::post('/vote/{contest}/finalize', [ResultsController::class, 'finalize']);
    Route::post('/vote/{contest}/votes/{vote}/void', [ResultsController::class, 'void'])->middleware(EnsureAdmin::class);



    //Campaign routes
    Route::controller(CampaignController::class)->prefix('fund')->group(function () {
        Route::get('/', 'index');
        Route::get('/create', 'create');
        Route::post('/', 'store');
        Route::get('/{campaign}', 'show')->whereNumber('campaign');
        Route::get('/{campaign}/edit', 'edit');
        Route::post('/{campaign}', 'update')->whereNumber('campaign');
        Route::delete('/{campaign}', 'destroy');
        Route::post('/{campaign}/publish', 'publish');
        Route::post('/{campaign}/close', 'close');
        Route::post('/{campaign}/updates', 'addUpdate');

        Route::middleware(EnsureAdmin::class)->group(function () {
            Route::get('/{campaign}/documents/{index}', 'document')->whereNumber('index');
            Route::post('/{campaign}/approve', 'approve');
            Route::post('/{campaign}/reject', 'reject');
            Route::post('/{campaign}/pause', 'pause');
            Route::post('/{campaign}/resume', 'resume');
        });
    });
});
