<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class WebSite extends Controller
{
    public function index()
    {
        return inertia('site/home');
    }

    public function terms()
    {
        return inertia('legal', ['type' => 'terms']);
    }

    public function privacy()
    {
        return inertia('legal', ['type' => 'privacy']);
    }
}
