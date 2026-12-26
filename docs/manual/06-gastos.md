# 6. Gastos del día y catálogo de gastos

> Manual de usuario de **FALCONTECH Taller** (versión 0.2.2).

Los **gastos** son los insumos y otras cosas que se gastan en el día: micas que se usaron, cables, adaptadores, la cuenta de iCloud… Se restan de la ganancia. **Renta, fondo y aguinaldo no son gastos**: los calcula la app sola al cerrar el día (capítulo 7).

## 6.1. Anotar un gasto

Con el día abierto, en **Hoy**, baja a la tarjeta **Gastos del día**.

1. Toca uno de los botones del catálogo de gastos, por ejemplo **Mica antiespía · 1 500**. Se llenan la descripción, el monto, la moneda y la marca de efectivo.
2. Pon la **cantidad**. Ejemplo: se usaron 2 micas antiespía → cantidad 2.
3. Revisa el **Monto por unidad** y la moneda.
4. Marca **Sale del efectivo de hoy** solo si ese gasto se pagó con el dinero de la caja de hoy (ver 6.2).
5. Pulsa **Agregar gasto**. Sale el aviso **Gasto agregado**.

El gasto aparece al final de la lista **Ventas**, en negativo: *Gasto: Mica antiespía · 2 · −3 000*.

**Un gasto que no está en el catálogo:** escribe tú la **Descripción**, la cantidad y el **Monto por unidad**, elige la moneda y pulsa **Agregar gasto**.

<!-- CAPTURA: 06-gasto-del-dia.png | Tarjeta Gastos del día con los botones del catálogo, «Mica antiespía» elegida y cantidad 2 -->
> 📷 Captura pendiente: la tarjeta «Gastos del día» con «Mica antiespía» elegida y cantidad 2.

Para borrar un gasto mal anotado, toca su **×** en la lista y confirma.

## 6.2. «Sale del efectivo de hoy»: cuándo marcarlo

- **Sin marcar** (lo normal para los insumos del catálogo): el gasto **baja la ganancia**, pero **no se saca dinero de la caja**. Es el caso de las micas o cables que ya estaban comprados: se descuenta su valor para que la ganancia sea real, pero hoy no se pagó nada.
- **Marcado**: el gasto baja la ganancia **y además** se resta del efectivo que queda al cerrar. Úsalo cuando ese día se pagó algo con el dinero de la caja (por ejemplo, se compró un cable en la calle con el efectivo del día).

En la lista, los gastos marcados llevan la etiqueta **efectivo**.

## 6.3. Ejemplo (30 de noviembre)

Ese día se anotaron estos gastos, ninguno salió del efectivo:

| Gasto | Cantidad | Por unidad | Total |
| --- | ---: | ---: | ---: |
| Mica antiespía | 2 | 1 500 | 3 000 |
| Mica transparente | 6 | 1 000 | 6 000 |
| Protector de cámara (escrito a mano) | 1 | 1 000 | 1 000 |
| **Total de gastos** | | | **10 000** |

Esos 10 000 CUP se restan de la ganancia del día, pero no del efectivo de la caja.

## 6.4. El catálogo de gastos

Se edita en la pestaña **Catálogo**, abajo del todo, en la tarjeta **Catálogo de gastos**.

<!-- CAPTURA: 06-catalogo-gastos.png | Tarjeta Catálogo de gastos con sus filas (nombre, monto, moneda, casilla Efectivo, ×) y la fila Agregar gasto -->
> 📷 Captura pendiente: la tarjeta «Catálogo de gastos» con sus filas y «Agregar gasto».

- **Cambiar** un gasto: edita su nombre, monto, moneda o la casilla **Efectivo** y sal del campo; se guarda solo (**Guardado**). La casilla **Efectivo** decide si, al elegir ese gasto, **Sale del efectivo de hoy** viene marcado.
- **Agregar** un gasto: abajo, en **Agregar gasto**, escribe el nombre y el monto y pulsa **Agregar** (se crea en CUP y sin marca de efectivo).
- **Quitar** un gasto: toca su **×** y confirma **¿Quitar este gasto del catálogo?**.

El catálogo de gastos viaja junto con el de productos al usar **Exportar catálogo** / **Importar catálogo** (capítulo 5).
