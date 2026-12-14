import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-acceso-denegado',
  imports: [RouterLink],
  template: `
    <div class="max-w-xl mx-auto text-center py-16">
      <div class="w-20 h-20 mx-auto mb-6 rounded-full bg-[#9D343C]/10 flex items-center justify-center">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-10 w-10 text-[#9D343C]"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 9v4m0 4h.01M5.07 19h13.86a2 2 0 001.74-3l-6.93-12a2 2 0 00-3.48 0l-6.93 12a2 2 0 001.74 3z"
          />
        </svg>
      </div>
      <h1 class="text-2xl sm:text-3xl font-extrabold text-[#374151] mb-3">Acceso no autorizado</h1>
      <p class="text-sm text-base-content/70 mb-6">
        No tienes permisos para acceder a esta sección con tu rol actual. Si crees que es un error,
        comunícate con recepción.
      </p>
      <a
        routerLink="/dashboard"
        class="btn btn-primary rounded-xl bg-[#9D343C] hover:bg-[#7D2931] border-none text-white"
      >
        Volver al inicio
      </a>
    </div>
  `,
})
export class AccesoDenegadoComponent {}
