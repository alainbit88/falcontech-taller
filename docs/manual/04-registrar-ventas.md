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

## 4.5. Ventas en USD, EUR o por transferencia

- Elige en **Pago** la forma en que pagó el cliente. El **precio** se escribe **en esa moneda**: una eSIM cobrada en dólares es precio `20` y pago **USD**, no 19 000.
- Una venta en dos monedas (por ejemplo, parte en USD y parte en CUP) se anota como **dos ventas**: una con lo cobrado en USD y otra con lo cobrado en CUP. Pon la misma nota en las dos para reconocerlas.
- En **Totales** cada moneda se suma por separado (Efectivo CUP, Transferencia, USD, EUR). Para la **ganancia**, los USD y EUR se convierten a CUP con las tasas de **Ajustes** (por defecto 1 USD = 950 y 1 EUR = 1 000). Debajo de los totales se ve la tasa usada.
- La **transferencia** cuenta para la ganancia, pero no está en la caja: no forma parte del efectivo que queda al cerrar.

## 4.6. El costo de la pieza

- El costo es lo que se pagó por la pieza que se puso: pantalla, batería, puerto de carga…
- Se escribe por **unidad**; la app lo multiplica por la cantidad.
- Si la pieza se pagó en USD, elige **USD** en **Moneda del costo**: se resta de los USD de la caja y se convierte a CUP para la ganancia.
- La app **resta el costo** de la ganancia y también del efectivo que queda, porque se supone que la pieza se pagó con el dinero del día. Por eso **no hace falta** anotar el costo de la pieza también como gasto.

## 4.7. Un producto que no está en el catálogo

**a) Venderlo sin guardarlo en el catálogo**

1. Escribe el nombre en el buscador, por ejemplo `Pantalla Moto G24`.
2. Al final de los resultados aparece **+ Otro: "Pantalla Moto G24"**. Tócalo.
3. El formulario se abre con ese nombre, el precio vacío y el costo en 0. Completa precio, pago y costo.

**b) Venderlo y agregarlo al catálogo a la vez** (desde la versión 0.2.2)

Cuando el nombre del producto **no existe** en el catálogo, debajo de la nota aparece marcada la casilla **Agregar al catálogo** con su **Categoría**:

1. Deja la casilla marcada.
2. Elige la categoría: una de las existentes, **Otros** o **+ Nueva categoría…** (entonces escribe el nombre de la nueva categoría en el campo que aparece).
3. Completa la venta y pulsa **Agregar venta**. Sale el aviso **Venta agregada y guardada en el catálogo**.

El producto queda en el catálogo con el **precio, la moneda y el costo** de esa venta, y la próxima vez aparece en el buscador.

<!-- CAPTURA: 04-agregar-al-catalogo.png | Formulario con un producto nuevo («Pantalla Moto G24») y la casilla Agregar al catálogo marcada con la categoría Pantallas -->
> 📷 Captura pendiente: venta de un producto nuevo con la casilla «Agregar al catálogo» marcada y la categoría elegida.

Detalles importantes:

- Si al empezar elegiste una categoría con los botones, la casilla propone esa categoría; si no, propone **Otros**.
- Si no quieres guardarlo en el catálogo, **desmarca** la casilla antes de pulsar **Agregar venta**.
- Si elegiste **+ Nueva categoría…** y dejaste el nombre vacío, la app avisa: *«Escribe la nueva categoría o desmarca "Agregar al catálogo".»*
- La app compara los nombres **sin mayúsculas, sin tildes y sin espacios de más**: `mica  HIDROGEL antiespia` es el mismo producto que *Mica hidrogel antiespía*, así que la casilla no sale.
- **Un producto que ya existe nunca se cambia desde aquí**, aunque se cobre otro precio en esa venta. Para cambiar el precio de verdad, usa la pestaña **Catálogo** (capítulo 5).
