<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;


Route::get('/', function () {
    return inertia('website');
});

Route::get('/template', fn() => Inertia::render('main/dashboard/home'));
Route::get('/template/login', fn() => Inertia::render('auth/login'));
Route::get('/template/register', fn() => Inertia::render('auth/register'));
