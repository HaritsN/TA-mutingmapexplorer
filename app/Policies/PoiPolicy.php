<?php

namespace App\Policies;

use App\Models\Poi;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class PoiPolicy
{
    private function isAdmin(User $user): bool
    {
        return method_exists($user, 'isAdmin') && $user->isAdmin();
    }

    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $this->isAdmin($user);
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, Poi $poi): bool
    {
        return $this->isAdmin($user);
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $this->isAdmin($user);
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, Poi $poi): bool
    {
        return $this->isAdmin($user) || $user->id === $poi->user_id;
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, Poi $poi): bool
    {
        return $this->isAdmin($user) || $user->id === $poi->user_id;
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, Poi $poi): bool
    {
        return $this->isAdmin($user);
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, Poi $poi): bool
    {
        return $this->isAdmin($user);
    }
}
