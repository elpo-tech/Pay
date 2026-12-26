# ELPO PAY

**Raise it. Sell it. Vote on it.**

A Kenyan online platform for selling event tickets, raising money and running voting contests, with payments through M-Pesa. One account, one wallet, three products.

> **Status:** in development. Not yet ready for live payments.

## Features

**Tickets**

- Event creation with poster, ticket types, venue map and booking by day
- Free and M-Pesa checkout, QR tickets
- Gate staff links and a phone camera scanner

**Fund**

- Campaigns with goals, deadlines and private supporting documents
- M-Pesa donations, anonymous giving and updates for donors

**Vote**

- Contests, categories and nominees
- Free (phone code) and paid voting, live percentages, final results

**Platform**

- Email and Google sign-in, password reset
- Wallet with admin-approved payouts
- Admin approval, organizers and transactions pages, CSV exports
- Bell and email notifications

## Tech stack

Laravel 12, Inertia.js, React, Tailwind CSS, PostgreSQL

## Requirements

- PHP 8.2 or newer, with `pdo_pgsql`
- Composer
- Node.js and npm
- PostgreSQL

## Setup

```bash
git clone <repository-url>
cd <project-folder>
composer install
npm install
cp .env.example .env        # Windows: copy .env.example .env
php artisan key:generate
```

Create a PostgreSQL database, fill in `.env`, then run:

```bash
php artisan migrate
php artisan storage:link
php artisan app:make-admin
composer run dev
```

In a second terminal, so unpaid orders are released:

```bash
php artisan schedule:work
```

Open http://localhost:8000.

## Environment variables

Never commit real values.

```env
APP_URL=http://localhost:8000

DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=
DB_USERNAME=
DB_PASSWORD=

MAIL_MAILER=smtp
MAIL_HOST=
MAIL_PORT=587
MAIL_USERNAME=
MAIL_PASSWORD=
MAIL_FROM_ADDRESS=
MAIL_FROM_NAME="ELPO Pay"

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=http://localhost:8000/auth/google/callback
GOOGLE_MAPS_KEY=

MPESA_BASE_URL=https://sandbox.safaricom.co.ke
MPESA_CONSUMER_KEY=
MPESA_CONSUMER_SECRET=
MPESA_SHORTCODE=
MPESA_PASSKEY=
MPESA_CALLBACK_URL=
MPESA_CALLBACK_SECRET=
```

## Testing M-Pesa locally

Safaricom cannot reach `localhost`. Run `ngrok http 8000`, set `MPESA_CALLBACK_URL` to the HTTPS address it gives, then run `php artisan config:clear`.

## Development notes

- SMS messages are not sent yet. They are written to `storage/logs/laravel.log`.
- Run tests with `php artisan test`.

## Before going live

- [ ] Connect an SMS provider
- [ ] Add refunds and event cancellation
- [ ] Replace automatic KYC approval with real checks
- [ ] Add a bot check to free voting
- [ ] Set `APP_DEBUG=false` and use HTTPS
- [ ] Set up backups and a queue worker
- [ ] Get production M-Pesa approval
- [ ] Complete the Terms and Privacy Policy with legal review

## License

Proprietary. All rights reserved by ELPO TECH COMPANY (DANCAN MUKWE).
