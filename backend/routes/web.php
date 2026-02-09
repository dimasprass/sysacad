<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json(['app' => 'SIAKAD API', 'version' => '1.0']);
});
