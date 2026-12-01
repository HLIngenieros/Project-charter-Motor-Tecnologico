import type { CharterResumen, Estado, EstadoCharter } from '@charter/shared'
import { motion } from 'motion/react'
import { Link } from 'react-router'
import { Chip, ChipCategoria } from '../../componentes/Chip'
import { diasEntre, fechaCorta, hoyISO, porcentaje } from '../../formato'
import { escalonado, useVariantes } from '../../movimiento'
import { ETIQUETA_ESTADO } from '../ficha/cronograma/estados'
import { NOMBRE_ROL } from '../ficha/DialogoCompartir'

const EnlaceAnimado = motion.create(Link)

/**
 * Columnas fijas de la lista; la cabecera usa las mismas. Dueño y Actividad actual solo desde
 * `lg`; la actividad toma su ancho completo desde `xl` para no ahogar el nombre a 1024 px.
 */
export function columnas(conDueno = false): string {
  return conDueno
    ? 'md:grid-cols-[minmax(0,1fr)_170px_130px_140px] lg:grid-cols-[minmax(0,1fr)_110px_140px_170px_110px_120px] xl:grid-cols-[minmax(0,1fr)_130px_160px_200px_120px_130px]'
    : 'md:grid-cols-[minmax(0,1fr)_170px_130px_140px] lg:grid-cols-[minmax(0,1fr)_150px_180px_120px_130px] xl:grid-cols-[minmax(0,1fr)_170px_220px_130px_140px]'
}

/** Barra de avance en el tono del semáforo del último corte. */
const BARRA: Record<Estado, string> = {
  al_dia: 'bg-ok',
  terminada: 'bg-ok',
  en_atencion: 'bg-amarillo',
  en_riesgo: 'bg-naranja',
  atrasada: 'bg-alerta',
  vencida: 'bg-vencida',
  por_iniciar: 'bg-texto-3',
  sin_programar: 'bg-texto-3',
}

/** Un corte con más de estos días se marca como viejo. */
const DIAS_CORTE_VIEJO = 21

const ESTADO_PAUSA: Partial<Record<EstadoCharter, string>> = {
  pausado: 'Pausado',
  cerrado: 'Cerrado',
  cancelado: 'Cancelado',
}

/** Barra de avance: real en el tono del semáforo y marca del previsto. */
function Barra({ pv, ev, estado }: { pv: number; ev?: number; estado?: Estado }) {
  return (
    <div className="relative mt-1.5 h-1.5 rounded-full bg-fondo" aria-hidden>
      {ev !== undefined && estado && (
        <span
          className={`absolute inset-y-0 left-0 rounded-full ${BARRA[estado]}`}
          style={{ width: `${Math.min(1, ev) * 100}%` }}
        />
      )}
      <span
        className="absolute inset-y-0 left-0 border-r-2 border-institucional"
        style={{ width: `${Math.min(1, pv) * 100}%` }}
      />
    </div>
  )
}

/** Hojas en curso del último corte o, sin corte, las que tocan hoy según el plan. */
function ActividadActual({ charter: c }: { charter: CharterResumen }) {
  const segun = c.ultimoCorte ? null : c.plan
  const actividades = c.ultimoCorte?.actividades ?? c.plan?.actividades
  if (!actividades) return null
  if (actividades.length === 0)
    return (
      <span className="text-[0.8125rem] text-texto-2">{c.ultimoCorte ? 'Terminado' : '—'}</span>
    )
  const [primera, ...resto] = actividades
  return (
    <div className="min-w-0 text-[0.8125rem] leading-snug">
      {segun && <div className="text-[0.75rem] text-texto-2">según plan</div>}
      <div className="line-clamp-2 break-words text-tinta">
        <span className="font-cifra text-xs text-texto-2">{primera!.item}</span> {primera!.nombre}
      </div>
      {resto.length > 0 && <div className="text-[0.75rem] text-texto-2">y {resto.length} más</div>}
    </div>
  )
}

/** Hojas con retraso y vencidas al último corte. */
function Pendientes({ corte }: { corte: CharterResumen['ultimoCorte'] }) {
  if (!corte) return <span className="text-texto-2">—</span>
  if (corte.conRetraso === 0 && corte.vencidas === 0)
    return <span className="font-semibold text-ok-texto">Al día</span>
  return (
    <>
      {corte.conRetraso > 0 && (
        <span className="block font-semibold text-naranja-texto">
          {corte.conRetraso} con retraso
        </span>
      )}
      {corte.vencidas > 0 && (
        <span className="block font-semibold text-vencida">
          {corte.vencidas === 1 ? '1 vencida' : `${corte.vencidas} vencidas`}
        </span>
      )}
    </>
  )
}

function hace(dias: number): string {
  if (dias <= 0) return 'hoy'
  if (dias === 1) return 'ayer'
  return `hace ${dias} días`
}

export function FilaCharter({
  charter: c,
  indice,
  conDueno = false,
}: {
  charter: CharterResumen
  indice: number
  /** Vista «Todos»: columna Dueño desde `lg`; debajo, en la línea de datos. */
  conDueno?: boolean
}) {
  const variantes = useVariantes(escalonado(indice))
  const corte = c.ultimoCorte
  const dias = corte ? diasEntre(corte.fecha, hoyISO()) : 0
  const pausa = ESTADO_PAUSA[c.estado]

  return (
    <EnlaceAnimado
      to={`/charters/${c.id}`}
      variants={variantes}
      initial="oculto"
      animate="visible"
      className={[
        'group grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2.5 border-t border-linea-2 px-4 py-3.5',
        'transition-colors duration-150 hover:bg-[#f7f9fc] focus-visible:bg-[#f7f9fc]',
        'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-acento',
        `md:gap-5 md:px-5 md:py-4 ${columnas(conDueno)}`,
      ].join(' ')}
    >
      <div className="col-span-full min-w-0 md:col-span-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-titulo text-[0.96875rem] leading-snug font-semibold text-tinta transition-colors group-hover:text-institucional">
            {c.nombre}
          </span>
          {pausa && <Chip>{pausa}</Chip>}
          {c.compartido && <Chip>Compartido · {NOMBRE_ROL[c.compartido]}</Chip>}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-[0.8125rem] text-texto-2">
          <ChipCategoria categoria={c.categoria} />
          <span>{c.responsable}</span>
          {c.codigo && <span className="font-cifra text-xs">{c.codigo}</span>}
          {conDueno ? (
            <span className="lg:hidden">· de {c.propietario.nombre}</span>
          ) : (
            c.compartido && <span>· de {c.propietario.nombre}</span>
          )}
        </div>
        <div className="mt-2 lg:hidden">
          <ActividadActual charter={c} />
        </div>
      </div>

      {conDueno && (
        <div className="hidden truncate text-[0.84375rem] text-tinta lg:block">
          {c.propietario.nombre}
        </div>
      )}

      <div className="text-[0.78125rem] text-texto-2">
        {corte ? (
          <>
            <div>
              Real{' '}
              <b className="font-titulo text-[0.9375rem] font-semibold text-tinta tabular-nums">
                {porcentaje(corte.ev)}
              </b>
            </div>
            <div className="tabular-nums">Previsto {porcentaje(corte.pv)}</div>
            <span className="sr-only">Semáforo: {ETIQUETA_ESTADO[corte.estado]}</span>
            <Barra pv={corte.pv} ev={corte.ev} estado={corte.estado} />
          </>
        ) : c.plan ? (
          <>
            <div>
              Previsto a hoy{' '}
              <b className="font-titulo text-[0.9375rem] font-semibold text-tinta tabular-nums">
                {porcentaje(c.plan.pv)}
              </b>
            </div>
            <Barra pv={c.plan.pv} />
          </>
        ) : (
          'Sin cronograma'
        )}
      </div>

      <div className="hidden lg:block">
        <ActividadActual charter={c} />
      </div>

      <div className="row-start-2 text-[0.8125rem] leading-snug md:row-auto max-md:col-start-2 max-md:text-right">
        <Pendientes corte={corte} />
      </div>

      <div className="text-[0.84375rem] leading-snug text-tinta max-md:row-start-3">
        {corte ? (
          <>
            {fechaCorta(corte.fecha)}
            <span
              className={`text-[0.78125rem] max-md:before:content-['_·_'] md:block ${
                dias > DIAS_CORTE_VIEJO ? 'font-semibold text-amarillo-texto' : 'text-texto-2'
              }`}
            >
              {hace(dias)}
            </span>
          </>
        ) : (
          <>
            Sin cortes
            <span className="text-[0.78125rem] text-texto-2 max-md:before:content-['_·_'] md:block">
              editado el {fechaCorta(c.actualizadoEn)}
            </span>
          </>
        )}
      </div>
    </EnlaceAnimado>
  )
}
