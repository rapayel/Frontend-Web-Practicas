import { CanDeactivateFn } from '@angular/router';

export interface PuedeSalir {
  tieneCambiosSinGuardar: () => boolean;
}

export const cambiosSinGuardarGuard: CanDeactivateFn<PuedeSalir> = (componente) => {
  if (componente.tieneCambiosSinGuardar()) {
    return window.confirm('Tienes cambios sin guardar. ¿Seguro que deseas salir?');
  }
  return true;
};