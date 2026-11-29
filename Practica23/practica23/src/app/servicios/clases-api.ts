import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API_URL } from '../config';
import { Clase } from '../modelos/clase';

export interface CrearClaseDto {
  nombre: string;
  categoria: string;
  descripcion: string;
  duracionMin: number;
  imagen: string;
}

@Injectable({
  providedIn: 'root'
})
export class ClasesApiService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/clases`;

  buscar(q: string): Observable<Clase[]> {
    const termino = q.trim();
    const params = termino ? new HttpParams().set('q', termino) : undefined;

    return this.http.get<any>(this.url, { params }).pipe(
      map((res) => {
        const cuerpo = res?.datos ?? res;
        if (Array.isArray(cuerpo)) return cuerpo;
        if (cuerpo && typeof cuerpo === 'object') {
          const arreglo = Object.values(cuerpo).find((v) => Array.isArray(v));
          if (arreglo) return arreglo as Clase[];
        }
        return [];
      })
    );
  }
  
  obtenerPorId(id: string | number): Observable<Clase> {
    return this.http.get<any>(`${this.url}/${id}`).pipe(
      map((res) => res.datos ?? res)
    );
  }

  crear(datos: CrearClaseDto): Observable<{ datos: Clase }> {
    return this.http.post<{ datos: Clase }>(this.url, datos);
  }

  actualizar(id: string | number, datos: Partial<CrearClaseDto>): Observable<{ datos: Clase }> {
    return this.http.patch<{ datos: Clase }>(`${this.url}/${id}`, datos);
  }

  eliminar(id: string | number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}