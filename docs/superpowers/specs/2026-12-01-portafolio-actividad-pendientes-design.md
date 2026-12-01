# Portafolio: lista primero, actividad actual y pendientes

Fecha: 2026-12-01 · Tamaño: cambio pequeño (diseño corto).

## Por qué

En el portafolio el usuario quiere ver **primero sus charters** y, en cada fila, en qué va el proyecto: avance real contra previsto, la actividad en curso y lo atrasado. La mini curva S y el chip de estado dicen menos que eso.

## Qué cambia (decidido por el usuario)

1. **Orden:** encabezado → filtros → **lista de charters** → tablero (semáforo por área y categoría). El tablero sigue filtrando la lista al pulsarlo.
2. **Avance:** real y previsto a la fecha del último corte, rotulados: «Real 26,9 % · Previsto 38,2 %», con la barra de siempre (color del semáforo y marca del previsto).
3. **Columna «Curva S» → «Actividad actual».**
4. **Columna «Estado» → «Pendientes»** = lo atrasado al corte (opción a).
5. **Sin corte = plan a hoy:** «Previsto a hoy 12,0 %», la actividad que toca hoy según el cronograma marcada «según plan» y Pendientes «—».

## Enfoques

- **A) Calcular en la API (elegido).** Función pura en el motor que lee la foto del último corte (o el cronograma vigente si no hay corte) y `listarCharters` la agrega al resumen. Sin migraciones; vale también para los cortes ya registrados.
- B) Guardarlo en el corte al registrarlo: migración y relleno de cortes viejos, sin ventaja.
- C) Pedir el detalle de cada charter desde la web: N peticiones por carga. Descartado.

## Diseño

**Motor (`packages/shared/src/calculo/situacion.ts`), puro:**

- `situacionDeFoto(foto, fecha, terminadas, reglas)` → `{ actividades, conRetraso, vencidas }`. Calcula con `raicesDeFoto` + `calcularCronograma` el estado de cada hoja.
  - `actividades`: hojas a medias (0 < % < 100), por ítem. Si no hay, la primera hoja por ítem que no llegó al 100 %. Si todas llegaron, vacía (la web dice «Terminado»).
  - `conRetraso`: hojas en `en_atencion`, `en_riesgo` o `atrasada`. `vencidas`: hojas `vencida`.
- `situacionDelPlan(acts, hoy, reglas)` → `{ pv, actividades }` sin avances reales: `pv` del proyecto a hoy y las hojas programadas con inicio ≤ hoy ≤ fin, en el orden del cronograma. Antes del inicio, la primera hoja; después del fin, vacía. Sin hojas programadas, la API manda `plan: null`.
- Cada actividad va como `{ item, nombre }`.

**Esquema (`CharterResumen`):** `ultimoCorte` suma `actividades` y `conRetraso` (ya trae `vencidas`). Campo nuevo `plan: { pv, actividades } | null`, que solo se llena cuando no hay corte.

**API (`listarCharters`):** reutiliza la foto que ya carga para el semáforo del último corte. Para los charters sin corte, lee sus actividades en **una** consulta (`inArray`) y calcula el plan con la fecha de hoy de Bogotá y las reglas del charter.

**Web (`FilaCharter`, `Portafolio`):**

- Columnas: Charter · (Dueño en «Todos») · Avance · Actividad actual · Pendientes · Último corte.
- Actividad: «ítem nombre» en hasta 2 líneas; si hay más, «y N más». Sin corte, rótulo «según plan».
- Pendientes: «3 con retraso» (texto naranja) y «1 vencida» (vinotinto); sin nada atrasado, «Al día» (verde); sin corte, «—».
- El semáforo global queda en el color de la barra de avance, con su nombre en texto para lectores de pantalla.

## Fuera de alcance

- Notas o compromisos escritos a mano como pendientes (opción c).
- Cambios en la ficha, en el tablero o en la exportación.

## Queda al criterio del constructor

- Cómo se acomodan las columnas por debajo de `lg` (la actividad puede ir como línea bajo el nombre).
- Ajustar las pruebas y e2e que nombran «Curva S», «Estado» o «Sin cortes» en la lista.
