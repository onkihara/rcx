<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guests are redirected from the block editor', function () {
    $this->get(route('blocks'))->assertRedirect(route('login'));
});

test('authenticated users can open the block editor', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('blocks'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('BlockEditor'));
});
