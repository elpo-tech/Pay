<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class WebSite extends Controller
{
    public function index()
    {
        return inertia('site/home');
    }
}
