<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Log;

class UserManagementController extends Controller
{
    /**
     * Set up middleware for the controller.
     * Restricts all functions to authorized admins[cite: 8].
     */
    public function __construct()
    {
        $this->middleware(['auth:sanctum', 'ability:admin']);
    }
    
    /**
     * Display a listing of active users[cite: 9].
     */
    public function index()
    {
        try {
            $users = User::select('id', 'fname', 'lname', 'username', 'role', 'created_at')
                         ->where('isActive', 1)
                         ->get();
        
            return response()->json($users);
        } catch (\Exception $e) {
            \Log::error($e);
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }
    
    /**
     * Store a newly created user (Admin or Courier)[cite: 11].
     */
    public function store(Request $request)
    {
        try {
            $validated = $request->validate([
                'fname' => 'required|string|max:255',
                'lname' => 'required|string|max:255',
                'username' => 'required|string|max:255',
                // password_confirmation required [cite: 12]
                'password' => 'required|string|min:8|confirmed', 
                // Only admin and courier allowed to match DB ENUM
                'role' => 'required|string|in:admin,courier', 
            ]);

            // Check if username is already taken by an active user [cite: 13]
            $ExistingUsername = User::where('username', $validated['username'])->first();

            if ($ExistingUsername && $ExistingUsername->isActive) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Username already taken.'
                ], 409);
            }

            // Check if user exists by fname + lname to prevent duplicates [cite: 14]
            $user = User::where('fname', $validated['fname'])
                        ->where('lname', $validated['lname'])
                        ->first();

            // If exists and not active, reactivate and update credentials [cite: 15]
            if ($user && !$user->isActive) {
                $user->update([
                    'username' => $validated['username'],
                    'password' => Hash::make($validated['password']),
                    'role' => $validated['role'], 
                    'isActive' => true
                ]);

                return response()->json([
                    'status' => 'success',
                    'message' => 'User added successfully',
                    'user' => [
                        'id' => $user->id,
                        'fname' => $user->fname,
                        'lname' => $user->lname,
                        'username' => $user->username,
                        'role' => $user->role,
                    ]
                ]);
            }

            // If exists and active, reject [cite: 20]
            if ($user && $user->isActive) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'User already exists.'
                ], 409);
            }

            // Create new user account [cite: 22]
            $user = User::create([
                'fname' => $validated['fname'],
                'lname' => $validated['lname'],
                'username' => $validated['username'],
                'password' => Hash::make($validated['password']),
                'role' => $validated['role'],
                'isActive' => true
            ]);

            return response()->json([
                'status' => 'success',
                'message' => ucfirst($user->role) . ' user created successfully.',
                'user' => [
                    'id' => $user->id,
                    'fname' => $user->fname,
                    'lname' => $user->lname,
                    'username' => $user->username,
                    'role' => $user->role,
                ]
            ], 201);
        } catch (\Exception $e) {
            \Log::error('Error creating user: ' . $e->getMessage());
            return response()->json([
                'status' => 'error',
                'message' => $e->getMessage()
            ], 500);
        }
    }
    
    /**
     * Show details of a specific user[cite: 28].
     */
    public function show(User $user)
    {
        return response()->json([
            'user' => [
                'id' => $user->id,
                'fname' => $user->fname,
                'lname' => $user->lname,
                'username' => $user->username,
                'role' => $user->role,
                'created_at' => $user->created_at,
            ]
        ]);
    }
    
    /**
     * Update user details[cite: 30].
     */
    public function update(Request $request, $id) 
    {
        try {
            $validated = $request->validate([
                'fname' => 'required|string|max:255',
                'lname' => 'required|string|max:255',
                'username' => 'required|string|max:255',
                // Optional on update [cite: 31]
                'password' => 'nullable|string|min:8|confirmed', 
                // Only admin and courier allowed [cite: 31]
                'role' => 'required|string|in:admin,courier', 
            ]);

            $user = User::findOrFail($id);

            // Ensure username isn't taken by someone else [cite: 32]
            $existingUserWithUsername = User::where('username', $validated['username'])
                                            ->where('id', '!=', $id)
                                            ->where('isActive', true)
                                            ->first();

            if ($existingUserWithUsername) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Username already taken by another user.',
                    'errors' => [
                        'username' => ['This username is already taken.']
                    ]
                ], 422);
            }

            // Update password only if provided [cite: 36, 37]
            if (!empty($validated['password'])) {
                $validated['password'] = Hash::make($validated['password']);
            } else {
                unset($validated['password']); 
            }

            $user->update($validated);

            return response()->json([
                'status' => 'success',
                'message' => 'User updated successfully',
                'user' => [
                    'id' => $user->id,
                    'fname' => $user->fname,
                    'lname' => $user->lname,
                    'username' => $user->username,
                    'role' => $user->role,
                ]
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'User not found.'
            ], 404);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Validation failed.',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            \Log::error('Error updating user: ' . $e->getMessage(), [
                'user_id' => $id,
                'exception' => $e
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'An error occurred while updating the user.'
            ], 500);
        }
    }

    /**
     * Soft-delete (disable) a user[cite: 45].
     */
    public function disable(User $user)
    {
        try {
            if (!$user->isActive) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'User is already inactive.'
                ], 400);
            }

            $activeUserCount = User::where('isActive', true)->count();

            $activeAdminCount = User::where('isActive', true)
                                    ->where('role', 'admin')
                                    ->count();

            // Prevent disabling the very last active user [cite: 49]
            if ($activeUserCount === 1) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Cannot disable the last active user.'
                ], 403);
            }

            // Prevent disabling the last active admin [cite: 50]
            if ($user->role === 'admin' && $activeAdminCount === 1) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Cannot disable the last active admin.'
                ], 403);
            }

            $user->isActive = false;
            $user->save();

            return response()->json([
                'status' => 'success',
                'message' => 'User disabled successfully.'
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'User not found.'
            ], 404);
        } catch (\Exception $e) {
            \Log::error('Error disabling user: ' . $e->getMessage());
            return response()->json([
                'status' => 'error',
                'message' => 'Error disabling user.'
            ], 500);
        }
    }
}