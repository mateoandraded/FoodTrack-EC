# -*- coding: utf-8 -*-
import numpy as np
import cv2
from tensorflow.keras.applications.vgg16 import VGG16
from tensorflow.keras.layers import Dense, Flatten
from tensorflow.keras.models import Model

CLASS_NAMES = [
    "arroz_con_menestra_y_carne","arroz_con_menestra_y_carne_frita","bolon_de_verde",
    "caldo_de_bola","caldo_de_salchicha","ceviche_manabita","churrasco_ecuatoriano",
    "encebollado_ecuatoriano","fideos_verdes_con_carne","fritada_ecuatoriana","guatita_ecuatoriana",
    "hornado_ecuatoriano","humitas","llapingacho","locro_de_papa","menestra_con_pollo",
    "patacones","seco_de_chivo","seco_de_pollo","tigrillo_manabita","yaguarlocro",
]

DEFAULT_SIZE = (224, 224)

def _preprocess(img_path: str, size=DEFAULT_SIZE):
    img = cv2.imdecode(np.fromfile(img_path, dtype=np.uint8), cv2.IMREAD_COLOR)
    if img is None:
        raise FileNotFoundError(f"No pude abrir {img_path}")
    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    img = cv2.resize(img, size)
    img = img.astype(np.float32) / 255.0
    return np.expand_dims(img, axis=0)

def _softmax(x: np.ndarray) -> np.ndarray:
    x = x - np.max(x)
    ex = np.exp(x)
    return ex / (np.sum(ex) + 1e-9)

class VGGClassifier:
    def __init__(self, weights_path: str, num_classes: int = len(CLASS_NAMES)):
        # recrea arquitectura y carga PESOS del .h5
        base = VGG16(weights=None, include_top=False, input_shape=(224, 224, 3))
        x = Flatten()(base.output)
        x = Dense(256, activation="relu")(x)
        out = Dense(num_classes, activation="softmax")(x)
        self.model = Model(inputs=base.input, outputs=out)
        self.input_size = (224, 224)
        self.model.load_weights(weights_path)

    def topk(self, image_path: str, k: int = 3):
        x = _preprocess(image_path, size=self.input_size)
        probs = self.model.predict(x, verbose=0)[0]
        if not (0.95 <= probs.sum() <= 1.05):
            probs = _softmax(probs)
        idxs = np.argsort(probs)[::-1][:k]
        return [(CLASS_NAMES[i], float(probs[i])) for i in idxs]
