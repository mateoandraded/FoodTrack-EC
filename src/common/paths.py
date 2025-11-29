from pathlib import Path

# Raíz del proyecto = carpeta "FOODTRACK"
ROOT = Path(__file__).resolve().parents[2]

# Carpetas principales
DATA_DIR   = ROOT / "data"
IMAGES_DIR = DATA_DIR / "images"
OUTPUTS    = DATA_DIR / "outputs"
VGG_OUT    = OUTPUTS / "vgg"
YOLO_OUT   = OUTPUTS / "yolo"

MODELS     = ROOT / "models"
VGG_MODEL  = MODELS / "vgg"  / "vgg16_food_ec_best_tf.h5"
YOLO_MODEL = MODELS / "yolo" / "best.pt"

TEMP_DIR  = DATA_DIR / "temp"     # para imágenes preprocesadas
TEMP_DIR.mkdir(parents=True, exist_ok=True)

# Asegura que existan salidas
for d in (OUTPUTS, VGG_OUT, YOLO_OUT):
    d.mkdir(parents=True, exist_ok=True)
