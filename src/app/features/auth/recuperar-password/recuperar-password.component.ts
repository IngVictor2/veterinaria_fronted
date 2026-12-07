import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-recuperar-password',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div>
      <div class="text-center mb-8 form-field">
        <h2 class="text-xl sm:text-2xl font-extrabold text-[#374151]">Recuperar contraseña</h2>
        <p class="text-sm text-[#374151] mt-2">
          Escribe el correo de tu cuenta y te enviaremos un enlace para restablecerla.
        </p>
      </div>

      @if (success()) {
        <div class="alert alert-success mb-6" role="status">
          <span class="text-sm">{{ success() }}</span>
        </div>
      }

      @if (error()) {
        <div class="alert alert-error mb-6" role="alert">
          <span class="text-sm">{{ error() }}</span>
        </div>
      }

      <form [formGroup]="formulario" (ngSubmit)="enviar()" class="space-y-5" novalidate>
        <div class="form-field form-control">
          <label class="label">
            <span class="label-text font-semibold text-sm text-[#374151]">Correo electrónico</span>
          </label>
          <input
            id="correo"
            type="email"
            class="input input-bordered w-full input-animated"
            placeholder="Tu correo electrónico"
            autocomplete="email"
            formControlName="correo"
            [attr.aria-invalid]="correoInvalido() ? 'true' : null"
          />
          @if (correoInvalido()) {
            <p class="mt-1 text-xs text-error">Escribe un correo electrónico válido.</p>
          }
        </div>

        <div class="form-field">
          <button
            type="submit"
            class="btn btn-primary w-full h-12 text-sm font-bold tracking-wide rounded-xl bg-[#9D343C] hover:bg-[#7D2931] border-none text-white"
            [disabled]="loading()"
          >
            @if (loading()) {
              <span class="loading loading-spinner loading-sm"></span>
            } @else {
              <span>Enviar enlace</span>
            }
          </button>
        </div>
      </form>

      <div class="mt-6 text-center form-field">
        <a routerLink="/login" class="text-sm font-bold text-[#9D343C] hover:text-[#7D2931]">
          Volver a iniciar sesión
        </a>
      </div>
    </div>
  `,
})
export class RecuperarPasswordComponent {
  private readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);

  readonly loading = signal(false);
  readonly error = signal('');
  readonly success = signal('');

  readonly formulario = this.fb.group({
    correo: this.fb.nonNullable.control('', [Validators.required, Validators.email]),
  });

  correoInvalido(): boolean {
    const control = this.formulario.controls.correo;
    return control.invalid && (control.touched || control.dirty);
  }

  async enviar(): Promise<void> {
    if (this.loading()) return;

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.success.set('');

    try {
      const correo = this.formulario.controls.correo.value.trim().toLowerCase();
      this.success.set(await this.auth.solicitarRecuperacion(correo));
    } catch (e: unknown) {
      const status = e instanceof HttpErrorResponse ? e.status : null;
      this.error.set(
        status === 429
          ? 'Se solicitaron varios enlaces. Espera unos minutos antes de intentarlo de nuevo.'
          : status === 400
            ? 'Revisa el correo electrónico e inténtalo de nuevo.'
            : 'No pudimos enviar el enlace en este momento. Inténtalo más tarde.',
      );
    } finally {
      this.loading.set(false);
    }
  }
}
