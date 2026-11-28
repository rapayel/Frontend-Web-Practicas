import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { routes } from '../../app.routes';
import { Catalogo } from '../../servicios/catalogo';
import { API_URL } from '../../config';
import { Clase } from '../../modelos/clase';
import { FormularioClase } from './formulario-clase';
import { vi } from 'vitest';

describe('FormularioClase', () => {
  let component: FormularioClase;
  let fixture: ComponentFixture<FormularioClase>;
  let catalogo: Catalogo;
  let http: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormularioClase],
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(FormularioClase);
    component = fixture.componentInstance;
    catalogo = TestBed.inject(Catalogo);
    router = TestBed.inject(Router);
    fixture.detectChanges();
    http.expectOne(`${API_URL}/clases`).flush({ data: [], meta: {} });
    await fixture.whenStable();
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  function llenarFormulario(duracionMin: number): void {
    component.formulario.setValue({
      nombre: 'Pilates',
      categoria: 'flexibilidad',
      descripcion: 'Ejercicios de control y movilidad.',
      duracionMin,
      imagen: '/img/clase-01.jpg',
    });
  }

  it('rejects a duration that is not a multiple of five', () => {
    llenarFormulario(47);
    component.guardar();
    fixture.detectChanges();

    expect(component.formulario.controls.duracionMin.hasError('multiploDeCinco')).toBe(true);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'La duración debe ser en bloques de 5 minutos.',
    );
    http.expectNone(`${API_URL}/clases`, 'No debe guardar una forma inválida');
  });

  it('creates a class, reloads the catalog, and navigates to the list', () => {
    const recargar = vi.spyOn(catalogo, 'recargar').mockImplementation(() => undefined);
    const navegar = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    llenarFormulario(50);
    component.guardar();
    fixture.detectChanges();

    const request = http.expectOne(`${API_URL}/clases`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      nombre: 'Pilates',
      categoria: 'flexibilidad',
      descripcion: 'Ejercicios de control y movilidad.',
      duracionMin: 50,
      imagen: '/img/clase-01.jpg',
    });
    expect(component.guardando()).toBe(true);

    request.flush({ data: { id: 9, ...request.request.body }, meta: {} });
    fixture.detectChanges();
    expect(component.guardando()).toBe(false);
    expect(recargar).toHaveBeenCalledOnce();
    expect(navegar).toHaveBeenCalledWith(['/clases']);
  });

  it('shows validation errors returned by the API', () => {
    llenarFormulario(50);
    component.guardar();

    http.expectOne(`${API_URL}/clases`).flush(
      { message: ['el nombre ya existe', 'la descripción no es válida'] },
      { status: 400, statusText: 'Bad Request' },
    );
    fixture.detectChanges();

    expect(component.guardando()).toBe(false);
    expect(component.erroresServidor()).toEqual([
      'el nombre ya existe',
      'la descripción no es válida',
    ]);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('el nombre ya existe');
  });
});
