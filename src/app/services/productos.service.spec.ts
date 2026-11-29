import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ProductosService } from './productos.service';
import { API_URL } from '../config';

describe('ProductosService', () => {
  let service: ProductosService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(ProductosService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lista el catalogo completo con GET', () => {
    service.listar().subscribe((res) => expect(res).toEqual([]));
    const req = http.expectOne(`${API_URL}/api/productos`);
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('filtra por categoria con el parametro categoria', () => {
    service.listar('Audio').subscribe();
    const req = http.expectOne((r) => r.url === `${API_URL}/api/productos` && r.params.get('categoria') === 'Audio');
    req.flush([]);
  });
});
