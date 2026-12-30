// Temporal: crea M365-1 y ajusta MT27, CRM1, OPUS1, LIB1 y PRC1. Se borra al terminar.
// Copiar a `apps/api/_carga-m365.ts` y correr desde `apps/api`: npx tsx _carga-m365.ts <modo>
//   local  → ensayo en memoria (sin DATABASE_URL)
//   prueba → en Neon, dentro de una transacción que se revierte (DATABASE_URL)
//   real <respaldo.json> → guarda el respaldo (no sobrescribe) y escribe en Neon (DATABASE_URL)
import { readFileSync, writeFileSync } from 'node:fs'
import {
  charterCrear,
  charterEditar,
  construirArbol,
  cronogramaEntrada,
  indicadoresEntrada,
  listaEntrada,
  presupuestoEntrada,
  riesgosEntrada,
  validarCronograma,
} from '@charter/shared'
import { and, eq } from 'drizzle-orm'
import { v7 } from 'uuid'
import { abrirDb, type BaseDatos, cerrarDb, crearDb } from './src/db/conexion'
import { categoria, charter, corte, itemLista, riesgo, usuario } from './src/db/esquema'
import {
  reemplazarIndicadores,
  reemplazarPresupuesto,
  reemplazarRiesgos,
} from './src/modulos/charters/complementos'
import { crearCharter, editarCharter, reemplazarLista } from './src/modulos/charters/servicio'
import { guardarCronograma, leerCronograma } from './src/modulos/cronograma/servicio'

const modo = process.argv[2]
const DOCS = '../../docs/propuestas/'
const DUENO = 'rovalle@hlingenieros.com'
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

const limpio = (s: string) => s.replace(/\*\*|`/g, '').trim()
const numero = (s: string) => Number(s.replace('%', '').replace(',', '.').trim())
function fecha(s: string): string | null {
  const m = limpio(s).match(/^(\d+) (\w{3})(?: (\d{2}))?/)
  if (!m) return null
  return `20${m[3] ?? '27'}-${String(MESES.indexOf(m[2]!) + 1).padStart(2, '0')}-${m[1]!.padStart(2, '0')}`
}
const leer = (f: string) => readFileSync(DOCS + f, 'utf8').replace(/\r/g, '')
function seccion(t: string, titulo: string): string {
  const i = t.search(new RegExp(`^#{2,3} ${titulo}\\s*$`, 'm'))
  if (i < 0) throw new Error(`Falta la sección ${titulo}`)
  const resto = t.slice(t.indexOf('\n', i) + 1)
  const fin = resto.search(/^#{2,3} /m)
  return fin < 0 ? resto : resto.slice(0, fin)
}
const items = (t: string, s: string) =>
  [...seccion(t, s).matchAll(/^\d+\. (.+)$/gm)].map((m) => ({ texto: limpio(m[1]!) }))
const tabla = (t: string, s: string) =>
  seccion(t, s)
    .split('\n')
    .filter((l) => l.startsWith('|'))
    .slice(2)
    .map((l) => l.split('|').slice(1, -1).map(limpio))
const parrafo = (t: string, k: string) => {
  const m = t.match(new RegExp(`^\\*\\*${k}\\.\\*\\* (.+)$`, 'm'))
  if (!m) throw new Error(`Falta ${k}`)
  return limpio(m[1]!)
}

interface Act {
  id: string
  padreId: string | null
  orden: number
  nombre: string
  entregable?: string | null
  peso?: number | null
  inicio?: string | null
  fin?: string | null
  responsables?: string[]
}
function actividades(t: string): Act[] {
  const ids = new Map<string, string>()
  return tabla(t, 'Cronograma')
    .filter((c) => /^\d+(\.\d+)*$/.test(c[0]!))
    .map((c, orden) => {
      const id = v7()
      ids.set(c[0]!, id)
      const padre = c[0]!.split('.').slice(0, -1).join('.')
      return {
        id,
        padreId: padre ? ids.get(padre)! : null,
        orden,
        nombre: c[1]!,
        entregable: c[2] || null,
        peso: Math.round(numero(c[3]!) * 100) / 10000,
        inicio: fecha(c[4]!),
        fin: fecha(c[5]!),
        responsables: c[6] ? c[6].split(', ') : [],
      }
    })
}

async function fila(db: BaseDatos, codigo: string) {
  const filas = await db.select().from(charter).where(eq(charter.codigo, codigo))
  if (filas.length !== 1) throw new Error(`${codigo}: hay ${filas.length} charters`)
  return filas[0]!
}

function revisar(codigo: string, acts: Act[]) {
  const avisos = validarCronograma(construirArbol(acts as never))
  if (avisos.length > 0) throw new Error(`${codigo}: ${JSON.stringify(avisos)}`)
}

async function crear(db: BaseDatos, codigo: string, archivo: string, soloCronograma = false) {
  const t = leer(archivo)
  const [u] = await db.select({ id: usuario.id }).from(usuario).where(eq(usuario.correo, DUENO))
  const [cat] = await db
    .select({ id: categoria.id })
    .from(categoria)
    .where(eq(categoria.nombre, 'Transformación Digital'))
  if (!u || !cat) throw new Error('Falta el dueño o la categoría')
  const nombre = tabla(t, 'Datos generales').find((f) => f[0] === 'Nombre')![1]!
  const id = await crearCharter(db, u.id, charterCrear.parse({ nombre, categoriaId: cat.id }))
  let [f] = await db.select().from(charter).where(eq(charter.id, id))
  const basicos = soloCronograma
    ? { codigo }
    : {
        codigo,
        responsable: 'Ramiro Ovalle',
        patrocinador: 'Gerencia General',
        revision: '0',
        razonDeSer: parrafo(t, 'Razón de ser'),
        objetivoGeneral: parrafo(t, 'Objetivo general'),
      }
  f = await editarCharter(db, f!, charterEditar.parse(basicos))
  const acts = actividades(t)
  revisar(codigo, acts)
  await guardarCronograma(db, f, cronogramaEntrada.parse({ version: 0, actividades: acts }))
  await reemplazarLista(
    db,
    id,
    'supuesto',
    listaEntrada.parse({ items: items(t, 'Supuestos') }).items,
  )
  await reemplazarLista(
    db,
    id,
    'criterio_exito',
    listaEntrada.parse({ items: items(t, 'Criterios de éxito') }).items,
  )
  await reemplazarLista(
    db,
    id,
    'objetivo',
    listaEntrada.parse({ items: items(t, 'Objetivos específicos') }).items,
  )
  const riesgos = tabla(t, 'Riesgos').map((r) => ({
    id: v7(),
    riesgo: r[0]!,
    causa: r[1]!,
    mitigacion: r[2]!,
    probabilidad: Number(r[3]),
    impacto: Number(r[4]),
  }))
  await reemplazarRiesgos(db, id, riesgosEntrada.parse({ items: riesgos }).items)
  if (soloCronograma) return
  const indicadores = tabla(t, 'Indicadores').map((r) => {
    const m = r[2]!.match(/^([≥≤=]) ([\d,]+) ?(.*)$/)!
    return {
      id: v7(),
      nombre: r[0]!,
      formula: r[1]!,
      metaOperador: { '≥': '>=', '≤': '<=', '=': '=' }[m[1]!],
      metaValor: numero(m[2]!),
      metaUnidad: m[3]!,
      observaciones: r[3]!,
    }
  })
  await reemplazarIndicadores(db, id, indicadoresEntrada.parse({ items: indicadores }).items)
  const rubros = tabla(t, 'Presupuesto').map((r) => ({
    id: v7(),
    descripcion: r[0]!,
    valor: 0,
    lineas: [],
  }))
  await reemplazarPresupuesto(db, id, presupuestoEntrada.parse({ rubros }).rubros)
  console.log(
    `${codigo} creado: ${acts.length} actividades, ${riesgos.length} riesgos, ${indicadores.length} indicadores, ${rubros.length} rubros`,
  )
}

type Cambio = Partial<Omit<Act, 'id' | 'padreId' | 'orden'>>
interface Nueva extends Cambio {
  nombre: string
  hijas?: Nueva[]
}
/** `cambios`: por comienzo del nombre (debe ser único). `nuevas`: [comienzo del padre, actividad]. */
async function ajustar(
  db: BaseDatos,
  codigo: string,
  cambios: [string, Cambio][],
  nuevas: [string, Nueva][] = [],
) {
  const f = await fila(db, codigo)
  const { version, actividades: lista } = await leerCronograma(db, f)
  const acts: Act[] = lista.map((a) => ({ ...a }))
  const buscar = (inicio: string) => {
    const r = acts.filter((a) => a.nombre.startsWith(inicio))
    if (r.length !== 1) throw new Error(`${codigo}: «${inicio}» aparece ${r.length} veces`)
    return r[0]!
  }
  const objetivos = cambios.map(([k, c]) => [buscar(k), c] as const)
  const agregar = (padreId: string, n: Nueva) => {
    const { hijas, ...datos } = n
    const id = v7()
    acts.push({ id, padreId, orden: 10000 + acts.length, responsables: [], ...datos })
    for (const h of hijas ?? []) agregar(id, h)
  }
  for (const [k, n] of nuevas) agregar(buscar(k).id, n)
  for (const [a, c] of objetivos) {
    console.log(`  ${codigo} · ${a.nombre.slice(0, 60)} → ${Object.keys(c).join(', ')}`)
    Object.assign(a, c)
  }
  revisar(codigo, acts)
  await guardarCronograma(db, f, cronogramaEntrada.parse({ version, actividades: acts }))
  console.log(`${codigo}: ${objetivos.length} cambios y ${acts.length - lista.length} nuevas`)
}

async function todo(db: BaseDatos) {
  const ya = await db.select({ id: charter.id }).from(charter).where(eq(charter.codigo, 'M365-1'))
  if (ya.length > 0) throw new Error('M365-1 ya existe')
  await crear(db, 'M365-1', 'm365-1-2026-12-30.md')

  await ajustar(
    db,
    'MT27',
    [
      ['Zoho CRM · Fase 1', { peso: 0.18 }],
      ['OPUS · Fase 1', { peso: 0.18 }],
      ['Libra · Fase 1', { peso: 0.18 }],
      ['Procore · Fase 1', { peso: 0.18 }],
      [
        'Microsoft 365 · Fase 1',
        {
          nombre: 'Gobierno de TI y Microsoft 365 · Fase 1 (M365-1), transversal a los cuatro ejes',
          entregable: 'Gobierno, seguridad, información ordenada y tres conexiones en operación',
          peso: 0.28,
          inicio: '2027-01-12',
          responsables: ['Ramiro Ovalle'],
        },
      ],
      ['App de registro de cantidades', { peso: 0.3 }],
      ['Tablero de rendimientos', { peso: 0.3 }],
      ['Escenarios de programación', { peso: 0.15 }],
      [
        'Metrados y APU',
        {
          entregable:
            'Herramienta de metrados y análisis de precios unitarios, probada en una licitación real en paralelo con el método actual',
        },
      ],
      [
        'Proceso de vigilancia y radar',
        {
          entregable:
            'Proceso aprobado a partir del radar de la consultoría, canal para recibir y responder ideas, y tecnología elegida para el piloto',
          peso: 0.35,
        },
      ],
      ['Piloto de tecnología emergente', { peso: 0.55 }],
    ],
    [
      [
        'Organización data driven',
        {
          nombre: 'Gobierno del dato y tablero de control de obra (charter por crear)',
          entregable:
            'Un dominio de datos de Libra, OPUS y Procore en operación (9 de julio) y tablero de control de una obra (noviembre)',
          peso: 0.25,
          inicio: '2027-04-05',
          fin: '2027-11-26',
          responsables: ['Juan Urbina'],
        },
      ],
      [
        'Vigilancia Tecnológica',
        {
          nombre: 'Segunda revisión del radar',
          entregable: 'Radar actualizado y candidatas para 2028',
          peso: 0.1,
          inicio: '2027-09-06',
          fin: '2027-09-24',
          responsables: ['Ramiro Ovalle'],
        },
      ],
    ],
  )
  const mt = await fila(db, 'MT27')
  const lista = async (tipo: 'supuesto' | 'criterio_exito') =>
    (
      await db
        .select({ texto: itemLista.texto })
        .from(itemLista)
        .where(and(eq(itemLista.charterId, mt.id), eq(itemLista.tipo, tipo)))
        .orderBy(itemLista.orden)
    ).map((i) => ({ texto: i.texto }))
  await reemplazarLista(db, mt.id, 'supuesto', [
    ...(await lista('supuesto')),
    {
      texto:
        'El Comité Directivo confirma en marzo de 2027, con la carga del equipo, qué iniciativas arrancan. Si no hay capacidad, esperan escenarios de programación, memorias de cantidades y metrados y APU.',
    },
  ])
  const criterios = await lista('criterio_exito')
  const c2 = criterios.find((c) => c.texto.endsWith('las del tercero quedan liberadas.'))
  if (!c2) throw new Error('MT27: falta el criterio 2')
  c2.texto =
    'Las iniciativas de los dos primeros cuatrimestres están en uso, y las del tercero que confirmó el Comité Directivo quedan liberadas.'
  await reemplazarLista(db, mt.id, 'criterio_exito', criterios)
  const riesgos = await db
    .select()
    .from(riesgo)
    .where(eq(riesgo.charterId, mt.id))
    .orderBy(riesgo.orden)
  const r1 = riesgos.find((r) => r.riesgo === 'Iniciativas que no arrancan a tiempo')
  const r2 = riesgos.find((r) => r.riesgo === 'El equipo no alcanza para todo')
  if (!r1 || !r2) throw new Error('MT27: faltan riesgos')
  r1.causa = '7 de las 18 aún no tienen charter: seis del Comité de IA y el gobierno del dato.'
  r1.mitigacion = 'Aprobar cada charter un mes antes de su inicio.'
  r2.causa =
    'Pocas personas internas con varias iniciativas a la vez: hasta 10 de mayo a noviembre. La consultoría recomienda entre 3 y 5.'
  r2.mitigacion =
    '1) Fijar en marzo el tope de iniciativas simultáneas en el Comité Directivo. 2) Revisar la carga cada mes. 3) No abrir una iniciativa sin cerrar otra del mismo eje.'
  r2.probabilidad = 5
  await reemplazarRiesgos(
    db,
    mt.id,
    riesgosEntrada.parse({
      items: riesgos.map(({ id, riesgo: n, causa, mitigacion, probabilidad, impacto }) => ({
        id,
        riesgo: n,
        causa,
        mitigacion,
        probabilidad,
        impacto,
      })),
    }).items,
  )

  await ajustar(
    db,
    'CRM1',
    [
      ['PageSense: métricas', { peso: 0.22 }],
      ['SalesIQ: chat', { peso: 0.27 }],
      ['Encuestas de satisfacción', { peso: 0.23 }],
      [
        'Implementar en Zoho CRM el flujo',
        {
          nombre:
            'Implementar en Zoho CRM el flujo de contratos, el seguimiento postventa de cada cliente y la caracterización y prospección de clientes mineros y cementeros. Se detalla al cierre de la Fase 1',
          entregable: 'Flujo de contratos, seguimiento y prospección en operación',
        },
      ],
    ],
    [
      [
        'Fase 1 · 2027',
        {
          nombre: 'Continuidad comercial y pipeline',
          peso: 0.08,
          inicio: '2027-03-01',
          fin: '2027-05-14',
          hijas: [
            {
              nombre: 'Nombrar al dueño del dato de cliente y a su respaldo',
              entregable: 'Dueño y respaldo nombrados',
              peso: 0.15,
              inicio: '2027-03-01',
              fin: '2027-03-05',
              responsables: ['Comercial'],
            },
            {
              nombre: 'Documentar el proceso comercial que hoy maneja una sola persona',
              entregable: 'Proceso documentado y probado por el respaldo',
              peso: 0.45,
              inicio: '2027-03-29',
              fin: '2027-04-23',
              responsables: ['Comercial', 'ID & TI'],
            },
            {
              nombre: 'Publicar el tablero del pipeline para las gerencias de Desarrollo',
              entregable: 'Tablero en uso',
              peso: 0.4,
              inicio: '2027-04-19',
              fin: '2027-05-14',
              responsables: ['ID & TI', 'Comercial'],
            },
          ],
        },
      ],
    ],
  )
  await ajustar(db, 'OPUS1', [
    [
      'Revisar en OPUS 27',
      {
        nombre:
          'Revisar en OPUS 27 las licencias, los módulos, los formatos de exportación, la conexión automática (API), el cifrado, los registros de auditoría y los accesos, y probar las funciones que incluye la suscripción (OPUS ai y OPUS bi)',
        entregable: 'Inventario de OPUS 27, funciones por aprovechar y brechas de seguridad',
      },
    ],
    [
      'Definir la tabla de equivalencias',
      { entregable: 'Tabla de equivalencias y regla de códigos, comunes con el gobierno del dato' },
    ],
    [
      'Comparar la línea base',
      { entregable: 'Comparación de la obra, base del tablero de control de obra' },
    ],
    [
      'Usar la fuente única',
      {
        nombre:
          'Usar la fuente única en todos los presupuestos, dar a los residentes de obra consulta de precios unitarios y presupuesto, y analizar si conviene llevar el costo directo a un sistema propio. Se detalla al cierre de la Fase 1',
      },
    ],
  ])
  await ajustar(db, 'LIB1', [
    [
      'Terminar la depuración',
      {
        entregable:
          'Proveedores depurados, con los 160 pares de NIT repetidos resueltos, y bloqueo automático en producción',
      },
    ],
    [
      'Descargar los artículos',
      {
        nombre:
          'Descargar los artículos con descripción vacía, precio en cero o precio sin fecha y pasarlos a John Molina para su revisión (OPE-08)',
      },
    ],
    [
      'Elegir la obra y el periodo',
      { entregable: 'Alcance y criterio de comparación, con BIOENA como obra candidata' },
    ],
  ])
  await ajustar(db, 'PRC1', [
    [
      'Validar la estructura de carpetas',
      {
        nombre:
          'Validar la estructura de carpetas y la filosofía de trabajo del repositorio: qué va en Procore, qué en SharePoint, qué en la plataforma documental del cliente y qué pasa con los Excel personales',
      },
    ],
    [
      'Medir el uso actual',
      {
        entregable:
          'Línea base, a partir de lo que midió la consultoría, y lista de proyectos nuevos',
      },
    ],
    [
      'Aplicar el estándar en Era Dorada',
      {
        nombre:
          'Aplicar el estándar en Era Dorada y crear los usuarios de HL y del subcontratista, con doble autenticación',
        entregable: 'Era Dorada configurada, con su plan de adopción de una página',
      },
    ],
  ])
}

const CODIGOS = ['MT27', 'CRM1', 'OPUS1', 'LIB1', 'PRC1']
async function resumen(db: BaseDatos) {
  for (const c of ['M365-1', ...CODIGOS]) {
    const f = await fila(db, c)
    const cr = await leerCronograma(db, f)
    const cortes = await db.select().from(corte).where(eq(corte.charterId, f.id))
    console.log(
      c,
      `v${cr.version}`,
      cr.actividades.length,
      'actividades,',
      cortes.length,
      'cortes',
      cortes.map((k) => `${k.fecha} EV ${k.evProyecto}`).join(),
    )
  }
}

class Revertir extends Error {}
if (modo === 'local') {
  const db = await crearDb(':memory:')
  const ts = new Date().toISOString()
  await db.insert(usuario).values({ id: v7(), correo: DUENO, nombre: 'Prueba', hashClave: 'x' })
  await db.insert(categoria).values({
    id: v7(),
    nombre: 'Transformación Digital',
    color: '#5B6773',
    colorFondo: '#ECEFF2',
    creadoEn: ts,
  })
  const archivos = [
    'mt27-2026-12-29',
    'crm1-2026-12-14',
    'opus1-2026-12-29',
    'lib1-2026-12-29',
    'prc1-2026-12-29',
  ]
  for (const [i, c] of CODIGOS.entries()) await crear(db, c, `${archivos[i]}.md`, true)
  await db.transaction((tx) => todo(tx))
  await resumen(db)
  await cerrarDb(db)
} else if (modo === 'prueba' || modo === 'real') {
  const db = await abrirDb(process.env.DATABASE_URL!)
  try {
    if (modo === 'real') {
      const respaldo: Record<string, unknown> = {}
      for (const c of CODIGOS) {
        const f = await fila(db, c)
        respaldo[c] = {
          charter: f,
          cronograma: await leerCronograma(db, f),
          listas: await db.select().from(itemLista).where(eq(itemLista.charterId, f.id)),
          riesgos: await db.select().from(riesgo).where(eq(riesgo.charterId, f.id)),
        }
      }
      writeFileSync(process.argv[3]!, JSON.stringify(respaldo, null, 1), { flag: 'wx' })
    }
    await db.transaction(async (tx) => {
      await todo(tx)
      await resumen(tx)
      if (modo === 'prueba') throw new Revertir()
    })
    console.log('GUARDADO')
  } catch (e) {
    if (!(e instanceof Revertir)) throw e
    console.log('PRUEBA REVERTIDA')
  } finally {
    await cerrarDb(db)
  }
} else throw new Error('Modo: local, prueba o real')
