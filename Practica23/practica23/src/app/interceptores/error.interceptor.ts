import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { SesionService } from '../servicios/sesion';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const sesion = inject(SesionService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !req.url.includes('/auth/login')) {
        sesion.salir();
      }
      return throwError(() => error);
    })
  );
};