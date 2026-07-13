<?php

namespace App\Policies;

use App\Models\User;
use App\Models\Village;

class VillagePolicy
{
    private function isAdmin(User $user): bool
    {
        return method_exists($user, 'isAdmin') && $user->isAdmin();
    }

    public function viewAny(User $user): bool
    {
        return $this->isAdmin($user);
    }

    public function view(User $user, Village $village): bool
    {
        return $this->isAdmin($user);
    }

    public function create(User $user): bool
    {
        return $this->isAdmin($user);
    }

    public function update(User $user, Village $village): bool
    {
        return $this->isAdmin($user);
    }

    public function delete(User $user, Village $village): bool
    {
        return $this->isAdmin($user);
    }

    public function restore(User $user, Village $village): bool
    {
        return $this->isAdmin($user);
    }

    public function forceDelete(User $user, Village $village): bool
    {
        return $this->isAdmin($user);
    }
}