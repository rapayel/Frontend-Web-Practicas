import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CATEGORIAS, Clase } from '../../modelos/clase';
import { Catalogo } from '../../servicios/catalogo';
import { ClasesApiService } from '../../servicios/clases-api';
import { mensajesErrorHttp } from '../../servicios/errores';

@Component({
  imports: [RouterLink],
  selector: 'app-lista-clases',
  styleUrl: './lista-clases.css',
  templateUrl: './lista-clases.html',
})
export class ListaClases {
  readonly catalogo = inject(Catalogo);
  private readonly clasesApi = inject(ClasesApiService);
  readonly categorias = CATEGORIAS;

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