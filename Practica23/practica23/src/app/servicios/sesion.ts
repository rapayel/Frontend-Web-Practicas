import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap, map } from 'rxjs';
import { API_URL } from '../config';

export interface UsuarioSesion {
  id: number;
  nombre: string;
  correo: string;
  rol: 'admin' | 'miembro';
}

interface RespuestaLogin {
  datos: {
    access_token: string;
    token?: string;
    usuario: UsuarioSesion;
  };
}

@Injectable({
  providedIn: 'root'
})
export class SesionService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly _token = signal<string | null>(localStorage.getItem('token'));
  private readonly _usuario = signal<UsuarioSesion | null>(
    JSON.parse(localStorage.getItem('usuario') || 'null')
  );

  readonly token = this._token.asReadonly();
  readonly usuario = this._usuario.asReadonly();
  readonly estaAutenticado = computed(
    () => !!this._token() && this._usuario()?.rol?.toLowerCase() === 'admin'
  );

  iniciarSesion(correo: string, password: string) {
    return this.http.post<any>(`${API_URL}/auth/login`, { correo, password }).pipe(
      map((res) => {
        console.log('RESPUESTA LOGIN:', res);
        return res.datos ?? res.data ?? res;
      }),
      tap((datos) => {
        const usuario = datos.usuario ?? datos.user ?? datos;
        const rol = String(usuario?.rol ?? '').toLowerCase();

        if (rol !== 'admin') {
          throw new Error('Acceso denegado: solo los administradores pueden entrar al panel.');
        }

        const jwt = datos.access_token ?? datos.token ?? '';
        localStorage.setItem('token', jwt);
        localStorage.setItem('usuario', JSON.stringify(usuario));
        this._token.set(jwt);
        this._usuario.set(usuario);
      })
    );
  }

  salir() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    this._token.set(null);
    this._usuario.set(null);
    this.router.navigate(['/login']);
  }
}