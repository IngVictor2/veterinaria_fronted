import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

function passwordsIguales(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirmar = group.get('confirmar')?.value;
  return password && confirmar && password !== confirmar ? { noCoinciden: true } : null;
}

@Component({
  selector: 'app-reset-password',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div>
      <div class="text-center mb-8 form-field">
        <h2 class="text-xl sm:text-2xl font-extrabold text-[#374151]">
          {{ token ? 'Nueva contraseña' : 'Enlace no válido' }}
        </h2>
        <p class="text-sm text-[#374151] mt-2">
          @if (token) {
            Elige una contraseña nueva de al menos 8 caracteres.
          } @else {
            El enlace no contiene un token de recuperación.
          }
        </p>
      </div>

      @if (!token) {
        <div class="alert alert-error mb-6" role="alert">
          <span class="text-sm">Solicita un enlace nuevo para restablecer tu contraseña.</span>
        </div>
        <a
          routerLink="/recuperar-password"
          class="btn btn-primary w-full h-12 rounded-xl bg-[#9D343C] hover:bg-[#7D2931] border-none text-white"
        >
          Solicitar enlace
        </a>
      } @else if (success()) {
        <div class="alert alert-success mb-6" role="status">
          <span class="text-sm">{{ success() }}</span>
        </div>
        <a
          routerLink="/login"
          class="btn btn-primary w-full h-12 rounded-xl bg-[#9D343C] hover:bg-[#7D2931] border-none text-white"
        >
          Iniciar sesión
        </a>
      } @else {
        @if (error()) {
          <div class="alert alert-error mb-6" role="alert">
            <span class="text-sm">{{ error() }}</span>
          </div>
        }

        <form [formGroup]="formulario" (ngSubmit)="restablecer()" class="space-y-5" novalidate>
          <div class="form-field form-control">
            <label class="label">
              <span class="label-text font-semibold text-sm text-[#374151]">Nueva contraseña</span>
            </label>
            <input
              id="password"
              type="password"
              class="input input-bordered w-full input-animated"
              placeholder="Mínimo 8 caracteres"
              autocomplete="new-password"
              formControlName="password"
              [attr.aria-invalid]="campoInvalido('password') ? 'true' : null"
            />
            @if (mensajeCampo('password'); as mensaje) {
              <p class="mt-1 text-xs text-error">{{ mensaje }}</p>
            }
          </div>

          <div class="form-field form-control">
            <label class="label">
              <span class="label-text font-semibold text-sm text-[#374151]">
                Confirmar contraseña
              </span>
            </label>
            <input
              id="confirmar"
              type="password"
              class="input input-bordered w-full input-animated"
              placeholder="Repite la contraseña"
              autocomplete="new-password"
              formControlName="confirmar"
              [attr.aria-invalid]="campoInvalido('confirmar') ? 'true' : null"
            />
            @if (mensajeCampo('confirmar'); as mensaje) {
              <p class="mt-1 text-xs text-error">{{ mensaje }}</p>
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
                <span>Guardar contraseña</span>
              }
            </button>
          </div>
        </form>

        <div class="mt-6 text-center form-field">
          <a routerLink="/login" class="text-sm font-bold text-[#9D343C] hover:text-[#7D2931]">
            Volver a iniciar sesión
          </a>
        </div>
      }
    </div>
  `,
})
export class ResetPasswordComponent {
  private readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);

  readonly token = this.route.snapshot.queryParamMap.get('token')?.trim() ?? '';
  readonly loading = signal(false);
  readonly error = signal('');
  readonly success = signal('');

  readonly formulario = this.fb.group(
    {
      password: this.fb.nonNullable.control('', [Validators.required, Validators.minLength(8)]),
      confirmar: this.fb.nonNullable.control('', [Validators.required]),
    },
    { validators: passwordsIguales },
  );

  campoInvalido(campo: 'password' | 'confirmar'): boolean {
    const control = this.formulario.controls[campo];
    const tocado = control.touched || control.dirty;
    if (campo === 'confirmar' && this.formulario.hasError('noCoinciden')) {
      return tocado;
    }
    return control.invalid && tocado;
  }

  mensajeCampo(campo: 'password' | 'confirmar'): string {
    const control = this.formulario.controls[campo];
    const tocado = control.touched || control.dirty;

    if (campo === 'confirmar' && this.formulario.hasError('noCoinciden')) {
      return tocado ? 'Las contraseñas no coinciden.' : '';
    }
    if (!control || control.valid || !tocado) return '';

    if (control.hasError('required')) return 'Este campo es obligatorio.';
    if (control.hasError('minlength')) return 'Usa al menos 8 caracteres.';
    return 'Revisa este campo.';
  }

  async restablecer(): Promise<void> {
    if (this.loading()) return;

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set('');

    try {
      await this.auth.restablecerPassword(this.token, this.formulario.controls.password.value);
      this.success.set('Tu contraseña se actualizó. Ya puedes iniciar sesión.');
      this.formulario.reset();
    } catch (e: unknown) {
      const status = e instanceof HttpErrorResponse ? e.status : null;
      this.error.set(
        status === 400 || status === 404
          ? 'El enlace venció o ya fue utilizado. Solicita uno nuevo.'
          : status === 429
            ? 'Se realizaron varios intentos. Espera unos minutos.'
            : 'No pudimos actualizar la contraseña. Inténtalo de nuevo.',
      );
    } finally {
      this.loading.set(false);
    }
  }
}
