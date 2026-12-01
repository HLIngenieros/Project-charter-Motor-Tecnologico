import { construirArbol } from './arbol'
import { hojasProgramadas, raicesDeFoto, type FilaFoto } from './cortes'
import { calcularCronograma, type AvancesPorHoja, type Estado } from './cronograma'
import { aDia } from './fechas'
import { REGLAS_POR_DEFECTO, type Reglas } from './reglas'
import type { ActividadEntrada, FechaISO } from './tipos'

const EPS = 1e-9

export interface ActividadEnCurso {
  item: string
  nombre: string
}

/** En qué va un charter según la foto de su último corte. */
export interface SituacionCorte {
  actividades: ActividadEnCurso[]
  /** Hojas en amarillo, naranja o rojo. */
  conRetraso: number
  vencidas: number
}

/** Lo que toca a una fecha según el cronograma, sin avances reales. */
export interface SituacionPlan {
  pv: number
  actividades: ActividadEnCurso[]
}

const CON_RETRASO: ReadonlySet<Estado> = new Set(['en_atencion', 'en_riesgo', 'atrasada'])

const porItem = (a: { item: string }, b: { item: string }) =>
  a.item.localeCompare(b.item, 'es', { numeric: true })

/**
 * Actividad en curso (hojas a medias; si no hay, la primera que falta) y conteo de hojas con
 * retraso y vencidas, con la foto de un corte.
 */
export function situacionDeFoto(
  foto: FilaFoto[],
  fecha: FechaISO,
  terminadas: Record<string, FechaISO> = {},
  reglas: Reglas = REGLAS_POR_DEFECTO,
): SituacionCorte {
  const avances: AvancesPorHoja = Object.fromEntries(
    foto.map((f) => [
      f.actividadId,
      { pct: f.pct, terminadaEn: terminadas[f.actividadId] ?? null },
    ]),
  )
  const { nodos } = calcularCronograma(raicesDeFoto(foto), avances, fecha, reglas)
  const filas = [...foto].sort(porItem)
  const aMedias = filas.filter((f) => f.pct > EPS && f.pct < 1 - EPS)
  const enCurso = aMedias.length > 0 ? aMedias : filas.filter((f) => f.pct < 1 - EPS).slice(0, 1)

  let conRetraso = 0
  let vencidas = 0
  for (const f of foto) {
    const estado = nodos[f.actividadId]?.estado
    if (estado === 'vencida') vencidas++
    else if (estado && CON_RETRASO.has(estado)) conRetraso++
  }
  return {
    actividades: enCurso.map((f) => ({ item: f.item, nombre: f.nombre })),
    conRetraso,
    vencidas,
  }
}

/**
 * Previsto del proyecto a `hoy` y hojas cuyo plazo incluye `hoy`; antes del inicio, la primera
 * hoja. Null si no hay hojas programadas.
 */
export function situacionDelPlan(
  acts: ActividadEntrada[],
  hoy: FechaISO,
  reglas: Reglas = REGLAS_POR_DEFECTO,
): SituacionPlan | null {
  const raices = construirArbol(acts)
  const hojas = hojasProgramadas(raices, reglas)
  if (hojas.length === 0) return null
  const t = aDia(hoy)
  let enCurso = hojas.filter((h) => aDia(h.inicio!) <= t && t <= aDia(h.fin!))
  if (enCurso.length === 0 && hojas.every((h) => t < aDia(h.inicio!))) enCurso = hojas.slice(0, 1)
  return {
    pv: calcularCronograma(raices, {}, hoy, reglas).proyecto.pv,
    actividades: enCurso.map((h) => ({ item: h.item, nombre: h.nombre })),
  }
}
