from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]        # .../FOODTRACK
DATA_DIR = ROOT / "data"
NUTRITION_DIR = DATA_DIR / "nutrition"
CHROMA_DIR = DATA_DIR / "chroma_db"

PROCESSED_CSV = {
    "foods": NUTRITION_DIR / "processed" / "new_ecuadorian_foods_clean.csv",
    "fatsecret": NUTRITION_DIR / "processed" / "fatsecret_macros.csv",
}
RAW_DIR = NUTRITION_DIR / "raw"
