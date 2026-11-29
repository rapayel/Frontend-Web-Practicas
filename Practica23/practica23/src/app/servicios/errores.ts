import { HttpErrorResponse } from '@angular/common/http';

export function mensajesErrorHttp(
  error: unknown,
  mensajeGenerico = 'Ocurrió un error inesperado al cargar las clases.',
): string[] {
  if (!(error instanceof HttpErrorResponse)) {
    return [mensajeGenerico];
  }

  if (error.status === 0) {
    return ['No se pudo conectar con el gimnasio. Comprueba que la API esté encendida.'];
  }

  const mensaje: unknown = error.error?.mensaje ?? error.error?.message;
  if (Array.isArray(mensaje)) {
    const mensajes = mensaje.filter((item): item is string => typeof item === 'string');
    return mensajes.length > 0 ? mensajes : [mensajeGenerico];
  }
  if (typeof mensaje === 'string') return [mensaje];

  return [`${mensajeGenerico} (error ${error.status}).`];
}

export function mensajeErrorHttp(error: unknown): string {
  return mensajesErrorHttp(error).join('. ');
}
