# FALCONTECH Taller

App del taller FALCONTECH (Mónaco, Diez de Octubre, La Habana): ventas, cierre del día y reportes.

**Abrir:** https://alainbit88.github.io/falcontech-taller/

## Cómo funciona
- Funciona **sin internet**: la primera vez se abre con conexión y luego queda instalada.
- Se instala en **Windows** (Chrome/Edge → "Instalar app"), **Android** (Chrome → "Agregar a pantalla principal") y **iPhone** (Safari → Compartir → "Agregar a inicio").
- Los datos se guardan **en cada equipo**, no en internet. Este repositorio solo tiene el código.
- **El día se cierra en el mismo equipo donde se abrió.** Al cerrarlo queda bloqueado.
- Los días cerrados se exportan como archivo y se importan en otro equipo (por ejemplo, la PC con Windows) para consultarlos.

## Qué tiene (v0.2.3)
- Catálogo con precios y costos (cargado con los precios más cobrados en noviembre de 2026), editable.
- Venta rápida: buscar o elegir categoría, cantidad, precio, forma de pago (efectivo CUP, transferencia, USD, EUR), costo de la pieza, cliente y nota.
- Gastos del día con catálogo de gastos (se eligen como las ventas) y marca de si salen del efectivo.
- Cierre del día: pregunta quiénes trabajaron (Ambos, Alain o Daniel) y calcula solo el reparto: renta, fondo (si a cada uno le tocan al menos 3 000 CUP), aguinaldo (deja la base en múltiplo de 1 000) y el 30 % de la ganancia. Permite pagar parte en USD o EUR.
- Lo que quedó en efectivo en CUP, USD y EUR, guardado con el día.
- v0.2.1: la base del 30 % incluye las ventas en USD y EUR convertidas a CUP (1 USD = 950, 1 EUR = 1 000 por defecto, se cambian en Ajustes). Si el efectivo CUP no alcanza para pagar a Alain y Daniel, el cierre paga lo mínimo en USD (múltiplos de 5; si trabajan ambos, lo mismo a cada uno; si con 5 USD basta, pregunta quién los coge y recuerda quién fue la última vez).
- v0.2.2: en Nueva venta, si el nombre no está en el catálogo (comparado sin mayúsculas, tildes ni espacios de más) aparece marcada la casilla «Agregar al catálogo» con su categoría (las existentes, «Otros» o una nueva); al agregar la venta se guarda también en el catálogo. Si el nombre ya existe, la casilla no sale y el catálogo no cambia aunque se cobre otro precio.
- v0.2.3: icono nuevo (teléfono con rayo y llave) en lugar de las letras FT.
- Historial, reportes por fechas, lo más vendido y descarga para Excel (CSV).

## Próximo
- Órdenes de reparación (recibido, en reparación, listo, entregado).
- Inventario.
- Sincronización automática de días cerrados cuando haya internet.

## Ramas
- `main`: la app común que se publica (Windows, Android y iPhone usan la misma).
- `windows`, `android`, `apple`, `linux`: para cambios de un solo sistema y la futura versión Linux.
