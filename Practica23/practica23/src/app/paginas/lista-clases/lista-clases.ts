import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';
import { CATEGORIAS, Clase } from '../../modelos/clase';
import { Catalogo } from '../../servicios/catalogo';
import { ClasesApiService } from '../../servicios/clases-api';
import { mensajesErrorHttp } from '../../servicios/errores';

@Component({
  imports: [RouterLink, ReactiveFormsModule],
  selector: 'app-lista-clases',
  styleUrl: './lista-clases.css',
  templateUrl: './lista-clases.html',
})
export class ListaClases {
  readonly catalogo = inject(Catalogo);
  private readonly clasesApi = inject(ClasesApiService);
  readonly categorias = CATEGORIAS;

  readonly controlBusqueda = new FormControl('', { nonNullable: true });

  constructor() {
    this.controlBusqueda.valueChanges
      .pipe(
        map((valor) => valor.trim()),
        debounceTime(350),
        distinctUntilChanged(),
        takeUntilDestroyed()
      )
      .subscribe((termino) => {
        this.catalogo.buscar(termino);
      });
  }

  eliminarClase(clase: Clase): void {
    const confirmado = window.confirm(
      `¿Seguro que deseas eliminar la clase "${clase.nombre}"?`
    );
    if (!confirmado) return;

    this.clasesApi.eliminar(clase.id).subscribe({
      next: () => {
        this.catalogo.recargar();
      },
      error: (error: unknown) => {
        window.alert(
          mensajesErrorHttp(error, 'No se pudo eliminar la clase.').join('. ')
        );
      },
    });
  }
}