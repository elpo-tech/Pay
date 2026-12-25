<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class RegisterTest extends TestCase
{
    use RefreshDatabase;

    private function valid(array $override = []): array
    {
        return array_merge([
            'first_name' => 'Wanjiku',
            'last_name' => 'Kamau',
            'email' => 'Wanjiku@Example.com',
            'phone' => '0712 345 678',
            'password' => 'secret-pass-1',
            'password_confirmation' => 'secret-pass-1',
            'terms' => true,
        ], $override);
    }

    public function test_signup_page_loads(): void
    {
        $this->withoutVite();

        $this->get('/signup')->assertOk();
    }

    public function test_a_new_organizer_can_register_and_is_logged_in(): void
    {
        $this->post('/signup', $this->valid())
            ->assertSessionHasNoErrors()
            ->assertRedirect('/dashboard');

        $this->assertAuthenticated();

        $user = User::firstOrFail();
        $this->assertSame('Wanjiku Kamau', $user->name);
        $this->assertSame('Wanjiku', $user->first_name);
        $this->assertSame('Kamau', $user->last_name);
        $this->assertSame('wanjiku@example.com', $user->email);   // saved in lower case
        $this->assertSame('254712345678', $user->phone);          // saved in one standard shape
        $this->assertSame('organizer', $user->role);
        $this->assertSame('active', $user->status);
        $this->assertSame(0, (int) $user->kyc_level);
        $this->assertTrue(Hash::check('secret-pass-1', $user->password));
        $this->assertNotSame('secret-pass-1', $user->password);
    }

    public function test_nobody_can_make_themselves_admin(): void
    {
        $this->post('/signup', $this->valid(['role' => 'admin', 'status' => 'active', 'kyc_level' => 2]));

        $user = User::firstOrFail();
        $this->assertSame('organizer', $user->role);
        $this->assertSame(0, (int) $user->kyc_level);
    }

    public function test_every_phone_format_is_accepted(): void
    {
        foreach (['0712345678', '+254722345678', '254733345678', '0112345678'] as $i => $phone) {
            $this->post('/signup', $this->valid(['email' => "p{$i}@example.com", 'phone' => $phone]))
                ->assertSessionHasNoErrors();
            auth()->logout();
        }

        $this->assertSame(4, User::count());
    }

    public function test_email_must_be_unique_even_in_different_case(): void
    {
        $this->post('/signup', $this->valid(['email' => 'a@example.com']));
        auth()->logout();

        $this->post('/signup', $this->valid(['email' => 'A@EXAMPLE.COM', 'phone' => '0722333444']))
            ->assertSessionHasErrors('email');

        $this->assertSame(1, User::count());
    }

    public function test_phone_must_be_unique_even_when_typed_differently(): void
    {
        $this->post('/signup', $this->valid(['email' => 'a@example.com', 'phone' => '0712345678']));
        auth()->logout();

        $this->post('/signup', $this->valid(['email' => 'b@example.com', 'phone' => '+254 712 345 678']))
            ->assertSessionHasErrors('phone');

        $this->assertSame(1, User::count());
    }

    public function test_bad_input_is_rejected(): void
    {
        $cases = [
            'first_name' => ['first_name' => ''],
            'last_name' => ['last_name' => ''],
            'email' => ['email' => 'not-an-email'],
            'phone' => ['phone' => '12345'],
            'password' => ['password' => 'short', 'password_confirmation' => 'short'],
            'terms' => ['terms' => false],
        ];

        foreach ($cases as $field => $override) {
            $this->post('/signup', $this->valid($override))->assertSessionHasErrors($field);
        }

        $this->post('/signup', $this->valid(['password_confirmation' => 'different-pass']))
            ->assertSessionHasErrors('password');

        $this->assertSame(0, User::count());
        $this->assertGuest();
    }

    public function test_a_logged_in_user_cannot_register_again(): void
    {
        $this->actingAs(User::factory()->create());

        $this->post('/signup', $this->valid())->assertRedirect();

        $this->assertSame(1, User::count());
    }

    public function test_welcome_message_shows_once_after_registering(): void
    {
        $this->withoutVite();

        $this->post('/signup', $this->valid());

        $this->get('/dashboard')->assertInertia(fn (Assert $page) => $page
            ->component('main/dashboard/home', false)
            ->where('notice.success', 'Registration successful. Welcome to ELPO Pay, Wanjiku!'));

        // Second visit: the message is gone.
        $this->get('/dashboard')->assertInertia(fn (Assert $page) => $page
            ->where('notice.success', null));
    }

    public function test_pages_know_who_is_logged_in_and_never_receive_the_password(): void
    {
        $this->withoutVite();

        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('auth.user', null));

        $this->post('/signup', $this->valid());

        $this->get('/')->assertInertia(fn (Assert $page) => $page
            ->where('auth.user.email', 'wanjiku@example.com')
            ->where('auth.user.role', 'organizer')
            ->missing('auth.user.password'));
    }
}
