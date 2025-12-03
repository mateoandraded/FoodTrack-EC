# src/common/env.py
from pathlib import Path
from dotenv import load_dotenv

# Raíz del repo (ajústalo si tu estructura cambia)
ROOT = Path(__file__).resolve().parents[2]

# Carga el .env de la raíz
load_dotenv(ROOT / ".env", override=False)