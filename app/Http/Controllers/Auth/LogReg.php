<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class LogReg extends Controller
{
    public function signin()
    {
        return inertia('auth/login');
    }

    public function signup()
    {
        return inertia('auth/register');
    }
}
