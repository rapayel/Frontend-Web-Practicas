import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { mensajesErrorHttp } from '../../servicios/errores';
import { SesionService } from '../../servicios/sesion';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);

  readonly error = signal<string | null>(null);
  readonly cargando = signal(false);

  readonly form = this.formBuilder.group({
    correo: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  entrar(): void {
    if (this.form.invalid || this.cargando()) {
      this.form.markAllAsTouched();
      return;
    }

    this.cargando.set(true);
    this.error.set(null);
    const { correo, password } = this.form.getRawValue();

    this.sesion.iniciarSesion(correo, password).subscribe({
      next: () => {
        this.cargando.set(false);
        void this.router.navigate(['/clases']);
      },
      error: (error: unknown) => {
        this.cargando.set(false);
        this.error.set(
          error instanceof Error && !(error instanceof TypeError)
            ? error.message
            : mensajesErrorHttp(error, 'Credenciales inválidas').join('. '),
        );
      },
    });
  }
}
