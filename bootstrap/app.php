<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__ . '/../routes/web.php',
        commands: __DIR__ . '/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            HandleInertiaRequests::class,
            \App\Http\Middleware\SiteGate::class,
        ]);

        $middleware->validateCsrfTokens(except: ['payments/callback/*']);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->respond(function (Response $response, \Throwable $e, Request $request) {
            $status = $response->getStatusCode();

            // Keep Laravel's detailed error screen for 500s while you are developing.
            $show = in_array($status, [403, 404, 419, 429, 503])
                || ($status === 500 && ! config('app.debug'));

            // The scanner and M-Pesa callback expect data, not a page.
            if (! $show || ($request->expectsJson() && ! $request->header('X-Inertia'))) {
                return $response;
            }

            return rescue(
                fn() => Inertia::render('error', ['status' => $status])
                    ->toResponse($request)
                    ->setStatusCode($status),
                $response,
            );
        });
    })->create();
