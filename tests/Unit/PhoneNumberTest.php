<?php

namespace Tests\Unit;

use App\Support\PhoneNumber;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

class PhoneNumberTest extends TestCase
{
    #[DataProvider('validNumbers')]
    public function test_valid_numbers_are_normalised(string $input, string $expected): void
    {
        $this->assertSame($expected, PhoneNumber::normalize($input));
    }

    #[DataProvider('invalidNumbers')]
    public function test_invalid_numbers_are_rejected(?string $input): void
    {
        $this->assertNull(PhoneNumber::normalize($input));
    }

    public static function validNumbers(): array
    {
        return [
            ['0712345678', '254712345678'],
            ['0712 345 678', '254712345678'],
            ['0112345678', '254112345678'],
            ['712345678', '254712345678'],
            ['+254712345678', '254712345678'],
            ['254712345678', '254712345678'],
            ['+254 0712 345 678', '254712345678'],
            ['0712-345-678', '254712345678'],
        ];
    }

    public static function invalidNumbers(): array
    {
        return [
            [null], [''], ['abc'], ['071234567'], ['07123456789'],
            ['0212345678'], ['+255712345678'], ['25471234567'],
        ];
    }

    public function test_display_format(): void
    {
        $this->assertSame('0712 345 678', PhoneNumber::display('254712345678'));
    }
}
