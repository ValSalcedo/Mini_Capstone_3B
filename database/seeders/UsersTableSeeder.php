<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UsersTableSeeder extends Seeder
{
    public function run()
    {
        // Create admin user
        User::create([
            'fname' => 'Jheval',
            'lname' => 'Salcedo',
            'username' => 'admin',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'isActive' => true,
        ]);

        // Create staff user
        User::create([
            'fname' => 'Francis',
            'lname' => 'Go',
            'username' => 'courier',
            'password' => Hash::make('password'),
            'role' => 'courier',
            'isActive' => true,
        ]);
    }
}
