import { HttpErrorResponse } from '@angular/common/http';

export function mensajeErrorHttp(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) {
    return 'Ocurrió un error inesperado al cargar las clases.';
  }

  if (error.status === 0) {
    return 'No se pudo conectar con el gimnasio. Comprueba que la API esté encendida.';
  }

  const mensaje: unknown = error.error?.message;
  if (Array.isArray(mensaje)) {
    return mensaje.filter((item): item is string => typeof item === 'string').join('. ');
  }
  if (typeof mensaje === 'string') return mensaje;

  return `No se pudieron cargar las clases (error ${error.status}).`;
}
