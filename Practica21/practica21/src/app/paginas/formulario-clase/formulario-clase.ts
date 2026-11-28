import { Component, inject, signal } from '@angular/core';
import { JsonPipe } from '@angular/common';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Categoria, ClaseNueva } from '../../modelos/clase';

function multiploDeCinco(control: AbstractControl): ValidationErrors | null {
  const valor = Number(control.value);
  if (!control.value) return null;
  return valor % 5 === 0 ? null : { multiploDeCinco: true };
}

@Component({
  imports: [ReactiveFormsModule, RouterLink, JsonPipe],
  selector: 'app-formulario-clase',
  styleUrl: './formulario-clase.css',
  templateUrl: './formulario-clase.html',
})
export class FormularioClase {
  private readonly formBuilder = inject(NonNullableFormBuilder);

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

  readonly objetoListo = signal<ClaseNueva | null>(null);

  limpiarObjetoListo(): void {
    this.objetoListo.set(null);
  }

  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.objetoListo.set(this.formulario.getRawValue());
  }
}
