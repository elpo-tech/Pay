<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\WebSite;
use App\Http\Controllers\Auth\LogReg;

//The website routes
Route::get('/', [WebSite::class, 'index']);

//Authentication routes
Route::get('/signin', [LogReg::class, 'signin']);
Route::get('/signup', [LogReg::class, 'signup']);

//The main dashboard routes
Route::get('/dashboard', fn() => Inertia::render('main/dashboard/home'));
