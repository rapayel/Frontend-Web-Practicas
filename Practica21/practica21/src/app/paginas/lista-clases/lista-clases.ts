import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CATEGORIAS } from '../../modelos/clase';
import { Catalogo } from '../../servicios/catalogo';

@Component({
  imports: [RouterLink],
  selector: 'app-lista-clases',
  styleUrl: './lista-clases.css',
  templateUrl: './lista-clases.html',
})
export class ListaClases {
  readonly catalogo = inject(Catalogo);
  readonly categorias = CATEGORIAS;
}
