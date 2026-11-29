import { Component, effect, inject, input, signal } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PuedeSalir } from '../../guardias/cambios-sin-guardar.guard';
import { Categoria } from '../../modelos/clase';
import { Catalogo } from '../../servicios/catalogo';
import { ClasesApiService } from '../../servicios/clases-api';
import { mensajesErrorHttp } from '../../servicios/errores';

function multiploDeCinco(control: AbstractControl): ValidationErrors | null {
  const valor = Number(control.value);
  if (!control.value) return null;
  return valor % 5 === 0 ? null : { multiploDeCinco: true };
}

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-formulario-clase',
  styleUrl: './formulario-clase.css',
  templateUrl: './formulario-clase.html',
})
export class FormularioClase implements PuedeSalir {
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly clasesApi = inject(ClasesApiService);
  private readonly catalogo = inject(Catalogo);
  private readonly router = inject(Router);

  readonly id = input<string>();

  readonly formulario = this.formBuilder.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    categoria: this.formBuilder.control<Categoria>('fuerza', Validators.required),
    descripcion: ['', [Validators.required, Validators.minLength(10)]],
    duracionMin: [
      45,
      [Validators.required, Validators.min(1), Validators.max(240), multiploDeCinco],
    ],
    imagen: ['/img/clase-01.jpg', Validators.required],
  });

  readonly guardando = signal(false);
  readonly erroresServidor = signal<string[]>([]);
  private guardadoExitoso = false;

  constructor() {
    effect(() => {
      const claseId = this.id();
      if (!claseId) return;

      this.clasesApi.obtenerPorId(claseId).subscribe({
        next: (clase) => {
          this.formulario.patchValue({
            nombre: clase.nombre,
            categoria: clase.categoria,
            descripcion: clase.descripcion,
            duracionMin: clase.duracionMin,
            imagen: clase.imagen,
          });
          this.formulario.markAsPristine();
        },
        error: (error: unknown) => {
          this.erroresServidor.set(
            mensajesErrorHttp(error, 'No se pudo cargar la clase para editar.'),
          );
        },
      });
    });
  }

  tieneCambiosSinGuardar(): boolean {
    return this.formulario.dirty && !this.guardadoExitoso;
  }

  guardar(): void {
    if (this.formulario.invalid || this.guardando()) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.guardando.set(true);
    this.erroresServidor.set([]);

    const datos = this.formulario.getRawValue();
    const claseId = this.id();

    const peticion$ = claseId
      ? this.clasesApi.actualizar(claseId, datos)
      : this.clasesApi.crear(datos);

    peticion$.subscribe({
      next: () => {
        this.guardando.set(false);
        this.guardadoExitoso = true;
        this.catalogo.recargar();
        void this.router.navigate(['/clases']);
      },
      error: (error: unknown) => {
        this.guardando.set(false);
        this.erroresServidor.set(
          mensajesErrorHttp(error, 'Error al guardar la clase.'),
        );
      },
    });
  }
}