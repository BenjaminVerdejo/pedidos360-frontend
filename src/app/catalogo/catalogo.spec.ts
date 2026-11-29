import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { MsalService } from '@azure/msal-angular';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { Catalogo } from './catalogo';
import { API_URL } from '../config';

const PRODUCTOS = [
  { id: 1, nombre: 'Notebook Pro 14', descripcion: 'Potente', categoria: 'Computación', precio: 899990, stock: 3, icono: '💻', destacado: true },
  { id: 2, nombre: 'Audífonos ANC', descripcion: 'Cancelación de ruido', categoria: 'Audio', precio: 149990, stock: 10, icono: '🎧', destacado: false }
];

const cuenta = { name: 'Ana Pérez', username: 'ana@duocuc.cl' };

describe('Catalogo', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Catalogo],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MsalService, useValue: { instance: { getActiveAccount: () => cuenta, getAllAccounts: () => [cuenta] } } }
      ]
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  function crear() {
    const fixture = TestBed.createComponent(Catalogo);
    fixture.detectChanges();
    http.expectOne(`${API_URL}/api/productos`).flush(PRODUCTOS);
    fixture.detectChanges();
    return fixture;
  }

  it('muestra los productos y completa los datos del cliente con la cuenta', () => {
    const fixture = crear();
    const comp = fixture.componentInstance;
    expect(comp.productos().length).toBe(2);
    expect(comp.nombre()).toBe('Ana Pérez');
    expect(comp.email()).toBe('ana@duocuc.cl');
    expect((fixture.nativeElement as HTMLElement).querySelectorAll('.producto').length).toBe(2);
  });

  it('filtra por categoria y por texto', () => {
    const comp = crear().componentInstance;
    comp.categoria.set('Audio');
    expect(comp.filtrados().map((p) => p.id)).toEqual([2]);
    comp.categoria.set('');
    comp.busqueda.set('notebook');
    expect(comp.filtrados().map((p) => p.id)).toEqual([1]);
  });

  it('confirmar crea un pedido con la descripcion y el total del carrito', () => {
    const comp = crear().componentInstance;
    comp.agregar(comp.productos()[0]);
    comp.agregar(comp.productos()[1]);
    comp.agregar(comp.productos()[1]);
    expect(comp.total()).toBe(899990 + 2 * 149990);

    comp.confirmar();
    const req = http.expectOne(`${API_URL}/api/pedidos`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      cliente: { nombre: 'Ana Pérez', email: 'ana@duocuc.cl' },
      descripcion: '1× Notebook Pro 14, 2× Audífonos ANC',
      total: 1199970
    });
    req.flush({ id: 15 });

    expect(comp.carrito()).toEqual([]);
    expect(comp.exito()).toContain('#15');
  });

  it('no envia el pedido si el email no es valido', () => {
    const comp = crear().componentInstance;
    comp.agregar(comp.productos()[0]);
    comp.email.set('correo-malo');
    comp.confirmar();
    http.expectNone(`${API_URL}/api/pedidos`);
    expect(comp.error()).toContain('email');
  });

  it('muestra un error controlado si el catalogo no carga', () => {
    const fixture = TestBed.createComponent(Catalogo);
    fixture.detectChanges();
    http.expectOne(`${API_URL}/api/productos`).flush({}, { status: 500, statusText: 'Error' });
    expect(fixture.componentInstance.error()).not.toBe('');
  });
});
