# umh8705 · Dermatología

Laboratorios interactivos de **Dermatología** (UMH 8705, obligatoria, 5 ECTS, impartida en inglés), Máster Erasmus Mundus EMOTION en Ciencias en Salud y Cuidado de la Piel. Aplicación web de un solo fichero (`index.html`): funciona en el navegador, sin cuenta, sin servidor y sin clave de IA.

**Usar la app:** https://campusia-emotionmaster.github.io/umh8705/

**Idiomas:** inglés (por defecto), español y portugués; selector en la barra superior (o `?lang=es` / `?lang=pt`). Un laboratorio concreto se abre con `?lab=<id>` (id: `psoriasis`, `atopica`, `superficie`, `uv`, `melanoma` o `pelo`).

> *English summary.* Six interactive labs supporting Dermatology (PASI of psoriasis; SCORAD of atopic dermatitis; affected body surface with the rule of nines, palms and the fingertip unit; UV index and erythemal dose; T category of melanoma with the Breslow thickness; hair cycle). Each follows predict → experiment → explain → practise. All patients and data are simulated; challenges are generated and marked by code; each simulator offers the equivalent R code. Optional Socratic AI tutor with the student's own key. Teaching content beyond the official sources is a proposal pending review by the teaching staff. The app does not diagnose, does not guide treatment, does not prepare the multiple-choice exam and does not replace the classes or a health professional.

## Qué hace

Cada laboratorio sigue el ciclo: **predice** (pre-test, el simulador queda bloqueado hasta entonces) → **experimenta** → **explica** (el código señala conceptos clave, sin nota) → **practica** (retos nuevos generados por código con semilla, solución calculada y feedback inmediato).

| Laboratorio | Qué se hace | Qué calcula o comprueba el código |
|---|---|---|
| PASI | Pesar cada región en la gravedad de la psoriasis | Puntos de una región, categoría de área, PASI total y PASI tras una reducción |
| SCORAD | Combinar extensión, intensidad y síntomas | SCORAD total, parte que aporta la intensidad, puntos de la intensidad y reducción porcentual |
| Superficie | Estimar la superficie corporal afectada | Regla de los nueves, palmas, gramos con la unidad de la punta del dedo y días que dura un tubo (cálculo de ejemplo) |
| UV | Interpretar el índice UV y la dosis | Índice e irradiancia, minutos hasta la MED y dosis en SED |
| Melanoma | Asignar la categoría T | Categoría T según el espesor de Breslow, micrómetro ocular, distancia a un umbral e incidencia por 100 000 |
| Pelo | Entender el ciclo del folículo | Porcentaje en telógeno, caída diaria, longitud al final del anagen y porcentaje de un tricograma |

Además: ruta adaptativa explicable (BKT con olvido, semivida de 14 días), repaso espaciado e intercalado (cajas de Leitner), progreso con ganancia normalizada de Hake, panel del profesorado (`labs.json` validado y análisis de registros anónimos), ejemplo de demostración, y **código en R equivalente y datos en CSV** en los simuladores numéricos.

## Contenido y revisión

El resultado de aprendizaje de la ficha UMH (RA 2) y los objetivos, los resultados esperados y la modalidad de evaluación del programa de la Università del Piemonte Orientale (FA0531, en italiano) son los **literales de las fuentes** (las traducciones son del equipo) (asignatura 8705, validada el sin validar (ficha UMH «validada N»; programa UPO 2026/27)). **Los temas del programa, los textos, los retos, las pistas y los parámetros de los modelos son propuestas pendientes de revisión por el profesorado**, y la app lo indica en pantalla. Los datos de los ejemplos son **simulados**.

### Qué cubre y qué no

- **Cubre** de forma parcial el resultado de aprendizaje de la ficha UMH (conocer los síntomas dermatológicos y las características clínicas de las principales alteraciones de la piel) y los objetivos del programa UPO (enfermedades cutáneas, daño por UV y fotoprotección), solo en su parte cuantitativa: seis escalas y medidas que se pueden practicar con números.
- **No cubre** el reconocimiento de lesiones primarias y secundarias, el microbioma, las dermatitis infecciosas, el acné, la rosácea ni la hidradenitis, las alergias, el melasma, las reacciones a fármacos, los linfomas cutáneos, las enfermedades raras, la histopatología ni la dermatología regenerativa, **ni los tratamientos de ninguna enfermedad**, y **no prepara el examen** escrito de opción múltiple; cada estudiante lo prepara con las clases, los casos clínicos y los artículos.
- **No diagnostica ni da consejo médico.** Los pacientes y los datos son ficticios; el PASI y el SCORAD los puntúa un profesional; la regla de los nueves, la palma y la unidad de la punta del dedo son aproximaciones, y los gramos y los días de un tubo son un cálculo de ejemplo, no una pauta de tratamiento; el índice UV, la MED y los minutos teóricos con protector son orientaciones, no garantías.
- **Aviso sobre las fuentes:** la ficha UMH solo contiene la descripción y un resultado de aprendizaje (RA 2), sin objetivos, unidades, horas ni evaluación, y figura como no validada; el programa UPO está en italiano.

## Cómo se usa la IA

Opcional. Sin clave hay pistas graduadas. Con la clave propia del estudiante (OpenAI, Google Gemini o Anthropic Claude) se activa un tutor socrático inspirado en Kestin et al. (2025, *Scientific Reports* 15:17458, doi:10.1038/s41598-025-97652-6). Recibe la solución resuelta para orientarse y el código elimina de su respuesta las frases que la revelen. El tutor no da por válida ninguna decisión real.

## Privacidad

Todo se guarda solo en el navegador. Solo con el tutor sale hacia el proveedor el reto, su solución y lo que escribe el estudiante, con correos, teléfonos e identificadores enmascarados (no los nombres propios) y tras un aviso con muestra del envío. El registro para investigación se exporta solo si el estudiante lo decide (seudónimo aleatorio, sin hora exacta, sin textos salvo que lo marque) con diccionario de datos.

## Límites

- Modelos docentes simplificados con pacientes y datos simulados: sirven para razonar y practicar el cálculo, no para diagnosticar, decidir un tratamiento ni sustituir la valoración de un profesional sanitario.
- Las escalas se simplifican (por ejemplo, el PASI ignora las diferencias entre pacientes y el estadio completo del melanoma depende de más datos que la categoría T); las constantes (1 palma ≈ 1 %, 0,25 g por 1 % de superficie, la MED de ejemplo, el ciclo del pelo) son aproximaciones que varían entre personas.
- La detección de conceptos busca palabras y sinónimos; no evalúa si el razonamiento es correcto. El filtro del tutor reduce, no elimina, el riesgo de que revele la respuesta.
- Estado de las pruebas: la lógica (PASI, SCORAD, superficie, índice UV y dosis, categoría T de la AJCC y ciclo del pelo, generación y corrección de retos, dominio, agregación y validación de `labs.json`) está probada en Node; la interfaz se ha comprobado en el navegador. No se ha probado con clave de IA real ni con estudiantes.

## Referencias principales

Fredriksson y Pettersson (1978) doi:10.1159/000250839 · ETFAD (1993) doi:10.1159/000247298 · Long y Finlay (1991) doi:10.1111/j.1365-2230.1991.tb01232.x · Fitzpatrick (1988) doi:10.1001/archderm.1988.01670060015008 · Gershenwald et al. (2017) doi:10.3322/caac.21409 · Stenn y Paus (2001) doi:10.1152/physrev.2001.81.1.449 · OMS et al. (2002) Global Solar UV Index (guía, sin DOI) · Kestin et al. (2025) doi:10.1038/s41598-025-97652-6 · Roediger y Karpicke (2006) · Cepeda et al. (2006) · Dunlosky et al. (2013) · Corbett y Anderson (1995) · Hake (1998).

## Investigación

La app produce datos y análisis descriptivo; **no** produce por sí sola evidencia publicable. Para publicar hacen falta la aprobación del Órgano Evaluador de Proyectos (OEP) de la UMH, el consentimiento informado, el RGPD y, idealmente, un diseño prerregistrado en OSF con grupo de comparación.

## Adoptarla en otra universidad o asignatura

Cambiar `src/curriculum.js` y `src/labs.js`, traducir en `src/i18n.js`, montar con `python3 build.py` y comprobar con `node tests/nucleo_test.cjs` y `node tests/retos_test.cjs`.

## Autoría

Fernando Borrás Rocher ([0000-0002-5519-4573](https://orcid.org/0000-0002-5519-4573)) y Elisa Zavattaro ([0000-0003-4537-3014](https://orcid.org/0000-0003-4537-3014), responsable de la asignatura, Università del Piemonte Orientale). Afiliación de quien no lleva otra indicada: Universidad Miguel Hernández de Elche. Elisa Zavattaro (ORCID 0000-0003-4537-3014, afiliación UPO en ORCID, confianza alta) figura como responsable de la asignatura y única docente en el programa UPO y se incluye como coautora: conviene que confirme su conformidad para publicar bajo MIT. Roles CRediT y conformidad de cada autor con la licencia: pendientes de confirmar antes de la publicación.

## Licencia y cita

Código bajo licencia MIT (`LICENSE`). [![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25584068.svg)](https://doi.org/10.5281/zenodo.25584068)

Borrás Rocher, F. y Zavattaro, E. (2026). *umh8705: interactive labs for dermatology (EMOTION Erasmus Mundus Master)* (versión 1.0.0) [Software]. El DOI 10.5281/zenodo.25584068 reúne todas las versiones; el de la versión 1.0.0 es 10.5281/zenodo.25584069. Los metadatos de cita están en `CITATION.cff`.
