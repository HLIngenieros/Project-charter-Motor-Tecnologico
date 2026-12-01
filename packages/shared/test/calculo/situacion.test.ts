import { describe, expect, it } from 'vitest'
import { construirArbol } from '../../src/calculo/arbol'
import type { FilaFoto } from '../../src/calculo/cortes'
import { calcularCronograma } from '../../src/calculo/cronograma'
import { situacionDeFoto, situacionDelPlan } from '../../src/calculo/situacion'
import type { ActividadEntrada } from '../../src/calculo/tipos'

/** a en enero, b en febrero, c en marzo; la foto llega en orden a, c, b. */
function foto(pcts: { a: number; b: number; c: number }): FilaFoto[] {
  return [
    {
      actividadId: 'a',
      item: '1',
      nombre: 'Arranque',
      pct: pcts.a,
      peso: 0.4,
      inicio: '2026-01-01',
      fin: '2026-01-31',
    },
    {
      actividadId: 'c',
      item: '1.10',
      nombre: 'Cierre',
      pct: pcts.c,
      peso: 0.3,
      inicio: '2026-03-01',
      fin: '2026-03-31',
    },
    {
      actividadId: 'b',
      item: '1.2',
      nombre: 'Desarrollo',
      pct: pcts.b,
      peso: 0.3,
      inicio: '2026-02-01',
      fin: '2026-02-28',
    },
  ]
}

describe('situacionDeFoto', () => {
  it('trae las hojas a medias, por ítem en orden numérico', () => {
    const s = situacionDeFoto(foto({ a: 1, b: 0.5, c: 0.5 }), '2026-02-15')
    expect(s.actividades).toEqual([
      { item: '1.2', nombre: 'Desarrollo' },
      { item: '1.10', nombre: 'Cierre' },
    ])
  })

  it('sin hojas a medias trae la primera que falta', () => {
    const s = situacionDeFoto(foto({ a: 1, b: 0, c: 0 }), '2026-02-01')
    expect(s.actividades).toEqual([{ item: '1.2', nombre: 'Desarrollo' }])
  })

  it('con todo al 100 % no trae actividades', () => {
    expect(situacionDeFoto(foto({ a: 1, b: 1, c: 1 }), '2026-04-15').actividades).toEqual([])
  })

  it('cuenta las vencidas aparte de las que van con retraso', () => {
    // 15 mar: b venció a medias; c debería ir cerca de la mitad y va en 0.
    const s = situacionDeFoto(foto({ a: 1, b: 0.5, c: 0 }), '2026-03-15')
    expect(s.vencidas).toBe(1)
    expect(s.conRetraso).toBe(1)
  })

  it('una hoja al día no cuenta como retraso', () => {
    const s = situacionDeFoto(foto({ a: 1, b: 1, c: 0.5 }), '2026-03-15')
    expect(s).toMatchObject({ conRetraso: 0, vencidas: 0 })
  })
})

const plan = (): ActividadEntrada[] => [
  { id: 'g', padreId: null, orden: 0, nombre: 'Fase', peso: 1 },
  {
    id: 'x',
    padreId: 'g',
    orden: 0,
    nombre: 'Diseño',
    peso: 0.5,
    inicio: '2026-01-05',
    fin: '2026-01-30',
  },
  {
    id: 'y',
    padreId: 'g',
    orden: 1,
    nombre: 'Piloto',
    peso: 0.5,
    inicio: '2026-02-02',
    fin: '2026-02-27',
  },
]

describe('situacionDelPlan', () => {
  it('trae la hoja que toca hoy y el previsto del proyecto', () => {
    const s = situacionDelPlan(plan(), '2026-02-10')!
    expect(s.actividades).toEqual([{ item: '1.2', nombre: 'Piloto' }])
    const esperado = calcularCronograma(construirArbol(plan()), {}, '2026-02-10').proyecto.pv
    expect(s.pv).toBeCloseTo(esperado, 9)
    expect(s.pv).toBeGreaterThan(0.5)
  })

  it('antes del inicio trae la primera hoja', () => {
    const s = situacionDelPlan(plan(), '2025-12-01')!
    expect(s).toEqual({ pv: 0, actividades: [{ item: '1.1', nombre: 'Diseño' }] })
  })

  it('después del fin no trae actividades', () => {
    const s = situacionDelPlan(plan(), '2026-04-01')!
    expect(s.actividades).toEqual([])
    expect(s.pv).toBeCloseTo(1, 9)
  })

  it('sin hojas programadas devuelve null', () => {
    expect(situacionDelPlan([], '2026-02-10')).toBeNull()
    expect(
      situacionDelPlan(
        [{ id: 'z', padreId: null, orden: 0, nombre: 'Sin fechas', peso: 1 }],
        '2026-02-10',
      ),
    ).toBeNull()
  })
})
