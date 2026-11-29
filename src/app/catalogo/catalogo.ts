import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MsalService } from '@azure/msal-angular';
import { Producto, ProductosService } from '../services/productos.service';
import { PedidosService } from '../services/pedidos.service';
import { mensajeDeError, validarPedido } from '../pedidos/validacion';
import {
  LineaCarrito, agregar, describirCarrito, eliminar, formatoCLP, quitar, totalCarrito, unidades
} from './carrito';

/** Colores de fondo de cada categoria en las tarjetas. */
const ESTILO_CATEGORIA: Record<string, string> = {
  'Computación': 'cat-azul',
  'Smartphones': 'cat-violeta',
  'Audio': 'cat-rosa',
  'Accesorios': 'cat-verde'
};

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.css'
})
export class Catalogo implements OnInit {
  private productosService = inject(ProductosService);
  private pedidosService = inject(PedidosService);
  private auth = inject(MsalService);

  readonly productos = signal<Producto[]>([]);
  readonly cargando = signal(true);
  readonly categoria = signal('');
  readonly busqueda = signal('');
  readonly carrito = signal<LineaCarrito[]>([]);
  readonly nombre = signal('');
  readonly email = signal('');
  readonly error = signal('');
  readonly exito = signal('');
  readonly enviando = signal(false);

  readonly formato = formatoCLP;

  readonly categorias = computed(() => [...new Set(this.productos().map((p) => p.categoria))]);

  readonly filtrados = computed(() => {
    const cat = this.categoria();
    const texto = this.busqueda().trim().toLowerCase();
    return this.productos().filter(
      (p) =>
        (!cat || p.categoria === cat) &&
        (!texto || p.nombre.toLowerCase().includes(texto) || p.descripcion.toLowerCase().includes(texto))
    );
  });

  readonly total = computed(() => totalCarrito(this.carrito()));
  readonly unidades = computed(() => unidades(this.carrito()));

  ngOnInit(): void {
    // datos del cliente: se completan con la cuenta de Azure AD (se pueden editar)
    const cuenta = this.auth.instance.getActiveAccount() ?? this.auth.instance.getAllAccounts()[0];
    this.nombre.set(cuenta?.name ?? '');
    this.email.set(cuenta?.username ?? '');

    this.productosService.listar().subscribe({
      next: (data) => {
        this.productos.set(data);
        this.cargando.set(false);
      },
      error: (err) => {
        this.cargando.set(false);
        this.error.set(mensajeDeError(err, 'cargar el catálogo'));
      }
    });
  }

  estilo(categoria: string): string {
    return ESTILO_CATEGORIA[categoria] ?? 'cat-azul';
  }

  cantidadEnCarrito(id: number): number {
    return this.carrito().find((l) => l.producto.id === id)?.cantidad ?? 0;
  }

  agregar(p: Producto) {
    this.exito.set('');
    this.carrito.update((c) => agregar(c, p));
  }

  quitar(id: number) {
    this.carrito.update((c) => quitar(c, id));
  }

  eliminar(id: number) {
    this.carrito.update((c) => eliminar(c, id));
  }

  confirmar() {
    const lineas = this.carrito();
    if (!lineas.length) return;

    const datos = {
      nombre: this.nombre(),
      email: this.email(),
      descripcion: describirCarrito(lineas),
      total: String(this.total())
    };
    const errores = validarPedido(datos);
    if (errores.length) {
      this.error.set(errores.join('. '));
      return;
    }

    this.error.set('');
    this.enviando.set(true);
    this.pedidosService
      .crear({
        cliente: { nombre: datos.nombre.trim(), email: datos.email.trim() },
        descripcion: datos.descripcion,
        total: this.total()
      })
      .subscribe({
        next: (pedido) => {
          this.enviando.set(false);
          this.carrito.set([]);
          this.exito.set(`¡Pedido #${pedido.id} confirmado! Ya aparece en Pedidos y en la Analítica en vivo.`);
        },
        error: (err) => {
          this.enviando.set(false);
          this.error.set(mensajeDeError(err, 'confirmar el pedido'));
        }
      });
  }
}
