import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../config';

export interface Producto {
  id: number;
  nombre: string;
  descripcion: string;
  categoria: string;
  precio: number;
  stock: number;
  icono: string;
  destacado: boolean;
}

/** Catalogo de productos (pedidos-service a traves del BFF). */
@Injectable({ providedIn: 'root' })
export class ProductosService {
  private http = inject(HttpClient);
  private url = `${API_URL}/api/productos`;

  listar(categoria?: string): Observable<Producto[]> {
    const params = categoria ? new HttpParams().set('categoria', categoria) : undefined;
    return this.http.get<Producto[]>(this.url, { params });
  }
}
