# 5. Catálogo de productos y servicios

> Manual de usuario de **FALCONTECH Taller** (versión 0.2.2).

En la pestaña **Catálogo** están todos los productos y servicios con su precio, moneda y costo. Es lo que aparece al buscar o elegir una categoría en **Nueva venta**. Los cambios se guardan **solo en el equipo donde se hacen**.

<!-- CAPTURA: 05-catalogo.png | Pestaña Catálogo con la categoría Software y sus filas editables (nombre, precio, moneda, costo, ×) -->
> 📷 Captura pendiente: la pestaña Catálogo con la categoría «Software» y sus filas editables.

## 5.1. Cambiar un precio, una moneda o un costo

1. Entra en **Catálogo** y busca la categoría (*Software*, *Micas y protección*, *Reparaciones*, *Pantallas*, *Accesorios* u otras que se hayan creado).
2. En la fila del producto, cambia lo que haga falta:
   - **Nombre**,
   - **Precio** (el de una unidad),
   - **Moneda** en que se cobra: CUP, TRANSF, USD o EUR,
   - **Costo** de la pieza (deja 0 si es un servicio).
3. Sal del campo (toca fuera o pasa al siguiente). Sale el aviso **Guardado**.

No hay botón de guardar: cada cambio se guarda al salir del campo.

**Ejemplo.** La pantalla del Galaxy A12 ahora cuesta 15 000 y se cobra a 26 000: en su fila, pon **Precio** 26000 y **Costo** 15000.

Los cambios valen para las **ventas nuevas**. Las ventas ya anotadas conservan el precio y el costo con que se anotaron.

## 5.2. Agregar un producto

1. Baja hasta **Agregar**.
2. **Categoría**: escribe una existente (al escribir, el equipo sugiere las que hay) o una nueva. Si la dejas vacía, va a **Otros**.
3. **Nombre**, **Precio** y **Costo**.
4. Pulsa **Agregar**.

El producto se agrega con moneda **CUP**. Si se cobra en USD o EUR, cambia la moneda en su fila después de agregarlo.

También se puede agregar un producto **en el momento de venderlo**, con la casilla **Agregar al catálogo** (capítulo 4, apartado 4.7).

<!-- CAPTURA: 05-agregar-producto.png | Fila Agregar del catálogo con categoría, nombre, precio y costo escritos -->
> 📷 Captura pendiente: la fila «Agregar» con un producto nuevo escrito.

## 5.3. Quitar un producto

1. Toca la **×** roja al final de su fila.
2. Confirma **¿Quitar del catálogo?**.

Quitarlo del catálogo no borra las ventas que ya se hicieron de ese producto: siguen en los días, en los reportes y en lo más vendido.

## 5.4. Pasar el catálogo a otro equipo

Para que todos los equipos tengan los mismos precios:

1. En el equipo con el catálogo bueno, en **Catálogo**, pulsa **Exportar catálogo**. Se descarga el archivo `falcontech_catalogo.json`, que incluye **también el catálogo de gastos**.
2. Mándalo al otro equipo (WhatsApp, Telegram, cable, memoria…).
3. En el otro equipo, en **Catálogo**, pulsa **Importar catálogo** y elige el archivo.
4. Confirma **¿Reemplazar el catálogo de este equipo?**. Sale el aviso **Catálogo importado**.

<!-- CAPTURA: 05-exportar-importar.png | Botones Exportar catálogo e Importar catálogo y el aviso de reemplazar -->
> 📷 Captura pendiente: los botones «Exportar catálogo» e «Importar catálogo» con la pregunta de reemplazar.

> Atención: importar **reemplaza** todo el catálogo (y el de gastos) del equipo por el del archivo. Lo que se había cambiado solo en ese equipo se pierde.
