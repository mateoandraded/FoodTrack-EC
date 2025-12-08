# Modelos de IA

Este directorio contiene los modelos entrenados de YOLO y VGG para la detección de platos ecuatorianos.

## Estructura Requerida

```
models/
├── yolo/
│   └── best.pt          # Modelo YOLO entrenado (21 platos ecuatorianos)
└── vgg/
    └── vgg16_food_ec_best_tf.h5  # Modelo VGG16 para clasificación refinada
```

## ⚠️ IMPORTANTE

Los archivos `.pt` y `.h5` **NO se deben subir a Git** porque son muy pesados (cientos de MB).

Ya están configurados en `.gitignore` para ser ignorados.

## Cómo Obtener los Modelos

1. **Entrenar tus propios modelos** siguiendo la documentación de entrenamiento
2. **Descargar modelos pre-entrenados** desde el servidor del equipo
3. **Usar modelos de prueba** (menos precisos pero funcionales)

## Colocar los Modelos

Una vez obtenidos los archivos `.pt` y `.h5`, colócalos en:

```bash
# Modelo YOLO
models/yolo/best.pt

# Modelo VGG
models/vgg/vgg16_food_ec_best_tf.h5
```

## Verificar Instalación

```python
# En Python
from pathlib import Path

yolo_path = Path("models/yolo/best.pt")
vgg_path = Path("models/vgg/vgg16_food_ec_best_tf.h5")

print(f"YOLO exists: {yolo_path.exists()}")
print(f"VGG exists: {vgg_path.exists()}")
```

Si ambos archivos existen, el sistema de detección está listo para funcionar.
