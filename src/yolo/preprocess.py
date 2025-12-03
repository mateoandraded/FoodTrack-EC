# -*- coding: utf-8 -*-
import cv2, os, numpy as np
from pathlib import Path
from src.common.paths import TEMP_DIR

def preprocess_image(input_path: str, output_path: str | None = None, size=(640, 640)) -> str:
    """
    Preprocesa una imagen para YOLO:
      1) blur suave (quita ruido)
      2) equalize hist (canal Y)
      3) sharpen leve
      4) resize a 640x640
      5) RGB y guardar temporal
    """
    input_path = str(input_path)
    if output_path is None:
        output_path = str(TEMP_DIR / "processed.jpg")
    else:
        Path(output_path).parent.mkdir(parents=True, exist_ok=True)

    img = cv2.imread(input_path)
    if img is None:
        raise FileNotFoundError(f"No se pudo leer la imagen: {input_path}")

    # 1) de-noise leve
    img = cv2.GaussianBlur(img, (3, 3), 0)

    # 2) equalize hist en Y
    ycrcb = cv2.cvtColor(img, cv2.COLOR_BGR2YCrCb)
    y, cr, cb = cv2.split(ycrcb)
    y_eq = cv2.equalizeHist(y)
    img_eq = cv2.merge((y_eq, cr, cb))
    img = cv2.cvtColor(img_eq, cv2.COLOR_YCrCb2BGR)

    # 3) sharpen
    kernel = np.array([[0, -1, 0],
                       [-1, 5, -1],
                       [0, -1, 0]])
    img = cv2.filter2D(img, -1, kernel)

    # 4) resize
    img = cv2.resize(img, size)

    # 5) a RGB y guardar
    img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    img_rgb = np.clip(img_rgb, 0, 255).astype(np.uint8)

    cv2.imwrite(output_path, cv2.cvtColor(img_rgb, cv2.COLOR_RGB2BGR))
    return output_path
