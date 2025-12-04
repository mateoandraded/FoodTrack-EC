from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]        # .../FOODTRACK
DATA_DIR = ROOT / "Data"
NUTRITION_DIR = DATA_DIR / "data"
CHROMA_DIR = DATA_DIR / "scripts" / "chroma_db"

PROCESSED_CSV = {
    "foods": NUTRITION_DIR / "processed" / "new_ecuadorian_foods_clean.csv",
    "fatsecret": NUTRITION_DIR / "raw" / "fatsecret_macros.csv",
}
RAW_DIR = NUTRITION_DIR / "raw"
