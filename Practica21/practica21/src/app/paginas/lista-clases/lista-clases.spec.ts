import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ListaClases } from './lista-clases';
import { routes } from '../../app.routes';
import { API_URL } from '../../config';
import { Clase } from '../../modelos/clase';

describe('ListaClases', () => {
  let component: ListaClases;
  let fixture: ComponentFixture<ListaClases>;
  let http: HttpTestingController;

  const clases: Clase[] = [
    { id: 1, nombre: 'Fuerza', categoria: 'fuerza', descripcion: 'Clase de fuerza', duracionMin: 60, imagen: '/img/clase-01.jpg' },
    { id: 2, nombre: 'Ciclismo', categoria: 'cardio', descripcion: 'Clase de cardio', duracionMin: 45, imagen: '/img/clase-02.jpg' },
    { id: 3, nombre: 'Yoga', categoria: 'flexibilidad', descripcion: 'Clase de movilidad', duracionMin: 50, imagen: '/img/clase-03.jpg' },
    { id: 4, nombre: 'Boxeo', categoria: 'cardio', descripcion: 'Clase de boxeo', duracionMin: 60, imagen: '/img/clase-04.jpg' },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListaClases],
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ListaClases);
    component = fixture.componentInstance;
    fixture.detectChanges();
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

  it('shows classes from the API and filters by category', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelectorAll('.clase-card').length).toBe(4);

    const cardioFilter = Array.from(compiled.querySelectorAll('.filtros button'))
      .find((button) => button.textContent?.trim() === 'cardio');
    cardioFilter?.dispatchEvent(new Event('click'));
    fixture.detectChanges();

    expect(compiled.querySelectorAll('.clase-card').length).toBe(2);
    expect(compiled.querySelector('.clase-card img')?.getAttribute('src')).toContain(API_URL);
  });
});
