import { computed, Injectable, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { API_URL } from '../config';
import { Categoria, Clase, Sobre } from '../modelos/clase';
import { mensajeErrorHttp } from './errores';

type CategoriaFiltro = Categoria | 'todas';

@Injectable({
  providedIn: 'root',
})
export class Catalogo {
  readonly clasesResource = httpResource<Sobre<Clase[]>>(
    () => `${API_URL}/clases`,
  );
  readonly clases = computed(() => this.clasesResource.value()?.data ?? []);
  readonly cargando = computed(() => this.clasesResource.isLoading());
  readonly error = computed(() => {
    const error = this.clasesResource.error();
    return error ? mensajeErrorHttp(error) : null;
  });

  readonly categoriaElegida = signal<CategoriaFiltro>('todas');
  readonly claseSeleccionada = signal<Clase | null>(null);

  readonly clasesVisibles = computed(() => {
    const categoria = this.categoriaElegida();
    return categoria === 'todas'
      ? this.clases()
      : this.clases().filter((clase) => clase.categoria === categoria);
  });

  readonly minutosTotales = computed(() =>
    this.clasesVisibles().reduce((total, clase) => total + clase.duracionMin, 0),
  );

  cambiarCategoria(categoria: CategoriaFiltro): void {
    this.categoriaElegida.set(categoria);
  }

  seleccionarClase(clase: Clase): void {
    this.claseSeleccionada.set(clase);
  }

  imagenUrl(ruta: string): string {
    return new URL(ruta, API_URL).toString();
  }

  recargar() {
    this.clasesResource.reload();
  }
}
