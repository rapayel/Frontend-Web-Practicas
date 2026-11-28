import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { routes } from '../../app.routes';
import { Catalogo } from '../../servicios/catalogo';
import { API_URL } from '../../config';
import { Clase } from '../../modelos/clase';
import { FormularioClase } from './formulario-clase';

describe('FormularioClase', () => {
  let component: FormularioClase;
  let fixture: ComponentFixture<FormularioClase>;
  let catalogo: Catalogo;
  let http: HttpTestingController;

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
    fixture.detectChanges();
    const clases: Clase[] = Array.from({ length: 8 }, (_, index) => ({
      id: index + 1,
      nombre: `Clase ${index + 1}`,
      categoria: 'fuerza',
      descripcion: 'Clase de prueba',
      duracionMin: 45,
      imagen: `/img/clase-0${index + 1}.jpg`,
    }));
    http.expectOne(`${API_URL}/clases`).flush({
      data: clases,
      meta: { ruta: '/clases', duracionMs: 1, timestamp: new Date().toISOString() },
    });
    await fixture.whenStable();
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('rejects a duration that is not a multiple of five', () => {
    component.formulario.setValue({
      nombre: 'Pilates',
      categoria: 'flexibilidad',
      descripcion: 'Ejercicios de control y movilidad.',
      duracionMin: 47,
      imagen: '/img/clase-01.jpg',
    });

    component.guardar();
    fixture.detectChanges();

    expect(component.formulario.controls.duracionMin.hasError('multiploDeCinco')).toBe(true);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'La duración debe ser en bloques de 5 minutos.',
    );
    expect(component.objetoListo()).toBeNull();
    expect(catalogo.clases().length).toBe(8);
  });

  it('shows the valid class payload without adding it to the catalog', () => {
    component.formulario.setValue({
      nombre: 'Pilates',
      categoria: 'flexibilidad',
      descripcion: 'Ejercicios de control y movilidad.',
      duracionMin: 50,
      imagen: '/img/clase-01.jpg',
    });

    component.guardar();
    fixture.detectChanges();

    expect(component.objetoListo()).toEqual({
      nombre: 'Pilates',
      categoria: 'flexibilidad',
      descripcion: 'Ejercicios de control y movilidad.',
      duracionMin: 50,
      imagen: '/img/clase-01.jpg',
    });
    const resultado = (fixture.nativeElement as HTMLElement).querySelector('.resultado');
    expect(resultado?.textContent).toContain('Objeto listo para enviar');
    expect(resultado?.querySelector('pre')?.textContent).toContain('"nombre": "Pilates"');
    expect(catalogo.clases().length).toBe(8);
  });
});
