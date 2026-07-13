<?php

namespace App\Policies;

use App\Models\Buffer;
use App\Models\User;

class BufferPolicy
{
    private function isAdmin(User $user): bool
    {
        return method_exists($user, 'isAdmin') && $user->isAdmin();
    }

    public function viewAny(User $user): bool
    {
        return $this->isAdmin($user);
    }

    public function view(User $user, Buffer $buffer): bool
    {
        return $this->isAdmin($user) || $user->id === $buffer->user_id;
    }

    public function create(User $user): bool
    {
        return $this->isAdmin($user);
    }

    public function update(User $user, Buffer $buffer): bool
    {
        return $this->isAdmin($user) || $user->id === $buffer->user_id;
    }

    public function delete(User $user, Buffer $buffer): bool
    {
        return $this->isAdmin($user) || $user->id === $buffer->user_id;
    }

    public function restore(User $user, Buffer $buffer): bool
    {
        return $this->isAdmin($user);
    }

    public function forceDelete(User $user, Buffer $buffer): bool
    {
        return $this->isAdmin($user);
    }
}