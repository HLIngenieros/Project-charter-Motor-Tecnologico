# Portafolio: actividad actual y pendientes — plan

> Ejecución directa (sin subagente por tarea). Pasos con casillas `- [ ]`.

**Objetivo:** la lista de charters va antes del tablero y cada fila muestra avance real y previsto, actividad actual y pendientes (atrasadas al corte), o el plan a hoy si no hay corte.

**Arquitectura:** el motor (`shared`) gana dos funciones puras que leen la foto del último corte o el cronograma vigente. `listarCharters` las agrega a `CharterResumen` y la web cambia la fila y el orden de la pantalla.

**Stack:** TypeScript, Vitest, Fastify + Drizzle (PGlite en pruebas), React + Tailwind.

**Diseño:** [docs/superpowers/specs/2026-12-01-portafolio-actividad-pendientes-design.md](../superpowers/specs/2026-12-01-portafolio-actividad-pendientes-design.md)

## Restricciones globales

- Textos exactos: «Real», «Previsto», «Previsto a hoy», «según plan», «y N más», «N con retraso», «1 vencida» / «N vencidas», «Al día», «Terminado», «—», «Sin cronograma».
- «Con retraso» = hojas en `en_atencion`, `en_riesgo` o `atrasada`. «Vencidas» = hojas en `vencida`.
- La fecha del plan es `hoyISO()` de Bogotá (`apps/api/src/util/hoy.ts`). Las reglas, las del charter (`reglasDeCharter`).
- Las actividades de los charters sin corte se leen en **una** consulta.
- Sin migraciones. No se toca la ficha, el tablero ni la exportación.

## Foco de revisión

- **Corte con todas las hojas al 100 %:** `actividades` vacía y la web dice «Terminado». Prueba en la Tarea 1.
- **Plan antes del inicio:** la primera hoja programada. **Plan después del fin:** vacía y la web muestra «—». Pruebas en la Tarea 1.
- **Charter sin cronograma o sin hojas programadas:** `plan: null` y la web dice «Sin cronograma». Prueba en las Tareas 2 y 3.
- **Hojas a medias en distinto orden de ítem** (p. ej. «1.10» y «1.2»): ordenar con comparación numérica. Prueba en la Tarea 1.
- **Nombre largo de actividad:** máximo 2 líneas (`line-clamp-2`) sin estirar la fila a 390 px. Se revisa en la ronda de capturas.

---

### Tarea 1: Motor, `situacion.ts`

**Archivos:**

- Crear: `packages/shared/src/calculo/situacion.ts`
- Modificar: `packages/shared/src/calculo/index.ts` (exportarlo)
- Prueba: `packages/shared/test/calculo/situacion.test.ts`

**Interfaces que produce:**

```ts
export interface ActividadEnCurso { item: string; nombre: string }
export interface SituacionCorte { actividades: ActividadEnCurso[]; conRetraso: number; vencidas: number }
export interface SituacionPlan { pv: number; actividades: ActividadEnCurso[] }
export function situacionDeFoto(
  foto: FilaFoto[], fecha: FechaISO, terminadas?: Record<string, FechaISO>, reglas?: Reglas,
): SituacionCorte
export function situacionDelPlan(
  acts: ActividadEntrada[], hoy: FechaISO, reglas?: Reglas,
): SituacionPlan | null
```

- [ ] **Paso 1: Escribir las pruebas que fallan** en `situacion.test.ts`. Usar una foto de 3 hojas (`a` ítem «1», `b` ítem «1.2», `c` ítem «1.10», pesos 0,4 / 0,3 / 0,3, fechas en 2026):
  - `situacionDeFoto` con `b` y `c` al 50 % y `a` al 100 %: `actividades` = `[{item:'1.2',…},{item:'1.10',…}]` (orden numérico).
  - Ninguna a medias (`a` 100 %, `b` y `c` 0 %): `actividades` = solo `b`.
  - Todas al 100 %: `actividades` = `[]`.
  - Corte después del fin de `b` con `b` al 50 %: `vencidas` = 1. Otra hoja con brecha ≥ 10 puntos y dentro de su plazo cuenta en `conRetraso`. Una hoja al día no cuenta.
  - `situacionDelPlan` con hoy dentro de las fechas de `b`: `actividades` = `[b]` y `pv` igual a `calcularCronograma(…, {}, hoy).proyecto.pv`.
  - Hoy antes del inicio: la primera hoja programada. Hoy después del fin: `[]` y `pv` = 1.
  - Sin hojas programadas (lista vacía, o hojas sin fechas): `null`.
- [ ] **Paso 2:** `npx vitest run packages/shared/test/calculo/situacion.test.ts`. Debe fallar porque el módulo no existe.
- [ ] **Paso 3: Implementar.**
  - `situacionDeFoto`: `calcularCronograma(raicesDeFoto(foto), avances, fecha, reglas).nodos` da el estado de cada hoja; los avances se arman como en `totalesDeFoto`. Ordenar la foto por `item` con `localeCompare(…, 'es', { numeric: true })`.
  - `situacionDelPlan`: `hojasProgramadas(construirArbol(acts), reglas)` da el orden del cronograma. Las hojas en curso cumplen `aDia(inicio) ≤ aDia(hoy) ≤ aDia(fin)`. Si no hay ninguna y hoy va antes del primer inicio, se toma la primera hoja. `pv` sale de `calcularCronograma(raices, {}, hoy, reglas).proyecto.pv`.
- [ ] **Paso 4:** correr la prueba del paso 2 y `npx vitest run packages/shared`. Todo debe pasar.
- [ ] **Paso 5: Commit** «Calcula la actividad en curso y lo atrasado de un charter».

### Tarea 2: API, resumen del portafolio

**Archivos:**

- Modificar: `packages/shared/src/esquemas/charter.ts` (`CharterResumen`)
- Modificar: `apps/api/src/modulos/cortes/servicio.ts` (nueva `ultimoCorteConSituacion`)
- Modificar: `apps/api/src/modulos/charters/servicio.ts` (`listarCharters`)
- Prueba: `apps/api/test/cortes.test.ts` (bloque «resumen del portafolio») y `apps/api/test/charters.test.ts`

**Usa:** `situacionDeFoto` y `situacionDelPlan` de la Tarea 1.

**Interfaces que produce:**

```ts
// CharterResumen
ultimoCorte: { fecha; pv; ev; estado; vencidas; conRetraso: number; actividades: ActividadEnCurso[] } | null
/** Solo sin corte: previsto y actividades a hoy según el cronograma; null sin hojas programadas. */
plan: SituacionPlan | null
// cortes/servicio.ts
export async function ultimoCorteConSituacion(
  db: BaseDatos, fila: FilaCharter,
): Promise<(CorteResumen & SituacionCorte) | null>
```

- [ ] **Paso 1: Escribir las pruebas que fallan.**
  - `cortes.test.ts`, «trae estado, vencidas…»: además `conRetraso` y `actividades: [{ item: '2', nombre: 'B' }]`. A está vencida y B va a medias con 0 %, así que cae en «la primera que falta», no en «a medias»; ajustar el `pct` de B si conviene que vaya a medias. Con corte, `plan` es `null`.
  - `cortes.test.ts`, nueva prueba «sin corte trae el plan a hoy». `vi.useFakeTimers({ toFake: ['Date'] })` + `vi.setSystemTime(new Date('2026-02-10T15:00:00Z'))`, cronograma `base()` y sin cortes: `plan.actividades` = A y B (ítems «1» y «2») y `plan.pv` > 0. Restaurar los timers al final.
  - `charters.test.ts`, «sin cortes trae la serie vacía»: además `plan` es `null`, porque no hay cronograma.
- [ ] **Paso 2:** `cd apps/api && npx vitest run test/cortes.test.ts test/charters.test.ts --maxWorkers=2`. Debe fallar.
- [ ] **Paso 3: Implementar.**
  - `ultimoCorteConSituacion` carga `cortesConFoto` una sola vez, toma el último y devuelve `resumir(…)` junto con `situacionDeFoto(último.foto, último.fecha, terminacionesPorHoja(todos), reglas)`.
  - En `listarCharters`, `ultimoDe` la usa en vez de `listarCortes`, pero conserva `pv` y `ev` de la serie guardada.
  - Para los charters sin corte, **una** consulta `select … from actividad where charter_id in (…)` con las columnas `id, charterId, padreId, orden, nombre, peso, inicio, fin`. Se agrupa por charter y se llama a `situacionDelPlan(entradas, hoyISO(), reglasDeCharter(fila))`.
- [ ] **Paso 4:** repetir el paso 2 y correr la suite de la API sola (`npx vitest run --maxWorkers=2` en `apps/api`). Todo debe pasar.
- [ ] **Paso 5: Commit** «Agrega actividad actual, pendientes y plan a hoy al portafolio».

### Tarea 3: Web, fila y orden del portafolio

**Archivos:**

- Modificar: `apps/web/src/pantallas/portafolio/FilaCharter.tsx`
- Modificar: `apps/web/src/pantallas/portafolio/Portafolio.tsx`
- Pruebas: `apps/web/test/portafolio.test.tsx`. En `portafolio-tablero.test.tsx` y `tablero.test.ts`, solo agregar `plan: null`, `conRetraso` y `actividades` a los datos.

**Usa:** `CharterResumen` de la Tarea 2.

- [ ] **Paso 1: Escribir las pruebas que fallan** en `portafolio.test.tsx`. Primero completar los datos de `tres` con los campos nuevos:
  - «Mesa de ayuda» con corte `en_atencion`, 2 vencidas, `conRetraso: 3` y `actividades` = `1.2 Levantamiento`, `1.3 Diseño`. La fila tiene `/Real\s*26,9\s%/` y `/Previsto\s*38,2\s%/`, «1.2 Levantamiento», «y 1 más», «3 con retraso» (`text-naranja-texto`), «2 vencidas» (`text-vencida`) y un `sr-only` «Semáforo: En atención».
  - Un charter con corte, sin atrasos y `actividades: []`: «Al día» y «Terminado».
  - «Potenciación…» sin corte, con `plan: { pv: 0.12, actividades: [{ item: '2', nombre: 'Piloto' }] }`: `/Previsto a hoy\s*12,0\s%/`, «2 Piloto», «según plan» y «—» en Pendientes.
  - Un charter sin corte y `plan: null`: «Sin cronograma».
  - Orden: la lista (`getByRole('link', { name: /Mesa de ayuda/ })`) va antes que el tablero en el documento (`compareDocumentPosition`).
  - Reemplazar las aserciones viejas de «Registra el primer corte», «de 38,2 %» y el chip de estado en la fila.
- [ ] **Paso 2:** `cd apps/web && npx vitest run test/portafolio.test.tsx`. Debe fallar.
- [ ] **Paso 3: Implementar.**
  - **`FilaCharter`.** Se quitan `MiniCurvaS`, el chip de estado y `BARRA` se conserva. Celdas:
    - **Avance:** «Real **x**», «Previsto y» y la barra. Sin corte: «Previsto a hoy y» y la barra solo con la marca. Sin plan: «Sin cronograma». Se agrega el `sr-only` del semáforo.
    - **Actividad:** «ítem nombre» con `line-clamp-2` y «y N más» en `texto-2`. «según plan» va en `text-[0.75rem] text-texto-3`. «Terminado» o «—» según el caso.
    - **Pendientes:** «N con retraso» en `text-naranja-texto font-semibold`, «N vencidas» en `text-vencida font-semibold`, «Al día» en `text-ok-texto` y «—» sin corte.
  - **`columnas()`.** Sin dueño: `md:grid-cols-[minmax(0,1fr)_170px_130px_140px] lg:grid-cols-[minmax(0,1fr)_170px_220px_130px_140px]`. Con dueño en `lg`: `[minmax(0,1fr)_130px_160px_200px_120px_130px]`. La actividad es `hidden lg:block` en su columna; bajo `lg` va como línea bajo el nombre (`lg:hidden`), con «según plan» incluido.
  - **`Portafolio`.** Orden: `FiltrosPortafolio`, luego la lista y luego `<Tablero>`, con `mt-8` sobre el tablero. Cabecera: Charter · (Dueño) · Avance · Actividad actual (`hidden lg:block`) · Pendientes · Último corte.
- [ ] **Paso 4:** repetir el paso 2. Luego la suite web completa (`npx vitest run --maxWorkers=2`), `npm run lint` y `npm run build` desde la raíz. Todo debe pasar.
- [ ] **Paso 5: Ronda de capturas** (Impeccable austero) a 1440, 1024 y 390 px con el `npm run dev` del usuario o una API aislada. Revisar `scrollWidth` a 390 px y la consola. Después, revisión con `unslop` sobre la fila, respetando la dirección actual.
- [ ] **Paso 6: Commit** «Pone la lista antes del tablero y muestra actividad y pendientes».
