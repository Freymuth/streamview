"""Integra los datos de la EP1 y exporta solo agregados para la EFT."""

import argparse
import json
from pathlib import Path

import pandas as pd

ARCHIVO = Path(__file__).resolve().parents[2] / "data/processed/comportamiento.json"
SEGMENTO = ["pais", "tipo_suscripcion"]


def leer_tabla(origen, nombre, clave, columnas):
    tabla = pd.read_csv(origen / f"{nombre}.csv", usecols=[clave, *columnas])
    if tabla.isna().any().any() or not tabla[clave].is_unique:
        raise ValueError(f"{nombre}: revisa los datos faltantes y la unicidad de {clave}")
    return tabla


def integrar(eventos, usuarios, contenidos):
    integrados = eventos.merge(usuarios[["user_id", *SEGMENTO]], on="user_id",
                               how="left", validate="many_to_one")
    integrados = integrados.merge(contenidos, on="content_id", how="left",
                                 validate="many_to_one")
    if integrados[["pais", "tipo_suscripcion", "genero"]].isna().any().any():
        raise ValueError("Hay registros con user_id o content_id sin correspondencia")
    return integrados


def preparar(origen):
    usuarios = leer_tabla(origen, "usuarios", "user_id", [*SEGMENTO, "estado_cuenta"])
    contenidos = leer_tabla(origen, "contenidos", "content_id", ["genero"])
    sesiones = leer_tabla(origen, "reproducciones", "session_id", [
        "user_id", "content_id", "duracion_min", "pct_completado",
        "dispositivo", "errores_buffer",
    ])
    reseñas = leer_tabla(origen, "calificaciones", "review_id", [
        "user_id", "content_id", "score", "csat_soporte",
    ])
    sesiones = integrar(sesiones, usuarios, contenidos)
    reseñas = integrar(reseñas, usuarios, contenidos)

    if not usuarios["estado_cuenta"].isin(["Activo", "Churn"]).all():
        raise ValueError("estado_cuenta debe ser Activo o Churn")
    if not sesiones["pct_completado"].between(0, 100).all() or (
        sesiones[["duracion_min", "errores_buffer"]] < 0
    ).any().any():
        raise ValueError("Hay reproducciones con métricas fuera de rango")
    if not reseñas[["score", "csat_soporte"]].isin(range(1, 6)).all().all():
        raise ValueError("Las calificaciones y el CSAT deben estar entre 1 y 5")

    usuarios["baja"] = usuarios["estado_cuenta"].eq("Churn")
    usuarios["vio_contenido"] = usuarios["user_id"].isin(sesiones["user_id"])
    sesiones["con_buffer"] = sesiones["errores_buffer"].gt(0)

    cuentas = usuarios.groupby(SEGMENTO).agg(
        cuentas=("user_id", "size"), bajas=("baja", "sum"),
        espectadores=("vio_contenido", "sum"),
    ).reset_index()
    consumo = sesiones.groupby(SEGMENTO + ["genero"]).agg(
        sesiones=("session_id", "size"), minutos=("duracion_min", "sum"),
        suma_completado=("pct_completado", "sum"),
    ).reset_index()
    dispositivos = sesiones.groupby(SEGMENTO + ["dispositivo"]).agg(
        sesiones=("session_id", "size"), con_buffer=("con_buffer", "sum"),
        suma_completado=("pct_completado", "sum"),
    ).reset_index()
    valoraciones = reseñas.groupby(SEGMENTO + ["genero"]).agg(
        resenas=("review_id", "size"), suma_nota=("score", "sum"),
        suma_csat=("csat_soporte", "sum"),
    ).reset_index()
    return {
        "cuentas": cuentas.to_dict("records"),
        "consumo": consumo.to_dict("records"),
        "dispositivos": dispositivos.to_dict("records"),
        "valoraciones": valoraciones.to_dict("records"),
        "titulos": len(contenidos),
    }


def cargar():
    return json.loads(ARCHIVO.read_text(encoding="utf-8"))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("origen", type=Path, help="Carpeta con los cuatro CSV de la EP1")
    args = parser.parse_args()
    agregados = preparar(args.origen)
    ARCHIVO.parent.mkdir(parents=True, exist_ok=True)
    ARCHIVO.write_text(json.dumps(agregados, ensure_ascii=False, indent=2) + "\n",
                       encoding="utf-8")


if __name__ == "__main__":
    main()
