from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

DATA_DIR   = ROOT / "Data"
TEMP_DIR  = DATA_DIR / "temp"
OUTPUTS    = DATA_DIR / "outputs"
VGG_OUT    = OUTPUTS / "vgg"
YOLO_OUT   = OUTPUTS / "yolo"

MODELS     = ROOT / "models"
VGG_MODEL  = MODELS / "vgg"  / "vgg16_food_ec_best_tf.h5"
YOLO_MODEL = MODELS / "yolo" / "best.pt"

TEMP_DIR.mkdir(parents=True, exist_ok=True)

for d in (OUTPUTS, VGG_OUT, YOLO_OUT):
    d.mkdir(parents=True, exist_ok=True)
