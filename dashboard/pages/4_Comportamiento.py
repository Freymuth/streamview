"""Audiencia, consumo y experiencia de reproducción para la EFT."""

import sys

import pandas as pd
import plotly.express as px
import streamlit as st

sys.path.append(".")
from dashboard import utils as u  # noqa: E402
from src.data.comportamiento import cargar  # noqa: E402


@st.cache_data
def tablas():
    datos = cargar()
    return tuple(pd.DataFrame(datos[tabla]) for tabla in (
        "cuentas", "consumo", "dispositivos", "valoraciones",
    ))


def porcentaje(valor, total):
    return f"{u.d(100 * valor / total)}%" if total else "Sin datos"


st.set_page_config(page_title="Comportamiento · StreamView", layout="wide")
st.title("Comportamiento de usuarios")
st.caption("Producto, Marketing y Soporte · Datos académicos de StreamView (EP1)")
cuentas, uso, equipos, opiniones = tablas()

paises = st.sidebar.multiselect("País de la cuenta", sorted(cuentas["pais"].unique()),
                              placeholder="Todos")
planes = st.sidebar.multiselect("Plan de suscripción",
                              sorted(cuentas["tipo_suscripcion"].unique()), placeholder="Todos")


def filtrar(tabla):
    return tabla.loc[
        tabla["pais"].isin(paises or cuentas["pais"].unique())
        & tabla["tipo_suscripcion"].isin(planes or cuentas["tipo_suscripcion"].unique())
    ]


segmento, reproducciones, por_equipo, resenas = (
    filtrar(tabla) for tabla in (cuentas, uso, equipos, opiniones)
)
total_cuentas = int(segmento["cuentas"].sum())
if not total_cuentas:
    st.info("La combinación seleccionada no contiene cuentas.")
    st.stop()

sesiones = int(reproducciones["sesiones"].sum())
votos = int(resenas["resenas"].sum())
col1, col2, col3, col4 = st.columns(4)
col1.metric("Cuentas", u.n(total_cuentas), help="Una fila por cuenta en la fuente de usuarios.")
col2.metric("Cuentas en baja", porcentaje(segmento["bajas"].sum(), total_cuentas),
            help="Cuentas con estado Churn sobre las cuentas del segmento. Foto del extracto.")
col3.metric("Reproducciones", u.n(sesiones),
            help=f"{u.n(segmento['espectadores'].sum())} cuentas registran al menos una reproducción.")
col4.metric("CSAT de soporte", f"{u.d(resenas['suma_csat'].sum() / votos, 2)} / 5" if votos else "Sin datos",
            help=f"Promedio de {u.n(votos)} respuestas registradas.")

st.caption(f"País: {', '.join(paises) or 'Todos'} · Plan: {', '.join(planes) or 'Todos'}")
st.info("Las sesiones y bajas carecen de fechas de evento. Los indicadores describen el extracto; "
        "para medir retención por mes o cohorte se necesitan eventos fechados.")

tab1, tab2, tab3 = st.tabs(["Cuentas y suscripción", "Consumo por género", "Dispositivos y soporte"])
with tab1:
    por_plan = segmento.groupby("tipo_suscripcion", as_index=False)[["cuentas", "bajas"]].sum()
    por_plan["Bajas (%)"] = 100 * por_plan["bajas"] / por_plan["cuentas"]
    fig = px.bar(por_plan, x="tipo_suscripcion", y="Bajas (%)", text_auto=".1f",
                 labels={"tipo_suscripcion": "Plan"}, hover_data=["cuentas", "bajas"])
    fig.update_yaxes(rangemode="tozero")
    st.plotly_chart(u.estilo(fig, "Cuentas en baja por plan"), width="stretch")
    st.dataframe(por_plan.rename(columns={"tipo_suscripcion": "Plan", "cuentas": "Cuentas",
                                          "bajas": "Bajas"}), hide_index=True)

with tab2:
    genero = reproducciones.groupby("genero", as_index=False)[
        ["sesiones", "minutos", "suma_completado"]
    ].sum().sort_values("sesiones")
    genero["Completado medio (%)"] = genero.pop("suma_completado").div(genero["sesiones"])
    valoracion = resenas.groupby("genero", as_index=False)[["resenas", "suma_nota"]].sum()
    valoracion["Nota media (1–5)"] = valoracion.pop("suma_nota").div(valoracion["resenas"])
    consumo = genero.merge(valoracion, on="genero", how="outer")
    fig = px.bar(genero, x="sesiones", y="genero", orientation="h", text_auto=True,
                 labels={"genero": "Género", "sesiones": "Reproducciones"})
    st.plotly_chart(u.estilo(fig, "Reproducciones por género"), width="stretch")
    st.dataframe(consumo.rename(columns={"genero": "Género", "sesiones": "Reproducciones",
                                         "minutos": "Minutos", "resenas": "Reseñas"}),
                 hide_index=True)

with tab3:
    dispositivos = por_equipo.groupby("dispositivo", as_index=False)[
        ["sesiones", "con_buffer", "suma_completado"]
    ].sum()
    dispositivos["Con buffer (%)"] = 100 * dispositivos["con_buffer"] / dispositivos["sesiones"]
    dispositivos["Completado medio (%)"] = dispositivos.pop("suma_completado").div(dispositivos["sesiones"])
    fig = px.bar(dispositivos.sort_values("Con buffer (%)"), x="Con buffer (%)", y="dispositivo",
                 orientation="h", text_auto=".1f", labels={"dispositivo": "Dispositivo"},
                 hover_data=["sesiones", "con_buffer"])
    fig.update_xaxes(range=[0, 100])
    st.plotly_chart(u.estilo(fig, "Sesiones con al menos un error de buffer"), width="stretch")
    st.dataframe(dispositivos.rename(columns={"dispositivo": "Dispositivo", "sesiones": "Sesiones",
                                              "con_buffer": "Sesiones con buffer"}), hide_index=True)
    st.caption("La fuente de reseñas registra el CSAT por cuenta y contenido. "
               "La comparación de dispositivos usa los eventos de reproducción.")
