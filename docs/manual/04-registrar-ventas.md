# 4. Registrar ventas

> Manual de usuario de **FALCONTECH Taller** (versión 0.2.2).

Las ventas se anotan en la pestaña **Hoy**, con el día abierto, en la tarjeta **Nueva venta**. Cada venta se guarda en el momento en que pulsas **Agregar venta**.

## 4.1. Elegir el producto o servicio

Hay dos formas de encontrarlo:

**a) Escribiendo en el buscador**

1. Toca **Buscar producto o servicio…** y escribe parte del nombre, por ejemplo `mica` o `a12`. No importan las mayúsculas ni las tildes (`camara` encuentra *Protector de cámara*).
2. Debajo aparecen hasta 12 resultados con su precio, por ejemplo **Mica hidrogel antiespía · 3 500**. Los que se cobran en otra moneda lo indican: **Desbloqueo iPhone · 20 USD**.
3. Toca el que corresponda.

<!-- CAPTURA: 04-buscar.png | Buscador con «mica» escrito y la lista de resultados con sus precios -->
> 📷 Captura pendiente: el buscador con «mica» escrito y los resultados con sus precios.

**b) Por categoría**

1. Toca una de las categorías que hay debajo del buscador: *Software*, *Micas y protección*, *Reparaciones*, *Pantallas* o *Accesorios*.
2. Aparecen los productos de esa categoría (hasta 12). Toca el que corresponda.

<!-- CAPTURA: 04-categorias.png | Categoría Pantallas seleccionada con su lista de pantallas y precios -->
> 📷 Captura pendiente: la categoría «Pantallas» elegida con su lista de productos.

## 4.2. Completar y guardar la venta

Al tocar un producto se abre el formulario con los datos del catálogo ya puestos:

| Campo | Qué poner |
| --- | --- |
| **Producto o servicio** | Viene del catálogo. Se puede corregir. |
| **Cantidad** | Cuántas unidades. Por defecto 1. |
| **Precio unitario** | El precio de **una** unidad. Viene el del catálogo; cámbialo si se cobró otro. |
| **Pago** | Cómo pagó el cliente: **Efectivo CUP**, **Transferencia**, **USD** o **EUR**. |
| **Costo de pieza (unidad)** | Lo que costó la pieza de **una** unidad (por ejemplo, la pantalla). Viene el del catálogo. Para servicios sin pieza, 0. |
| **Moneda del costo** | En qué moneda se pagó la pieza. Por defecto CUP. |
| **Cliente** | **hombre**, **mujer** o **—** si no se quiere anotar. |
| **Nota** | Opcional: modelo del equipo, nombre del cliente, detalle de la reparación… |

Pulsa **Agregar venta**. Sale el aviso **Venta agregada**, el formulario se cierra y la venta aparece arriba en la lista **Ventas**. Los **Totales** se actualizan solos.

Si te equivocaste antes de guardar, pulsa **Cancelar** y el formulario se cierra sin guardar nada.

<!-- CAPTURA: 04-formulario-venta.png | Formulario de Nueva venta con «Pantalla Galaxy A12», precio 25 000, costo 14 000, pago Efectivo CUP, cliente hombre y nota -->
> 📷 Captura pendiente: el formulario de venta lleno para «Pantalla Galaxy A12» (precio 25 000, costo 14 000).

**Ejemplo.** Se cambió la pantalla de un Galaxy A12 y el cliente pagó en efectivo:

1. Buscar `a12` → tocar **Pantalla Galaxy A12 · 25 000**.
2. Cantidad 1, precio 25 000, pago **Efectivo CUP**, costo de pieza 14 000 (CUP), cliente **hombre**, nota `A12 de Yoel`.
3. **Agregar venta**. Esa venta deja 25 000 − 14 000 = **11 000 CUP** de ganancia.

## 4.3. La lista de ventas del día

La tarjeta **Ventas (N)** muestra, de la más nueva a la más vieja:

- **Hora** en que se anotó,
- **Producto** (y la nota debajo, en gris),
- **Cant.**,
- **Cobrado** = precio × cantidad, con la moneda si no es CUP (**TR** = transferencia, **USD**, **EUR**),
- **Costo** = costo de pieza × cantidad, si tiene.

Al final de la lista salen los gastos del día, en negativo.

<!-- CAPTURA: 04-lista-ventas.png | Tarjeta Ventas con varias ventas en CUP, transferencia y USD, y un gasto al final -->
> 📷 Captura pendiente: la lista de ventas del día con varias formas de pago y un gasto al final.

## 4.4. Borrar una venta equivocada

Las ventas no se editan: si una quedó mal, se borra y se anota de nuevo.

1. En la lista **Ventas**, toca la **×** roja de esa fila.
2. Confirma **¿Borrar esta línea?** con **Aceptar**.

Solo se puede borrar mientras el día está abierto.
