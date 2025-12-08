# src/rag/adapter.py
from __future__ import annotations

from typing import Dict, Any, Optional
from pathlib import Path
import sys
import importlib
import unicodedata
import difflib

import pandas as pd  # requerido para el fallback CSV

from src.rag.config import CHROMA_DIR, NUTRITION_DIR, PROCESSED_CSV

# Asegura que Python vea .../src/
SRC_DIR = Path(__file__).resolve().parents[1]
if str(SRC_DIR) not in sys.path:
    sys.path.append(str(SRC_DIR))

PARTNER_NS = "rag_partner.scripts"   # tu estructura actual

def _import_partner(mod_name: str):
    return importlib.import_module(f"{PARTNER_NS}.{mod_name}")

# ---------------------------
# BACKEND LIGHT (sin Chroma)
# ---------------------------
_LIGHT_CACHE: Optional[pd.DataFrame] = None

def _norm(s: str) -> str:
    s = str(s or "").strip().lower().replace("_", " ").replace("-", " ")
    s = "".join(c for c in unicodedata.normalize("NFKD", s) if not unicodedata.combining(c))
    s = " ".join(s.split())  # colapsa espacios
    return s

ALIAS = {
    "arroz_con_menestra_y_carne": [
        "arroz con menestra y carne", "arroz con menestra", "menestra con carne",
    ],
    "arroz_con_menestra_y_carne_frita": [
        "arroz con menestra y carne frita", "arroz con menestra y bistec frito",
    ],
    "bolon_de_verde": ["bolon de verde", "bolón de verde", "bolon", "bolón"],
    "caldo_de_bola": ["caldo de bola", "caldo de bolas"],
    "caldo_de_salchicha": ["caldo de salchicha"],
    "ceviche_manabita": ["ceviche manabita", "ceviche de pescado manabita"],
    "churrasco_ecuatoriano": ["churrasco ecuatoriano", "churrasco"],
    "encebollado_ecuatoriano": ["encebollado ecuatoriano", "encebollado"],
    "fideos_verdes_con_carne": ["fideos verdes con carne", "fideos al pesto con carne"],
    "fritada_ecuatoriana": ["fritada ecuatoriana", "fritada"],
    "guatita_ecuatoriana": ["guatita ecuatoriana", "guatita"],
    "hornado_ecuatoriano": ["hornado ecuatoriano", "hornado"],
    "humitas": ["humitas", "humita"],
    "llapingacho": ["llapingacho", "yapingacho"],
    "locro_de_papa": ["locro de papa", "locro"],
    "menestra_con_pollo": ["menestra con pollo", "arroz con menestra y pollo"],
    "patacones": ["patacones", "tostones"],
    "seco_de_chivo": ["seco de chivo"],
    "seco_de_pollo": ["seco de pollo"],
    "tigrillo_manabita": ["tigrillo manabita", "tigrillo"],
    "yaguarlocro": ["yaguarlocro"],
}

def _load_light_df() -> pd.DataFrame:
    """
    Carga CSV procesados y crea una columna 'name_norm' para empatar por nombres.
    Detecta columnas con varios posibles nombres (name/nombre, calories/calorias, etc.)
    """
    global _LIGHT_CACHE
    if _LIGHT_CACHE is not None:
        return _LIGHT_CACHE

    def pick(row, *opts):
        for k in opts:
            if k and k in row and row[k] is not None:
                return row[k]
        return None

    rows = []

    # 1) foods principal
    foods_csv = PROCESSED_CSV.get("foods")
    if foods_csv and Path(foods_csv).exists():
        df = pd.read_csv(foods_csv)
        cols = {c.lower(): c for c in df.columns}
        for _, r in df.iterrows():
            name = pick(r, cols.get("name"), cols.get("nombre"), cols.get("plato"), cols.get("dish"))
            if not name:
                continue
            rows.append({
                "name": str(name),
                "calorias": pick(r, cols.get("calories"), cols.get("calorias"), cols.get("kcal"), cols.get("cal")),
                "proteina": pick(r, cols.get("protein_g"), cols.get("proteina"), cols.get("protein")),
                "carbohidratos": pick(r, cols.get("carbs_g"), cols.get("carbohidratos"), cols.get("carbs")),
                "grasas": pick(r, cols.get("fat_g"), cols.get("grasas"), cols.get("fat")),
                "fibra": pick(r, cols.get("fiber_g"), cols.get("fibra"), cols.get("fiber")),
                "_source": "foods_csv"
            })

    # 2) fatsecret merge (si existe)
    fat_csv = PROCESSED_CSV.get("fatsecret")
    if fat_csv and Path(fat_csv).exists():
        df2 = pd.read_csv(fat_csv)
        cols2 = {c.lower(): c for c in df2.columns}
        for _, r in df2.iterrows():
            name = pick(r, cols2.get("food"), cols2.get("name"), cols2.get("nombre"), cols2.get("plato"))
            if not name:
                continue
            rows.append({
                "name": str(name),
                "calorias": pick(r, cols2.get("calories"), cols2.get("calorias"), cols2.get("kcal")),
                "proteina": pick(r, cols2.get("protein_g"), cols2.get("proteina"), cols2.get("protein")),
                "carbohidratos": pick(r, cols2.get("carbs_g"), cols2.get("carbohidratos"), cols2.get("carbs")),
                "grasas": pick(r, cols2.get("fat_g"), cols2.get("grasas"), cols2.get("fat")),
                "fibra": pick(r, cols2.get("fiber_g"), cols2.get("fibra"), cols2.get("fiber")),
                "_source": "fatsecret_csv"
            })

    df_all = pd.DataFrame(rows)
    if not df_all.empty:
        df_all["name_norm"] = df_all["name"].map(_norm)
        df_all = df_all.drop_duplicates(subset=["name_norm"], keep="first")

    _LIGHT_CACHE = df_all
    return _LIGHT_CACHE

def _light_lookup(label: str) -> Optional[Dict[str, Any]]:
    df = _load_light_df()
    if df.empty:
        return None

    q = _norm(label)

    # 1) exacto por normalización
    hit = df[df["name_norm"] == q]
    if not hit.empty:
        r = hit.iloc[0].to_dict()
        return {
            "match_type": "exact_csv",
            "nombre": r["name"],
            "macros": {
                "calorias": float(r["calorias"]) if r.get("calorias") is not None else None,
                "proteina": float(r["proteina"]) if r.get("proteina") is not None else None,
                "carbohidratos": float(r["carbohidratos"]) if r.get("carbohidratos") is not None else None,
                "grasas": float(r["grasas"]) if r.get("grasas") is not None else None,
                "fibra": float(r["fibra"]) if r.get("fibra") is not None else None,
            },
            "context": {"source": r.get("_source", "csv")}
        }

    # 2) alias exactos
    base_key = label
    if base_key in ALIAS:
        for a in ALIAS[base_key]:
            a_norm = _norm(a)
            hit2 = df[df["name_norm"] == a_norm]
            if not hit2.empty:
                r = hit2.iloc[0].to_dict()
                return {
                    "match_type": "alias_csv",
                    "nombre": r["name"],
                    "macros": {
                        "calorias": float(r["calorias"]) if r.get("calorias") is not None else None,
                        "proteina": float(r["proteina"]) if r.get("proteina") is not None else None,
                        "carbohidratos": float(r["carbohidratos"]) if r.get("carbohidratos") is not None else None,
                        "grasas": float(r["grasas"]) if r.get("grasas") is not None else None,
                        "fibra": float(r["fibra"]) if r.get("fibra") is not None else None,
                    },
                    "context": {"source": r.get("_source", "csv")}
                }

    # 3) fuzzy
    names = df["name_norm"].tolist()
    cand = difflib.get_close_matches(q, names, n=1, cutoff=0.78)
    if cand:
        r = df[df["name_norm"] == cand[0]].iloc[0].to_dict()
        return {
            "match_type": "fuzzy_csv",
            "nombre": r["name"],
            "macros": {
                "calorias": float(r["calorias"]) if r.get("calorias") is not None else None,
                "proteina": float(r["proteina"]) if r.get("proteina") is not None else None,
                "carbohidratos": float(r["carbohidratos"]) if r.get("carbohidratos") is not None else None,
                "grasas": float(r["grasas"]) if r.get("grasas") is not None else None,
                "fibra": float(r["fibra"]) if r.get("fibra") is not None else None,
            },
            "context": {"source": r.get("_source", "csv")}
        }

    return None

# --------------------------------
# API pública usada por tu pipeline
# --------------------------------
def ensure_db(verbose: bool = False) -> None:
    """
    Si Chroma está disponible, construye/valida DB. Si no, no hace nada.
    """
    CHROMA_DIR.mkdir(parents=True, exist_ok=True)
    try:
        build = _import_partner("build_rag_db")
        if hasattr(build, "build_db"):
            build.build_db(
                chroma_path=str(CHROMA_DIR),
                nutrition_dir=str(NUTRITION_DIR),
                processed_csv={k: str(v) for k, v in PROCESSED_CSV.items()},
                verbose=verbose,
            )
        elif hasattr(build, "main"):
            build.main()
        else:
            if verbose:
                print("[RAG] DB builder no expuesto; se asume creada.")
    except Exception as e:
        if verbose:
            print(f"[RAG] Chroma no disponible ({e}). Se usará CSV fallback.")

def rag_lookup(label: str) -> Optional[Dict[str, Any]]:
    """
    Devuelve dict normalizado con:
      { 'match_type', 'nombre', 'macros': {...}, 'context': {...} }
    Intenta RAG completo (Chroma). Si falla, usa CSV fallback.
    """
    # 1) Intento RAG partner (Chroma)
    try:
        core = _import_partner("rag_core")
        q = label.replace("_", " ").lower().strip()
        if hasattr(core, "enrich_meal"):
            enriched = core.enrich_meal(q)
            if enriched:
                return enriched
        if hasattr(core, "search_nutrition"):
            found_list = core.search_nutrition(q, top_k=1)
            if found_list and len(found_list) > 0:
                found = found_list[0]
                return {
                    "match_type": "semantic",
                    "nombre": found.get("nombre", q),
                    "macros": found.get("macros", {}),
                    "context": found
                }
    except Exception as e:
        print(f"Error en RAG Chroma: {e}")
        import traceback
        traceback.print_exc()
        pass  # cae al CSV

    # 2) Fallback CSV
    return _light_lookup(label)
