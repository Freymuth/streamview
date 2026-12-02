# Entrega final de StreamView Analytics

Christopher Freymuth y Fernando Carter · ADY1104 · Duoc UC · 2026

Docente: Viviana Soledad Poblete López

## Datos y reproducibilidad

| Fuente | Unidad y variables | Cómo se usa |
|---|---|---|
| Dos CSV Netflix incluidos en `data/raw/` | Título, tipo, género, país, idioma, calificación, popularidad y, para algunas películas, presupuesto e ingresos | Catálogo unificado con `uid`. Los indicadores financieros usan 3.540 películas |
| `usuarios.csv` de EP1 | 1.000 cuentas. País, plan y estado de cuenta | Dimensión por `user_id` y denominador de cuentas |
| `contenidos.csv` de EP1 | 100 títulos y su género | Dimensión por `content_id` del extracto EP1 |
| `reproducciones.csv` de EP1 | 5.000 sesiones. Minutos, % completado, dispositivo y errores de buffer | Se une a ambas dimensiones para los indicadores de consumo y experiencia |
| `calificaciones.csv` de EP1 | 2.000 reseñas. Nota y satisfacción de soporte (CSAT), ambas de 1 a 5 | Se une a ambas dimensiones y se agrega por separado para mantener el número de reseñas |

El origen de las cuatro tablas EP1 es `proyecto_streamview (2).zip`, carpeta `proyecto_streamview/data/`. Los identificadores de catálogo Netflix y EP1 pertenecen a fuentes distintas. El script valida claves únicas en las dimensiones y correspondencia para cada sesión y reseña. El dashboard y los documentos usan `data/processed/comportamiento.json`, incluido en el repo. El JSON contiene conteos y sumas por segmento, sin identificadores ni observaciones individuales.

Con los cuatro CSV de origen disponibles localmente, se puede regenerar ese JSON desde la raíz del repositorio:

```bash
python -m src.data.comportamiento "ruta/a/los/csv/EP1"
```

La ejecución y exportación de todos los entregables se documenta en el [README](../README.md#entregables-de-la-eft).

## Cómo leer las métricas de comportamiento

| Indicador | Definición y lectura |
|---|---|
| Cuentas en baja | 138 con estado `Churn` de 1.000 cuentas (13,8%). Es el estado registrado al momento del extracto |
| Reproducciones y consumo | 5.000 sesiones, con 995 cuentas que registran al menos una. Acción lidera con 1.148 sesiones. El completado medio es 52,6% por sesión |
| Sesiones con buffer | 2.023 de 5.000 sesiones (40,5%) registraron uno o más errores. Móvil concentra 2.160 sesiones y 893 afectadas |
| CSAT de soporte | Suma de respuestas de soporte dividida por 2.000 reseñas, 3,03 sobre 5. El indicador describe a quienes respondieron |

Las fechas de alta de cuenta están disponibles en el origen. Las fechas de reproducción, baja y cambio de plan son necesarias para medir retención por cohorte o cambios en engagement a lo largo del tiempo. Las comparaciones observadas orientan qué investigar con cada audiencia.

## Evidencia para la pauta

| Indicador | Evidencia en la entrega |
|---|---|
| IE1 | Informe §3. Cada vista declara audiencia y decisión |
| IE2 e IE3 | Informe §6. Barras con eje en cero, colores con significado y justificación por pregunta |
| IE4 | Presentación, lectura rápida y narrativa de la infografía |
| IE5 | Gráficos estáticos del EDA, gráficos interactivos en Plotly y treemap D3 |
| IE6 | Vista Comportamiento, integración de EP1 y [su infografía](Infografia_Comportamiento_StreamView_EFT.pdf) |
| IE7 | Filtros por país y plan, pestañas, tooltips y navegación entre vistas; descarga CSV en Ejecutivo |
| IE8 | Informe, resumen, presentación y PDF de difusión accesibles desde el README |
| IE9 e IE10 | Tasas con denominadores en Comportamiento, escalas logarítmicas en finanzas, tablas para valores exactos |
| IE11 e IE12 | [Evaluación crítica](evaluacion_critica.md), [mejoras](mejoras_ea3.md) y [recomendaciones](conclusiones_recomendaciones.md) con evidencia |

## Defensa

En la demo, abrir **Comportamiento**, seleccionar un país y comprobar cómo cambia el total de cuentas. Mostrar la pestaña **Dispositivos y soporte** y explicar cómo se calcula el porcentaje con buffer. Para finanzas, abrir **Analítico → Financiero** y mostrar las 332 películas con el percentil 25 y el ROI mínimo de 3.

Preparación individual: explicar las claves de las uniones, la diferencia entre una cuenta y una sesión, la ausencia de fechas de baja y el denominador de cada gráfico. La pauta reserva 10 minutos de exposición y hasta 5 de preguntas cruzadas.
