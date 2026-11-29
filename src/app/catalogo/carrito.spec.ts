import { describe, it, expect } from 'vitest';
import { Producto } from '../services/productos.service';
import {
  LineaCarrito, MAX_DESCRIPCION, agregar, describirCarrito, eliminar, formatoCLP, quitar, totalCarrito, unidades
} from './carrito';

const prod = (id: number, precio: number, stock = 5, nombre = `Producto ${id}`): Producto => ({
  id, nombre, descripcion: '', categoria: 'Audio', precio, stock, icono: '🎧', destacado: false
});

describe('Carrito de compras', () => {
  it('agrega productos y suma unidades del mismo producto', () => {
    let c: LineaCarrito[] = [];
    c = agregar(c, prod(1, 1000));
    c = agregar(c, prod(1, 1000));
    c = agregar(c, prod(2, 500));
    expect(c.length).toBe(2);
    expect(unidades(c)).toBe(3);
    expect(totalCarrito(c)).toBe(2500);
  });

  it('no supera el stock disponible ni agrega productos agotados', () => {
    let c: LineaCarrito[] = [];
    const p = prod(1, 1000, 2);
    c = agregar(agregar(agregar(c, p), p), p);
    expect(c[0].cantidad).toBe(2);
    expect(agregar([], prod(9, 100, 0))).toEqual([]);
  });

  it('quitar resta una unidad y elimina la linea al llegar a cero', () => {
    let c = agregar(agregar([], prod(1, 1000)), prod(1, 1000));
    c = quitar(c, 1);
    expect(c[0].cantidad).toBe(1);
    expect(quitar(c, 1)).toEqual([]);
  });

  it('eliminar saca el producto completo', () => {
    const c = agregar(agregar([], prod(1, 1000)), prod(2, 10));
    expect(eliminar(c, 1).map((l) => l.producto.id)).toEqual([2]);
  });

  it('describe el carrito como texto para el pedido', () => {
    const c = agregar(agregar(agregar([], prod(1, 1, 5, 'Mouse')), prod(1, 1, 5, 'Mouse')), prod(2, 1, 5, 'Teclado'));
    expect(describirCarrito(c)).toBe('2× Mouse, 1× Teclado');
  });

  it('una descripcion muy larga se corta e indica cuantos productos faltan', () => {
    let c: LineaCarrito[] = [];
    for (let i = 1; i <= 12; i++) c = agregar(c, prod(i, 1, 5, `Producto con un nombre bastante largo ${i}`));
    const texto = describirCarrito(c);
    expect(texto.length).toBeLessThanOrEqual(MAX_DESCRIPCION);
    expect(texto).toMatch(/ y \d+ más$/);
  });

  it('formatea montos en pesos chilenos', () => {
    expect(formatoCLP(899990)).toContain('899.990');
  });
});
