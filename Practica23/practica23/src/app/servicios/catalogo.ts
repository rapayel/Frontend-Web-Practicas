import { Injectable, inject, signal, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BehaviorSubject, switchMap, map, catchError, of, startWith } from 'rxjs';
import { Clase, Categoria } from '../modelos/clase';
import { ClasesApiService } from './clases-api';
import { mensajesErrorHttp } from './errores';
import { API_URL } from '../config';

interface EstadoCatalogo {
  clases: Clase[];
  cargando: boolean;
  error: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class Catalogo {
  private readonly clasesApi = inject(ClasesApiService);
  private readonly busqueda$ = new BehaviorSubject<string>('');
  private readonly estado = toSignal(
    this.busqueda$.pipe(
      switchMap((termino) =>
        this.clasesApi.buscar(termino).pipe(
          map((clases): EstadoCatalogo => ({
            clases,
            cargando: false,
            error: null,
          })),
          startWith<EstadoCatalogo>({
            clases: [],
            cargando: true,
            error: null,
          }),
          catchError((err: unknown) =>
            of<EstadoCatalogo>({
              clases: [],
              cargando: false,
              error: mensajesErrorHttp(err, 'No se pudo cargar el catálogo.').join('. '),
            })
          )
        )
      )
    ),
    { initialValue: { clases: [], cargando: true, error: null } }
  );

  readonly clases = computed(() => this.estado().clases);
  readonly cargando = computed(() => this.estado().cargando);
  readonly error = computed(() => this.estado().error);

  readonly categoriaElegida = signal<Categoria | 'todas'>('todas');
  readonly claseSeleccionada = signal<Clase | null>(null);

  readonly clasesVisibles = computed(() => {
    const cat = this.categoriaElegida();
    const lista = this.clases();
    return cat === 'todas' ? lista : lista.filter((c) => c.categoria === cat);
  });

  readonly minutosTotales = computed(() =>
    this.clasesVisibles().reduce((acc, c) => acc + c.duracionMin, 0)
  );

  buscar(termino: string): void {
    this.busqueda$.next(termino);
  }

  recargar(): void {
    this.busqueda$.next(this.busqueda$.getValue());
  }

  cambiarCategoria(categoria: Categoria | 'todas'): void {
    this.categoriaElegida.set(categoria);
  }

  seleccionarClase(clase: Clase): void {
    this.claseSeleccionada.set(clase);
  }

  imagenUrl(ruta: string): string {
    return ruta.startsWith('http') ? ruta : `${API_URL}${ruta}`;
  }
}
