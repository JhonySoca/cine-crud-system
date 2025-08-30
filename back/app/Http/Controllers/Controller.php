<?php

namespace App\Http\Controllers;

use Illuminate\Routing\Controller as BaseController;

abstract class Controller extends BaseController
{
    // Base Controller extendiendo del de Laravel para habilitar features como $this->middleware()
}
