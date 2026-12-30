# Diagnóstico: la consultoría frente al Motor Tecnológico (2026-12-30)

**Aprobado por el usuario el 2026-12-30, con carga en la próxima sesión. Los ajustes todavía no están en Neon.** Cruza los entregables de InstaData / Azurian (agosto de 2026) y el `Insumo Project Charter v0.2` con MT27 y los charters de sus cuatro ejes, y propone los ajustes de cada uno.

## 1. Conclusiones

1. **Los cuatro ejes sirven, pero les falta una base común.** La consultoría dice que el problema de Grupo HL es de gobierno, no de ejecución. Ningún charter actual cubre quién decide, con qué prioridad, con qué seguridad ni quién responde por cada dato.
2. **Esa base va en M365-1**, que pasa a llamarse «Gobierno de TI y Microsoft 365». Es transversal: pone las reglas que usan los cuatro ejes. La propuesta está rehecha en `m365-1-2026-12-30.md`.
3. **Las brechas críticas de seguridad y continuidad no están en ningún charter.** Son el servidor sin soporte desde 2020, Libra sin doble autenticación, OPUS sin cifrado ni registros, un solo proveedor de internet en la sede y el datacenter sin plan de recuperación. Entran en M365-1, con cierre el 30 de junio de 2027.
4. **Falta una iniciativa en el eje 2:** el gobierno del dato sobre Libra, OPUS y Procore. Sin ella, los tableros y la IA se apoyan en datos que hoy cumplen 3 de 13 reglas de calidad.
5. **Hay demasiado al mismo tiempo.** La consultoría recomienda entre 3 y 5 iniciativas activas por trimestre. MT27 tiene 9 simultáneas de mayo a noviembre, y serían 10 con la del punto anterior.
6. **Parte del plan ya avanzó.** El insumo dice que en 2026 no se ejecutó nada del plan de la consultoría, pero la app de cantidades (PC1) y la radicación de facturas (RF1) responden a dos de sus proyectos y ya tienen avance. Conviene decirlo en la síntesis para la Gerencia General.

## 2. Cómo se enmarca la consultoría en los ejes

La consultoría deja 62 puntos: 46 proyectos, 10 acciones y 6 capacidades permanentes. El detalle, uno por uno, está en el anexo.

| Eje | Qué recibe de la consultoría | Puntos |
|---|---|---|
| **Transversal · Gobierno de TI (M365-1)** | Decisión y comités, portafolio, relación con las áreas, roles, riesgos, seguridad, continuidad, adopción y estrategia | 21 |
| **1 · Sistemas Core** | Libra, Zoho CRM, integraciones, orden de Microsoft 365 y repositorio único de documentos | 7 |
| **2 · Data driven** | Gobierno del dato, datos maestros, tableros, indicadores, app de campo y modelo predictivo | 11 |
| **3 · IA y automatización** | Copilot, automatización de facturas, compras, contratos, cierre financiero y Gestión Humana | 11 |
| **4 · Vigilancia Tecnológica** | Radar semestral, sensores, drones, captura 3D, cámaras y canal de ideas | 7 |
| **Fuera del Motor** | Cultura corporativa, que necesita un dueño en Gestión Humana | 5 |

### Qué tan cubierto está hoy

| Tema de la consultoría | Hoy | Con los ajustes |
|---|---|---|
| Gobierno y portafolio de TI | Sin cubrir | M365-1, etapas 1.1 y 1.2 |
| Seguridad y continuidad | Sin cubrir | M365-1, etapa 1.3 |
| Gobierno del dato | Sin cubrir | MT27 2.4 (nueva) y M365-1 1.5 |
| Integración de los sistemas | Parcial: OPUS1 compara una obra | M365-1, tres conexiones |
| Repositorio único de documentos | Parcial: PRC1 1.1.1 | PRC1 y M365-1, una sola decisión |
| Libra | Cubierto en lo principal por LIB1 | Dos criterios de calidad más |
| Zoho CRM | Parcial: CRM1 cubre la web, el chat y las encuestas | Dueño del dato, proceso documentado y tablero del pipeline |
| Reporte de campo | Parcial: PC1 cubre cantidades y horas | Igual. Costos, calidad y seguridad se deciden después del piloto |
| Automatización de soporte | Parcial: RF1, LA1, plan de abastecimiento | Igual. Lo demás espera en el portafolio |
| Vigilancia tecnológica | Parcial: MT27 empezaría el radar de cero | Se parte del radar ya entregado |
| Cultura | Sin cubrir | Solo la adopción de cada iniciativa. Lo demás, en Gestión Humana |

## 3. Contradicciones por resolver

| Tema | Qué se contradice | Recomendación |
|---|---|---|
| **Carga** | Tope de 3 a 5 iniciativas por trimestre; MT27 tiene 9 a la vez de mayo a noviembre. El equipo es de 4 personas y su demanda ya se estimó en 5. | Llevar la carga al Comité Directivo en marzo. Si hay que aplazar, que esperen 2.3 Escenarios, 3.5 Memorias y 3.6 Metrados: son las que no alimentan los KPI de 2027. |
| **Repositorio oficial** | La visión dice Libra, PRC1 deja abierto Procore o SharePoint, y la consultoría pide un repositorio técnico único como primera decisión de arquitectura. | Repartir por tipo de documento en una sola sesión, del 15 al 26 de febrero. |
| **Fecha del primer dominio de datos** | El insumo dice junio, pero OPUS1 termina la codificación el 2 de julio. | Cerrarlo el 9 de julio. |
| **Tablero de control de obra** | El insumo lo pide para el tercer trimestre. Las conexiones que necesita terminan el 1 de octubre. | Publicarlo en noviembre, con la misma obra que compara OPUS1. |
| **Dónde vive el portafolio** | El insumo propone una lista en SharePoint con Power BI. La plataforma de Project Charter ya tiene fichas, avance, riesgos y presupuesto. | Lo aprobado, en la plataforma. Las ideas sin charter, en una lista de SharePoint. Así no se registra dos veces. |
| **Dueños** | LIB1 nombra líderes funcionales y la consultoría pide dueños de dato. | Que sean las mismas personas siempre que se pueda. |
| **Pilotos de vigilancia** | El radar recomienda adoptar los sensores de concreto; la priorización les da casi el puntaje más bajo (1,05). | Elegir el piloto por un problema real de una obra, no por el puntaje de uno de los dos documentos. |

## 4. Ajustes propuestos por charter

### MT27 · Motor Tecnológico 2027

| Fila | Hoy | Propuesta |
|---|---|---|
| 1.5 | Microsoft 365 · Fase 1 (charter por crear), 1 mar – 17 dic, John Molina, 20 % | **Gobierno de TI y Microsoft 365 · Fase 1 (M365-1), transversal a los cuatro ejes**, 12 ene – 17 dic, Ramiro Ovalle, **28 %** |
| 1.1 a 1.4 | 20 % cada una | 18 % cada una |
| 2.4 | No existe | **Gobierno del dato y tablero de control de obra (charter por crear)**, 5 abr * – 26 nov *, 25 %. Entrega un dominio de datos el 9 de julio y el tablero en noviembre |
| 2.1, 2.2 y 2.3 | 40, 40 y 20 % | 30, 30 y 15 % |
| 4.1 | Proceso de vigilancia y radar, 1 feb – 30 abr, 40 % | Igual en fechas, **a partir del radar de la consultoría** (34 tecnologías evaluadas) y con un canal para recibir y responder ideas, 35 % |
| 4.2 | Piloto, 60 % | 55 %. Candidatas que el radar recomienda adoptar: captura 3D con tableta, drones contratados como servicio, sensores de concreto y control GNSS de maquinaria |
| 4.3 | No existe | **Segunda revisión del radar**, 6 – 24 sep *, 10 % |

Además:

- **Supuesto nuevo:** el Comité Directivo confirma en marzo de 2027, con la carga del equipo, qué iniciativas arrancan. Si no hay capacidad, esperan escenarios de programación, memorias de cantidades y metrados y APU.
- **Criterio de éxito 2:** las del tercer cuatrimestre quedan liberadas solo si el Comité Directivo confirmó que arrancan. Sus fechas no cambian por ahora.
- **Riesgo «Iniciativas que no arrancan a tiempo»:** quedan 7 sin charter de 18: seis del Comité de IA y el gobierno del dato.
- **Riesgo «El equipo no alcanza para todo»:** sube de probabilidad 4 a 5, con el tope de iniciativas como mitigación.
- **3.6 Metrados y APU:** aplicar la prueba que propone el radar, una licitación real en paralelo con el método actual.
- **Efecto en el avance:** al bajar el peso de PC1, el mismo corte daría 9,9 % en vez de 10,8 %. El corte ya registrado no cambia. Se explica en la nota del siguiente.

### CRM1 · Zoho CRM

La consultoría señala que el conocimiento comercial está concentrado en una persona y que el dato de cliente no tiene dueño. CRM1 no lo trata. Se agrega un grupo:

| # | Actividad | Entregable | Peso | Inicio | Fin |
|---|---|---|---|---|---|
| **1.6** | **Continuidad comercial y pipeline** | | **8 %** | **1 mar** | **14 may** |
| 1.6.1 | Nombrar al dueño del dato de cliente y a su respaldo | Dueño y respaldo nombrados | 15 % | 1 mar | 5 mar |
| 1.6.2 | Documentar el proceso comercial que hoy maneja una sola persona | Proceso documentado y probado por el respaldo | 45 % | 29 mar | 23 abr |
| 1.6.3 | Publicar el tablero del pipeline para las gerencias de Desarrollo | Tablero en uso | 40 % | 19 abr | 14 may |

- **Pesos:** 1.2 pasa de 25 a 22 %, 1.3 de 30 a 27 % y 1.4 de 25 a 23 %. 1.1 y 1.5 no cambian.
- **Fase 2:** agregar la caracterización y prospección de clientes mineros y cementeros. La integración con Libra se hace en M365-1.

### OPUS1 · OPUS

Sin cambio de fechas ni de pesos.

- **1.1.2:** revisar también la conexión automática (API), el cifrado, los registros de auditoría y el control de accesos. Las correcciones se hacen en M365-1 1.3.2.
- **1.3.1:** la tabla de equivalencias entre OPUS y Libra es la base del primer dominio de datos. Se hace una sola vez y la usan las dos iniciativas.
- **1.6.1:** la obra comparada alimenta el tablero de control de obra (MT27 2.4).
- **Fase 2:** agregar la consulta de precios unitarios y presupuesto para los residentes de obra. Venía en el proyecto «OPUS HL Fase 2» y no quedó en OPUS1.

### LIB1 · Libra

Sin cambio de fechas ni de pesos.

- **1.2.2 (proveedores):** que el entregable incluya resolver los 160 pares de NIT repetidos con bloqueo de pagos distinto. Son cinco días: confirmar si alcanzan.
- **1.3.1 (artículos):** revisar también los precios en cero (6,4 %) y sin fecha (10,5 %).
- **1.6.1 (obra del diagnóstico):** considerar BIOENA. Ninguna de sus 15.338 líneas de costo, por COP 36.750 M, tiene cantidad ni valor facturado.
- **Doble autenticación en Libra:** se hace en M365-1, del 18 de enero al 19 de marzo. Coincide con 1.2 y usa a las mismas personas.

### PRC1 · Procore

Sin cambio de fechas ni de pesos.

- **1.1.1 (repositorio):** incluir la plataforma documental del cliente y los Excel personales, que la consultoría encontró como repositorios paralelos.
- **1.1.3 (línea base):** partir de lo ya medido. El 73 % de la actividad está en un proyecto y el 31 % en un usuario.
- **1.2.1 (usuarios del subcontratista):** crearlos con la doble autenticación ya activa. M365-1 la entrega el 14 de mayo, un día hábil antes del piloto.
- **Plan de adopción:** el piloto lleva la página que pide la política de adopción.

### PC1, RF1, AC1 y LA1

Están en ejecución: no se tocan sus fechas ni sus pesos.

- **PC1:** en el plan de despliegue (5.2), decidir si después se capturan calidad, seguridad y costos, y qué equipos móviles faltan en obra.
- **RF1:** medir el ciclo actual antes de ponerla en uso, como ya estaba pendiente. La consultoría pide lo mismo antes de abrir otra fase de automatización. Usa los proveedores depurados de LIB1 1.2.2, que termina el 12 de febrero.
- **AC1:** su estructura de repositorio, terminada en diciembre, es insumo para la decisión de febrero.
- **LA1:** sin ajustes.

## 5. Lo que queda en espera

Entran al portafolio con ficha y se deciden allí. Los cuatro primeros tienen la mejor relación entre impacto y esfuerzo según la calificación de la consultoría:

| Proyecto | Eje | Impacto | Complejidad | Cuándo |
|---|---|---|---|---|
| Cierre financiero mensual | 3 y 1 | 4,9 | 1,4 | Primer candidato, después del diagnóstico de LIB1 (oct 2027) |
| Facturación a clientes y cartera | 3 y 1 | 4,8 | 2,4 | 2028 |
| Ingreso y retiro de personal de obra | 3 | 3,8 | 1,0 | 2028 |
| Trámites de Gestión Humana | 3 | 3,0 | 1,0 | 2028 |
| Contratos y otrosíes | 3 y 1 | 2,6 | 1,6 | Con la Fase 2 de CRM1 |
| Portal de proveedores | 3 y 1 | 3,5 | 3,6 | 2028, después de Procore con subcontratistas |
| Los 39 indicadores corporativos | 2 | 3,2 | 2,2 | Después del primer dominio de datos |
| Lago de datos y modelo predictivo | 2 | 6,3 y 7,4 | 6,8 y 6,0 | 2028, cuando los datos sean confiables |

## 6. Decisiones

Tomadas por el usuario el 2026-12-30:

1. **M365-1:** el responsable es Ramiro Ovalle y el patrocinador, la Gerencia General. Así este charter cumple el papel del «Programa de Evolución Tecnológica» que propone el insumo y no se crea otro.
2. **Gobierno del dato:** entra a MT27 como 2.4. Depende de aprobar la propuesta de InstaData (14 semanas, COP 166,9 M) antes de abril.
3. **Carga:** si el equipo no alcanza, esperan 2.3, 3.5 y 3.6 de MT27. Se lleva al Comité Directivo en marzo.

4. **Carga en Neon:** aprobada para M365-1 y los ajustes de la sección 4 a MT27, CRM1, OPUS1, LIB1 y PRC1. Se hace en la próxima sesión.

Pendiente:

5. **Cultura:** pedir a la Gerencia General un dueño en Gestión Humana. La consultoría lo ubica entre lo prioritario y TI no debería liderarlo.

## Anexo · Los 62 puntos, uno por uno

T = transversal, F = fuera del Motor. El primer eje es el principal.

| # | Punto de la consultoría | Eje | Dónde queda | Estado |
|---|---|---|---|---|
| 1 | Roles y cargos de ID & TI (decisión D2) | T | M365-1 1.1.2 | Nuevo |
| 2 | F1 · Gobierno y decisión de TI | T | M365-1 1.1 | Nuevo |
| 3 | F2 · Portafolio único y valor | T | M365-1 1.2 | Nuevo |
| 4 | F3 · Relación con el negocio y adopción | T | M365-1 1.2 y 1.6 | Nuevo |
| 5 | F4 · Gobierno del dato sobre Libra, OPUS y Procore | 2, T | MT27 2.4 y M365-1 1.5.1 | Nuevo |
| 6 | Especialista de datos y cierre del rol temporal | T | M365-1 1.7.2 y Fase 2 | Nuevo |
| 7 | Registro de riesgos de TI | T | M365-1 1.1.5. Validación de la Junta en Fase 2 | Nuevo |
| 8 | Estructura objetivo de TI | T | M365-1 Fase 2 | Nuevo |
| 9 | Gobierno de Datos (roles, catálogo y reglas) | 2, T | MT27 2.4 y M365-1 1.5.4 | Nuevo |
| 10 | Racionalizar los 39 indicadores | 2 | Portafolio | En espera |
| 11 | Alfabetización de datos | 2 | Portafolio | En espera |
| 12 | Datos maestros de clientes, proveedores y proyectos | 2, 1 | MT27 2.4, LIB1 1.2.2 y CRM1 1.6.1 | Parcial |
| 13 | Archivo histórico anterior a 2020 | 2 | Portafolio | En espera |
| 14 | Lago de datos | 2 | Portafolio, 2028 | En espera |
| 15 | Tablero ejecutivo para Gerencia y Junta | 2 | MT27 2.4, primera versión de una obra | Parcial |
| 16 | Alertas y modelo predictivo | 2, 3 | Portafolio, 2028 | En espera |
| 17 | Infraestructura y respaldo en la nube | T | M365-1 1.3.4 y 1.3.5, solo el servidor sin soporte | Parcial |
| 18 | Gobierno de Microsoft 365 | 1, T | M365-1 1.4 | Nuevo |
| 19 | Estabilización de Libra | 1 | LIB1 | Cubierto |
| 20 | Integración de Libra, OPUS, Procore y Zoho | 1, 2 | M365-1 1.5 | Parcial |
| 21 | Operación centralizada en obra | 1, 2 | PRC1 y PC1 | Parcial |
| 22 | Repositorio único de personas | 3 | Portafolio | En espera |
| 23 | Trámites de Gestión Humana | 3 | Portafolio | En espera |
| 24 | Ingreso y retiro de personal de obra | 3 | Portafolio | En espera |
| 25 | Compras y abastecimiento | 3, 1 | MT27 3.3 y LIB1 1.4 y 1.5 | Parcial |
| 26 | Portal de proveedores | 3, 1 | Portafolio | En espera |
| 27 | Contratos y otrosíes | 3, 1 | CRM1 Fase 2, solo contratos con clientes | Parcial |
| 28 | Facturación a clientes y cartera | 3, 1 | Portafolio | En espera |
| 29 | Cierre financiero mensual | 3, 1 | LIB1 1.6 da el diagnóstico | Parcial |
| 30 | Calidad del SGI | 3, 1 | Portafolio. AC1 y PRC1 cubren una parte | Parcial |
| 31 | Modelo de cultura propio | F | Gestión Humana | Sin dueño |
| 32 | Gestión del cambio | T | M365-1 1.2.5, plan de adopción | Parcial |
| 33 | Comunicación de la transformación digital | F | Gestión Humana, con apoyo de ID & TI | Sin dueño |
| 34 | Formación en cultura digital | F | Gestión Humana | Sin dueño |
| 35 | Gestores digitales por obra o proceso | T | Interlocutores (M365-1) y líderes funcionales (LIB1 y PRC1) | Parcial |
| 36 | Universidad Corporativa | F | Gestión Humana. AC1 aporta la consulta técnica | Sin dueño |
| 37 | Innovación democrática | 4 | MT27 4.1, canal de ideas | Parcial |
| 38 | Reconocimiento por adopción | F | Gestión Humana | Sin dueño |
| 39 | Entorno Común de Datos (repositorio técnico) | 1, 2 | PRC1 1.1.1 y M365-1 1.4 | Parcial |
| 40 | Copilot en documentos y pliegos | 3 | M365-1 1.6.1 | Nuevo |
| 41 | Automatización RPA (PIX) | 3 | RF1, el proceso de facturas | Parcial |
| 42 | Consolidación de Zoho CRM | 1 | CRM1, grupo 1.6 | Nuevo |
| 43 | Ampliación de Zoho CRM | 1 | CRM1 Fase 2 | Nuevo |
| 44 | Cámaras y monitoreo remoto de obra | 4 | Candidata a MT27 4.2 | En espera |
| 45 | App móvil de reporte de campo | 2 | PC1, cantidades y horas | Parcial |
| 46 | Sensores de madurez del concreto | 4 | Candidata a MT27 4.2 | En espera |
| 47 | Servidor Windows 2008 R2 | T | M365-1 1.3.4 y 1.3.5 | Nuevo |
| 48 | Doble autenticación en los sistemas core | T, 1 | M365-1 1.3.1 y 1.3.2 | Nuevo |
| 49 | Seguridad de OPUS | T, 1 | M365-1 1.3.2 | Nuevo |
| 50 | Hallazgos de seguridad de Microsoft 365 | T, 1 | M365-1 1.3.3 | Nuevo |
| 51 | Segundo enlace de internet | T | M365-1 1.3.6 | Nuevo |
| 52 | Continuidad del datacenter | T | M365-1 1.3.6 | Nuevo |
| 53 | Equipos móviles en obra | 2 | PC1 5.2 | Parcial |
| 54 | Escaneo y fotogrametría con drones | 4 | Candidata a MT27 4.2 | En espera |
| 55 | Captura 3D con tableta | 4 | Candidata a MT27 4.2 | En espera |
| 56 | Control GNSS de maquinaria | 4 | Candidata a MT27 4.2 | En espera |
| 57 | F6 · Estrategia, presupuesto y proveedores | T | M365-1 1.1.1 y 1.7.3 | Nuevo |
| 58 | F5 · Ciclo de soluciones con compuertas | T | M365-1 1.6.2 | Nuevo |
| 59 | Operación y soporte de TI | T | M365-1 1.3.7, solo disponibilidad | Parcial |
| 60 | Ciberseguridad corporativa | T | M365-1 1.3 | Nuevo |
| 61 | Prueba de intrusión anual | T | M365-1 Fase 2 | Nuevo |
| 62 | Vigilancia tecnológica semestral | 4 | MT27 4.1 y 4.3 | Parcial |

## Fuentes y límites

- `Insumo_Project_Charter_Evolucion_Tecnologica_HL_v0.2.docx` y los entregables de `Instadata Consultoria.zip`: frentes, olas, roles, gobierno e indicadores, operabilidad, analítica, cultura, radar, hoja de ruta, priorización y matriz de arquitectura.
- `Propuesta_Gobierno_Datos_GrupoHL.html` (diciembre de 2026).
- Los siete videos del zip no se revisaron.
- Las cifras de la consultoría son de junio a agosto de 2026. Las de seguridad se vuelven a verificar al empezar M365-1.
