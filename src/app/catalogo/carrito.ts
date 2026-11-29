import { Producto } from '../services/productos.service';

/** Linea del carrito: un producto y cuantas unidades se compran. */
export interface LineaCarrito {
  producto: Producto;
  cantidad: number;
}

/** Maximo de caracteres de la descripcion de un pedido (igual que el backend). */
export const MAX_DESCRIPCION = 255;

const CLP = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 });

/** Formatea un monto en pesos chilenos: 899990 -> "$899.990". */
export function formatoCLP(monto: number): string {
  return CLP.format(monto);
}

/** Total del carrito: suma de precio por cantidad. */
export function totalCarrito(lineas: LineaCarrito[]): number {
  return lineas.reduce((suma, l) => suma + l.producto.precio * l.cantidad, 0);
}

/** Cantidad de unidades en el carrito. */
export function unidades(lineas: LineaCarrito[]): number {
  return lineas.reduce((suma, l) => suma + l.cantidad, 0);
}

/**
 * Descripcion del pedido a partir del carrito: "2× Notebook Pro 14, 1× Mouse".
 * Si supera el maximo, se corta y se indica cuantos productos mas incluye.
 */
export function describirCarrito(lineas: LineaCarrito[]): string {
  const partes = lineas.map((l) => `${l.cantidad}× ${l.producto.nombre}`);
  let texto = '';
  for (let i = 0; i < partes.length; i++) {
    const siguiente = texto ? `${texto}, ${partes[i]}` : partes[i];
    const restantes = partes.length - i - 1;
    const sufijo = restantes > 0 ? ` y ${restantes} más` : '';
    if ((siguiente + sufijo).length > MAX_DESCRIPCION) {
      return `${texto} y ${partes.length - i} más`.slice(0, MAX_DESCRIPCION);
    }
    texto = siguiente;
  }
  return texto;
}

/** Agrega una unidad respetando el stock disponible. Devuelve un arreglo nuevo. */
export function agregar(lineas: LineaCarrito[], producto: Producto): LineaCarrito[] {
  const actual = lineas.find((l) => l.producto.id === producto.id);
  if (!actual) {
    return producto.stock > 0 ? [...lineas, { producto, cantidad: 1 }] : lineas;
  }
  if (actual.cantidad >= producto.stock) return lineas;
  return lineas.map((l) => (l.producto.id === producto.id ? { ...l, cantidad: l.cantidad + 1 } : l));
}

/** Quita una unidad; si llega a cero, la linea desaparece. */
export function quitar(lineas: LineaCarrito[], productoId: number): LineaCarrito[] {
  return lineas
    .map((l) => (l.producto.id === productoId ? { ...l, cantidad: l.cantidad - 1 } : l))
    .filter((l) => l.cantidad > 0);
}

/** Elimina el producto del carrito sin importar la cantidad. */
export function eliminar(lineas: LineaCarrito[], productoId: number): LineaCarrito[] {
  return lineas.filter((l) => l.producto.id !== productoId);
}
