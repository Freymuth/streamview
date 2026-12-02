// Genera la presentación EFT desde la raíz del proyecto con npm run presentacion.
const fs = require("node:fs");
const pptxgen = require("pptxgenjs");
const datos = JSON.parse(fs.readFileSync("data/processed/comportamiento.json", "utf8"));
const suma = (filas, campo) => filas.reduce((total, fila) => total + fila[campo], 0);
const fmt = (valor, dec = 0) => valor.toLocaleString("es-CL", {
  minimumFractionDigits: dec, maximumFractionDigits: dec,
});
const equipo = "Christopher Freymuth y Fernando Carter";
const docente = "Viviana Soledad Poblete López";
const cuentas = suma(datos.cuentas, "cuentas");
const sesiones = suma(datos.consumo, "sesiones");
const bajas = suma(datos.cuentas, "bajas") / cuentas * 100;
const buffer = suma(datos.dispositivos, "con_buffer") / sesiones * 100;
const csat = suma(datos.valoraciones, "suma_csat") / suma(datos.valoraciones, "resenas");
const pres = new pptxgen();
pres.layout = "LAYOUT_16x9";
pres.title = "StreamView Analytics - Presentación y defensa";
pres.author = equipo;
pres.theme = { headFontFace: "Calibri", bodyFontFace: "Calibri", lang: "es-CL" };

pres.defineSlideMaster({ title: "PORTADA", background: { color: "0F172A" } });
pres.defineSlideMaster({ title: "CONTENIDO", background: { color: "FFFFFF" },
  objects: [{ rect: { x: 0, y: 0, w: 0.18, h: 5.625, fill: { color: "2563EB" } } }],
  slideNumber: { x: 9.3, y: 5.3, w: 0.5, h: 0.25, fontSize: 9, color: "6B7280" } });

const card = (s, x, y, w, h, color = "F1F5F9") => s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color }, line: { color: "E2E8F0", width: 0.75 } });
const title = (s, t, sub) => {
  s.addText(t, { x: 0.5, y: 0.25, w: 9, h: 0.55, fontSize: 24, bold: true, color: "0F172A", isTextBox: true, margin: 0 });
  if (sub) s.addText(sub, { x: 0.5, y: 0.8, w: 9, h: 0.32, fontSize: 12.5, color: "6B7280", isTextBox: true, margin: 0 });
};
const hdr = (t) => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: "2563EB" }, fontSize: 10.5 } });
const cell = (t, o = {}) => ({ text: t, options: Object.assign({ fontSize: 9.5, color: "1E293B", valign: "top" }, o) });
const stat = (s, x, y, w, num, label, color = "2563EB") => {
  card(s, x, y, w, 1.25);
  s.addText(num, { x, y: y + 0.08, w, h: 0.6, fontSize: 30, bold: true, color, align: "center", isTextBox: true, margin: 0 });
  s.addText(label, { x: x + 0.08, y: y + 0.7, w: w - 0.16, h: 0.5, fontSize: 10, color: "475569", align: "center", isTextBox: true, margin: 0 });
};
const bullets = (items, o) => items.map((t, i) => ({ text: t, options: Object.assign({ bullet: true, breakLine: i < items.length - 1 }, o || {}) }));
const TB = { border: { type: "solid", pt: 0.5, color: "CBD5E1" }, fontFace: "Calibri" };

// 1 PORTADA
let s = pres.addSlide({ masterName: "PORTADA" });
s.addShape(pres.shapes.RECTANGLE, { x: 0.6, y: 1.35, w: 0.9, h: 0.09, fill: { color: "F97316" }, line: { color: "F97316", width: 0 } });
s.addText("StreamView Analytics", { x: 0.6, y: 1.55, w: 8.8, h: 0.9, fontSize: 44, bold: true, color: "FFFFFF", isTextBox: true, margin: 0 });
s.addText("Catálogo, comportamiento y experiencia de reproducción", { x: 0.6, y: 2.5, w: 8.8, h: 0.7, fontSize: 19, color: "BFDBFE", isTextBox: true, margin: 0 });
s.addText("ADY1104 · Evaluación Final Transversal · Duoc UC", { x: 0.6, y: 3.4, w: 8.8, h: 0.35, fontSize: 14, color: "94A3B8", isTextBox: true, margin: 0 });
s.addText(equipo, { x: 0.6, y: 3.8, w: 8.8, h: 0.35, fontSize: 14, color: "94A3B8", isTextBox: true, margin: 0 });
s.addText("Docente: " + docente, { x: 0.6, y: 4.2, w: 8.8, h: 0.35, fontSize: 14, color: "94A3B8", isTextBox: true, margin: 0 });
s.addNotes("[0:15] Presentar al equipo y el objetivo de la EFT. Las preguntas de la defensa son cruzadas.");

// 2 PROBLEMA
s = pres.addSlide({ masterName: "CONTENIDO" });
title(s, "1. Problema de negocio", "La información de catálogo y comportamiento está dispersa");
card(s, 0.5, 1.3, 4.3, 1.45);
s.addText([{ text: "Contexto", options: { bold: true, fontSize: 13, color: "2563EB", breakLine: true } },
  ...bullets(["Plataforma de streaming por suscripción, miles de títulos", "Reportes independientes con criterios distintos", "Decisiones de adquisición con información parcial"])],
  { x: 0.62, y: 1.36, w: 4.1, h: 1.35, fontSize: 11.5, color: "1E293B", valign: "top", isTextBox: true, margin: 0 });
card(s, 5.0, 1.3, 4.5, 1.45);
s.addText([{ text: "Objetivos de comunicación", options: { bold: true, fontSize: 13, color: "2563EB", breakLine: true } },
  ...bullets(["Informar el estado del catálogo", "Explorar bajas y preferencias de consumo", "Detectar fricción en la reproducción"])],
  { x: 5.12, y: 1.36, w: 4.3, h: 1.35, fontSize: 11.5, color: "1E293B", valign: "top", isTextBox: true, margin: 0 });
s.addTable([[hdr("Audiencia"), hdr("Decisión que apoya"), hdr("Vista")],
  [cell("Directorio y Gerencia General", { bold: true }), cell("Estado del catálogo y dónde invertir"), cell("Dashboard Ejecutivo")],
  [cell("Contenidos y Adquisición", { bold: true }), cell("Qué géneros, países y películas priorizar"), cell("Dashboard Analítico")],
  [cell("Data & Analytics", { bold: true }), cell("Qué tan confiable es cada número"), cell("Calidad y EDA")],
  [cell("Producto y Soporte", { bold: true }), cell("Qué fricción investigar primero"), cell("Comportamiento")]],
  Object.assign({ x: 0.5, y: 3.0, w: 9, colW: [3, 3.7, 2.3], rowH: 0.42 }, TB));
s.addNotes("[0:40] IE1. Conectar cada audiencia con la decisión que puede tomar y la vista correspondiente.");

// 3 FUENTES
s = pres.addSlide({ masterName: "CONTENIDO" });
title(s, "2. Fuentes de datos e integración", "Catálogo de Netflix y cuatro tablas académicas de la EP1");
s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: 1.35, w: 2.3, h: 0.7, fill: { color: "DBEAFE" }, line: { color: "2563EB", width: 1 } });
s.addText("16.000 películas\n18 variables", { x: 0.5, y: 1.35, w: 2.3, h: 0.7, fontSize: 11, bold: true, color: "0F172A", align: "center", valign: "middle", isTextBox: true, margin: 0 });
s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: 2.25, w: 2.3, h: 0.7, fill: { color: "FFEDD5" }, line: { color: "F97316", width: 1 } });
s.addText("16.000 series\n16 variables", { x: 0.5, y: 2.25, w: 2.3, h: 0.7, fontSize: 11, bold: true, color: "0F172A", align: "center", valign: "middle", isTextBox: true, margin: 0 });
s.addText("→", { x: 2.85, y: 1.85, w: 0.5, h: 0.5, fontSize: 28, color: "6B7280", align: "center", isTextBox: true, margin: 0 });
card(s, 3.4, 1.35, 2.7, 1.6);
s.addText([{ text: "Limpieza e integración", options: { bold: true, fontSize: 12, color: "2563EB", breakLine: true } },
  ...bullets(["Clave única uid (show_id se repite en 397 casos)", "20 decisiones documentadas", "0 = «sin dato», no cero"])],
  { x: 3.5, y: 1.4, w: 2.5, h: 1.5, fontSize: 10.5, color: "1E293B", valign: "top", isTextBox: true, margin: 0 });
s.addText("→", { x: 6.15, y: 1.85, w: 0.5, h: 0.5, fontSize: 28, color: "6B7280", align: "center", isTextBox: true, margin: 0 });
card(s, 6.7, 1.35, 2.8, 1.6);
s.addText([{ text: "Resultado", options: { bold: true, fontSize: 12, color: "2563EB", breakLine: true } },
  ...bullets(["Catálogo: 31.991 títulos", "Financiero: 3.540 películas (22% de las películas)"])],
  { x: 6.8, y: 1.4, w: 2.6, h: 1.5, fontSize: 10.5, color: "1E293B", valign: "top", isTextBox: true, margin: 0 });
s.addText([{ text: "Variables relevantes: ", options: { bold: true } }, { text: "tipo, género, país, idioma, año, popularidad, calificación (≥ 10 votos), votos, presupuesto, ingresos." }],
  { x: 0.5, y: 3.15, w: 9, h: 0.5, fontSize: 12, color: "1E293B", isTextBox: true, margin: 0 });
card(s, 0.5, 3.8, 9, 1.2, "FFF7ED");
s.addText([{ text: "Comportamiento · EP1. ", options: { bold: true, color: "C2410C" } },
  { text: "Usuarios (país, plan y estado) y contenidos (género) se enlazan con reproducciones (minutos, dispositivo, buffer) y reseñas (nota, CSAT) por user_id y content_id." }],
  { x: 0.65, y: 3.85, w: 8.7, h: 1.1, fontSize: 12, color: "1E293B", valign: "middle", isTextBox: true, margin: 0 });
s.addNotes("[0:50] IE6. Netflix usa uid porque show_id se repite. EP1 tiene sus propios títulos. Cada sesión y reseña se une con las dimensiones de usuario y contenido. Se validan las claves y se publican agregados.");

// 4 EDA
s = pres.addSlide({ masterName: "CONTENIDO" });
title(s, "3. Análisis exploratorio: patrones y hallazgos", "Tres patrones que cambian cómo se decide");
stat(s, 0.5, 1.3, 2.1, "7,29", "calificación de series vs. 6,35 de películas", "F97316");
stat(s, 0.5, 2.7, 2.1, "0,23", "Spearman popularidad-calificación en películas (series: 0,17)");
stat(s, 0.5, 4.1, 2.1, "37%", "de las películas no recupera su presupuesto", "0D9488");
s.addChart(pres.charts.BAR, [{ name: "ROI (x)", labels: ["Agregado", "Mediano", "Promedio (≥ USD 10.000)"], values: [2.9, 1.7, 4.2] }],
  { x: 2.8, y: 1.3, w: 3.7, h: 3.9, barDir: "col", chartColors: ["2563EB"], showValue: true, dataLabelFormatCode: "0.0\"x\"", dataLabelPosition: "outEnd", dataLabelColor: "0F172A", dataLabelFontSize: 11,
    showTitle: true, title: "Tres formas de medir ROI (3.540 películas)", titleFontSize: 11, titleColor: "334155", showLegend: false,
    catAxisLabelColor: "334155", catAxisLabelFontSize: 10, catAxisLabelFontFace: "+mn-lt", valAxisHidden: true, valGridLine: { style: "none" }, catGridLine: { style: "none" } });
card(s, 6.7, 1.3, 2.8, 3.9);
s.addText([{ text: "Lectura", options: { bold: true, fontSize: 13, color: "0F172A", breakLine: true } },
  ...bullets(["Popularidad ≠ calidad", "Japón y Corea del Sur superan a EE. UU. dentro de cada tipo (comparar películas con películas)", "El promedio de ROI engaña: usar la mediana", "Serie temporal plana (1.000 por año): característica del extracto, no tendencia"], { paraSpaceAfter: 4 })],
  { x: 6.82, y: 1.4, w: 2.6, h: 3.7, fontSize: 11, color: "334155", valign: "top", isTextBox: true, margin: 0 });
s.addNotes("[0:50] IE5 e IE9. Explicar un hallazgo de catálogo y la mediana de ROI. La relación de popularidad con la nota es débil por tipo. El promedio de ROI cambia por los presupuestos atípicos.");

// EDA DE COMPORTAMIENTO
s = pres.addSlide({ masterName: "CONTENIDO" });
title(s, "Consumo y experiencia de reproducción", fmt(cuentas) + " cuentas y " + fmt(sesiones) + " sesiones del extracto EP1");
stat(s, 0.5, 1.30, 2.55, fmt(bajas, 1) + "%", "Cuentas que figuran en baja");
stat(s, 3.25, 1.30, 2.55, fmt(buffer, 1) + "%", "Sesiones con al menos un error de buffer", "C2410C");
stat(s, 6.0, 1.30, 3.50, fmt(csat, 2) + " / 5", "CSAT medio de soporte", "0D9488");
const accion = suma(datos.consumo.filter((fila) => fila.genero === "Acción"), "sesiones");
const movil = suma(datos.dispositivos.filter((fila) => fila.dispositivo === "Móvil (App)"), "sesiones");
s.addTable([[hdr("Evidencia"), hdr("Decisión de negocio")],
  [cell("Acción lidera el consumo con " + fmt(accion) + " reproducciones"), cell("Evaluar un piloto de programación en este género")],
  [cell("Móvil concentra " + fmt(movil) + " reproducciones"), cell("Priorizar el diagnóstico de la calidad de reproducción en la app")],
  [cell("Las sesiones y bajas carecen de fechas de evento"), cell("Incorporar fechas para medir retención por cohorte")]],
  Object.assign({ x: 0.5, y: 2.85, w: 9, colW: [4.4, 4.6], rowH: 0.48 }, TB));
s.addNotes("[0:45] IE4, IE6 e IE12. Resumir la infografía para el Directorio. La baja es una proporción observada. La exposición de Móvil justifica revisar primero sus errores. Pedir fechas antes de comparar retención.");

// 5 JUSTIFICACIÓN GRÁFICOS
s = pres.addSlide({ masterName: "CONTENIDO" });
title(s, "4. Justificación de las representaciones gráficas", "Cada gráfico responde una pregunta; cada atributo visual tiene una razón");
s.addTable([[hdr("Pregunta (patrón)"), hdr("Gráfico"), hdr("Atributo visual y por qué")],
  [cell("¿Qué predomina? (comparación)"), cell("Barras horizontales ordenadas"), cell("Longitud: el canal más preciso; nombres largos legibles. Torta descartada (83 idiomas)")],
  [cell("¿Cómo se distribuye? (distribución)"), cell("Histograma + boxplot por tipo"), cell("Muestra forma y extremos; escala log por la fuerte asimetría")],
  [cell("¿Se relacionan? (relación)"), cell("Dispersión con Spearman por tipo"), cell("Tamaño = votos (cuánta evidencia respalda el punto); Pearson descartado por asimetría")],
  [cell("¿Se recupera la inversión?"), cell("Dispersión log-log con línea ROI = 1"), cell("La línea separa ganancia de pérdida; ejes lineales aplastarían los puntos")],
  [cell("¿Dónde se concentra?"), cell("Mapa coroplético + barras Top 10"), cell("El mapa muestra el patrón, la barra la posición exacta")],
  [cell("¿Qué es inusual? (anomalías)"), cell("Strip plot con regla IQR"), cell("Destaca atípicos sin esconderlos")]],
  Object.assign({ x: 0.5, y: 1.3, w: 9, colW: [2.6, 2.6, 3.8], rowH: 0.5 }, TB));
s.addText([{ text: "Reglas transversales: ", options: { bold: true } }, { text: "azul = película y naranja = serie (siempre); paleta apta para daltonismo; eje desde cero; alcance visible bajo cada título." }],
  { x: 0.5, y: 4.75, w: 9, h: 0.5, fontSize: 11.5, color: "334155", isTextBox: true, margin: 0 });
s.addNotes("[0:45] IE2, IE3, IE9 e IE10. Justificar los ejes desde cero. En las barras de dispositivo, la longitud representa la proporción de sesiones con buffer y la tabla indica el denominador.");

// 6 DASHBOARD
s = pres.addSlide({ masterName: "CONTENIDO" });
title(s, "5. Dashboard interactivo", "KPIs, filtros, navegación e interacción (Streamlit + Plotly)");
s.addImage({ path: "images/dashboard/01_ejecutivo.png", x: 0.5, y: 1.3, w: 4.4, h: 2.93, sizing: { type: "contain", w: 4.4, h: 2.93 } });
s.addImage({ path: "images/dashboard/02_analitico.png", x: 5.1, y: 1.3, w: 4.4, h: 2.93, sizing: { type: "contain", w: 4.4, h: 2.93 } });
s.addText("Ejecutivo (Directorio)", { x: 0.5, y: 4.25, w: 4.4, h: 0.25, fontSize: 10, italic: true, color: "6B7280", align: "center", isTextBox: true, margin: 0 });
s.addText("Analítico (Contenidos y Adquisición)", { x: 5.1, y: 4.25, w: 4.4, h: 0.25, fontSize: 10, italic: true, color: "6B7280", align: "center", isTextBox: true, margin: 0 });
s.addText([{ text: "KPIs: ", options: { bold: true } }, { text: "títulos, países, géneros, nota, popularidad, presupuesto, ingresos, ROI.   " },
  { text: "Filtros: ", options: { bold: true } }, { text: "tipo, años, género (ejecutivo); + país, idioma, nota (analítico).   " },
  { text: "Navegación: ", options: { bold: true } }, { text: "portada y 4 vistas.   " },
  { text: "Interacción: ", options: { bold: true } }, { text: "tooltips, umbrales ajustables y exportación CSV." }],
  { x: 0.5, y: 4.55, w: 9, h: 0.7, fontSize: 11, color: "1E293B", isTextBox: true, margin: 0 });
s.addNotes("[1:10] IE7. Abrir Comportamiento, filtrar un país y mostrar cómo cambia el número de cuentas. Abrir Dispositivos y explicar el denominador de la barra. Comando: streamlit run dashboard/app.py.");

// 7 STORYTELLING
s = pres.addSlide({ masterName: "CONTENIDO" });
title(s, "6. Narrativa visual (Data Storytelling)", "Arco en cinco escenas, adaptado a cada audiencia");
const esc = [["1", "Contexto", "Cada área mide distinto", "KPIs"], ["2", "Hallazgo", "Catálogo equilibrado; Drama y EE. UU. dominan", "Barras y mapa"],
             ["3", "Tensión", "Lo más popular no es lo mejor evaluado", "Dispersión"], ["4", "Evidencia", "Series 7,29; Asia sobresale; ROI mediano 1,7x", "Barras y finanzas"],
             ["5", "Acción", "Validar 332 casos de bajo presupuesto", "Tabla y conclusiones"]];
esc.forEach((e, i) => {
  const x = 0.5 + i * 1.82;
  card(s, x, 1.4, 1.7, 2.45);
  s.addShape(pres.shapes.OVAL, { x: x + 0.6, y: 1.5, w: 0.5, h: 0.5, fill: { color: i === 2 ? "F97316" : "2563EB" }, line: { color: "FFFFFF", width: 0 } });
  s.addText(e[0], { x: x + 0.6, y: 1.5, w: 0.5, h: 0.5, fontSize: 15, bold: true, color: "FFFFFF", align: "center", valign: "middle", isTextBox: true, margin: 0 });
  s.addText(e[1], { x: x + 0.05, y: 2.05, w: 1.6, h: 0.3, fontSize: 12.5, bold: true, color: "0F172A", align: "center", isTextBox: true, margin: 0 });
  s.addText(e[2], { x: x + 0.1, y: 2.4, w: 1.5, h: 0.95, fontSize: 10.5, color: "334155", align: "center", valign: "top", isTextBox: true, margin: 0 });
  s.addText(e[3], { x: x + 0.05, y: 3.45, w: 1.6, h: 0.3, fontSize: 10, italic: true, color: "2563EB", align: "center", isTextBox: true, margin: 0 });
});
s.addText([{ text: "Adaptación al público: ", options: { bold: true } }, { text: "el Directorio lee primero la «Lectura rápida» (conclusión) y baja al detalle solo si quiere; Contenidos explora con filtros; Data & Analytics audita la calidad. Oral, escrita y visual: frase de cierre por escena, título con alcance en cada gráfico y color con significado constante." }],
  { x: 0.5, y: 4.05, w: 9, h: 1.1, fontSize: 12, color: "1E293B", isTextBox: true, margin: 0 });
s.addNotes("[0:40] IE4. Conectar contexto, hallazgo y decisión. Recorrer la historia desde la Lectura rápida hasta el detalle analítico.");

// 8 FORTALEZAS
s = pres.addSlide({ masterName: "CONTENIDO" });
title(s, "7. Evaluación crítica · Fortalezas con evidencia", "Cada fortaleza se puede verificar en el proyecto");
s.addTable([[hdr("Fortaleza"), hdr("Evidencia verificable"), hdr("Por qué importa")],
  [cell("Audiencia y decisión explícitas"), cell("Cuatro vistas con audiencia en la portada"), cell("Cada área ve lo que necesita")],
  [cell("Reglas de negocio visibles"), cell("Nota ≥ 10 votos, 0 = «sin dato», ROI definido en pantalla"), cell("El mismo indicador significa lo mismo")],
  [cell("Limpieza trazable"), cell("20 decisiones en cleaning_summary.csv"), cell("Los números se auditan")],
  [cell("Interacción útil"), cell("3 filtros (ejecutivo), 6 (analítico), umbrales ajustables, CSV"), cell("Explora sin pedir otro reporte")],
  [cell("Autocrítica verificable"), cell("6 mejoras antes→después y página de calidad"), cell("Muestra cuánta confianza merece cada cifra")],
  [cell("Reproducible"), cell("Corre desde copia limpia; datos incluidos"), cell("Otro equipo puede verificarlo")]],
  Object.assign({ x: 0.5, y: 1.3, w: 9, colW: [2.6, 3.7, 2.7], rowH: 0.5 }, TB));
s.addNotes("[0:40] IE11. Mostrar una fortaleza verificable. El lector puede ver las reglas de negocio y los filtros del indicador en pantalla.");

// 9 LIMITACIONES, SESGOS, RIESGOS
s = pres.addSlide({ masterName: "CONTENIDO" });
title(s, "8. Limitaciones, sesgos y riesgos, con mitigación", "Lo que el dato no permite y cómo reducimos el riesgo");
s.addTable([[hdr("Tipo"), hdr("Evidencia"), hdr("Mitigación")],
  [cell("Retención", { bold: true }), cell("EP1 registra estado de cuenta y sesiones sin fecha"), cell("Mostrar proporción en baja y pedir fechas para cohortes")],
  [cell("Sesgo de cobertura", { bold: true }), cell("Solo 22% de películas con finanzas; son las más conocidas (mediana 1.007 votos vs. 101)"), cell("Rotular «solo con datos financieros»; usar ROI mediano")],
  [cell("Sesgo de selección", { bold: true }), cell("Nota solo con ≥ 10 votos: títulos más populares (11,1 vs. 9,4)"), cell("Umbral visible y ajustable; mostrar % con nota válida")],
  [cell("Sesgo de composición", { bold: true }), cell("Japón y Corea: 60-65% series, que puntúan más (7,29 vs. 6,35)"), cell("Comparar dentro de cada tipo; mostrar cobertura de nota")],
  [cell("Sesgo de origen", { bold: true }), cell("Inglés 43,7% y EE. UU. 34,2% de los títulos"), cell("Mínimo de títulos por país; comparar nota, no volumen")],
  [cell("Muestreo temporal", { bold: true }), cell("1.000 películas + 1.000 series por año"), cell("Advertencia y eje desde cero; sin tendencias")],
  [cell("Riesgo: atípicos", { bold: true }), cell("ROI sin filtrar de 781x por presupuestos ≈ USD 1"), cell("Filtro ≥ USD 10.000; pestaña de anomalías; validar en la fuente")],
  [cell("Riesgo: causalidad", { bold: true }), cell("Spearman 0,17 a 0,23"), cell("Advertencias; la decisión final es humana")]],
  Object.assign({ x: 0.5, y: 1.3, w: 9, colW: [1.7, 4, 3.3], rowH: 0.47 }, TB));
s.addNotes("[0:50] IE11. Explicar la diferencia entre el estado de cuenta y la retención mensual. Comparar también la cobertura financiera y el sesgo por cantidad de votos.");

// 10 MEJORAS
s = pres.addSlide({ masterName: "CONTENIDO" });
title(s, "9. Mejoras: implementadas y priorizadas", "Lo que ya cambió y lo que haríamos primero (impacto sobre esfuerzo)");
card(s, 0.5, 1.3, 4.3, 3.85);
s.addText([{ text: "Implementadas (se verifican en la ejecución)", options: { bold: true, fontSize: 12, color: "0D9488", breakLine: true } },
  ...bullets(["Vista de Comportamiento con cuatro fuentes", "Infografía ejecutiva para difusión", "Página «Calidad y EDA»", "«Lectura rápida» y CSV filtrado", "Corte financiero alineado con el tablero", "Exportación reproducible en Windows"], { paraSpaceAfter: 4 })],
  { x: 0.62, y: 1.38, w: 4.1, h: 3.7, fontSize: 11, color: "1E293B", valign: "top", isTextBox: true, margin: 0 });
s.addTable([[hdr("Prio."), hdr("Siguiente mejora"), hdr("Impacto / esfuerzo")],
  [cell("1", { bold: true }), cell("Registrar fechas de reproducción y de baja"), cell("Alto / medio")],
  [cell("2", { bold: true }), cell("Pruebas automatizadas de limpieza y KPI"), cell("Alto / bajo")],
  [cell("3", { bold: true }), cell("Prueba de usabilidad con 3-5 usuarios"), cell("Alto / bajo")],
  [cell("4", { bold: true }), cell("Desplegar el dashboard en la web"), cell("Medio / bajo")],
  [cell("5", { bold: true }), cell("Revisión de accesibilidad"), cell("Medio / bajo")],
  [cell("6", { bold: true }), cell("Construir el .pbix de Power BI"), cell("Medio / medio")]],
  Object.assign({ x: 5.0, y: 1.3, w: 4.5, colW: [0.55, 2.55, 1.4], rowH: 0.5 }, TB));
s.addNotes("[0:45] IE8 e IE11. Vincular cada mejora con su evidencia. Incorporar fechas para calcular retención por cohorte. La infografía está incluida en los entregables de la EFT.");

// 11 RECOMENDACIONES, IMPACTO, CONCLUSIÓN
s = pres.addSlide({ masterName: "PORTADA" });
s.addText("10. Recomendaciones, impacto y conclusión", { x: 0.6, y: 0.3, w: 8.8, h: 0.55, fontSize: 26, bold: true, color: "FFFFFF", isTextBox: true, margin: 0 });
const rec = [["Decidir con popularidad Y calificación", "Spearman 0,17-0,23: una no predice la otra.", "Cambia: ya no se compra solo por popularidad"],
             ["Priorizar Asia; pilotos en México y Colombia", "Películas: Japón 6,90 y Corea 6,82 vs. EE. UU. 6,26; Colombia: solo 90 series.", "Cambia: se busca por rendimiento, no por volumen"],
             ["Usar el ROI mediano (1,7x) como referencia", "37% no recupera inversión; el promedio engaña.", "Cambia: una sola referencia de riesgo"],
             ["Validar 332 casos con ROI ≥ 3", "Percentil 25 (USD 5.903.050) y piso de USD 10.000.", "Verificar el dato de origen antes de invertir"]];
rec.forEach((r, i) => {
  const x = 0.6 + (i % 2) * 4.5, y = 1.05 + Math.floor(i / 2) * 1.5;
  s.addShape(pres.shapes.RECTANGLE, { x, y, w: 4.3, h: 1.35, fill: { color: "1E293B" }, line: { color: "334155", width: 0.75 } });
  s.addText(r[0], { x: x + 0.12, y: y + 0.06, w: 4.06, h: 0.4, fontSize: 12.5, bold: true, color: "FDBA74", isTextBox: true, margin: 0 });
  s.addText(r[1], { x: x + 0.12, y: y + 0.46, w: 4.06, h: 0.45, fontSize: 10.5, color: "E2E8F0", isTextBox: true, margin: 0 });
  s.addText(r[2], { x: x + 0.12, y: y + 0.92, w: 4.06, h: 0.38, fontSize: 10.5, italic: true, color: "93C5FD", isTextBox: true, margin: 0 });
});
s.addText("Producto puede revisar la calidad de reproducción en Móvil y medir el buffer tras cada cambio. Contenidos puede usar la mediana de ROI como referencia y verificar los casos atípicos antes de decidir.",
  { x: 0.6, y: 4.1, w: 8.8, h: 1.2, fontSize: 12.5, color: "FFFFFF", isTextBox: true, margin: 0 });
s.addNotes("[0:55] IE12. Cerrar con una acción de Producto y una de Contenidos. Señalar cómo se mediría cada acción. La defensa dura 10 minutos y siguen hasta 5 de preguntas.");

(async () => {
  await pres.writeFile({ fileName: "docs/StreamView_Presentacion_EA3.pptx" });
  console.log("ok");
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
