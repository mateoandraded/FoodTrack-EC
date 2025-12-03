# 🚀 Guía Rápida de Integración - FoodTrack-EC

## ✅ Lo que YA está hecho

Acabo de integrar TODO el sistema de detección de platos con IA. Aquí está lo que se implementó:

### Backend (Django) ✅
- ✅ `backend/meals/services.py` - Servicios para IA (YOLO, VGG, RAG, Analytics, Recomendaciones)
- ✅ `backend/meals/views.py` - 4 nuevos endpoints REST:
  - `POST /api/meals/detect_from_photo/` - Detecta platos desde foto
  - `GET /api/meals/weekly_analytics/` - Análisis semanal del usuario
  - `GET /api/meals/smart_recommendations/` - Recomendaciones personalizadas
  - `GET /api/meals/search_nutrition/?q=query` - Búsqueda nutricional

### Frontend (React) ✅
- ✅ `frontend/src/services/mealService.ts` - Cliente API para detección de platos
- ✅ `frontend/src/components/DetectionResultModal.tsx` - Modal para mostrar resultados
- ✅ `frontend/src/pages/Plates.tsx` - Página actualizada con botón flotante de cámara y detección IA

### Configuración ✅
- ✅ `.env.example` - Template de variables de entorno
- ✅ `models/` - Directorios creados para los modelos
- ✅ `.gitignore` - Configurado para NO subir modelos pesados

---

## 📋 Pasos que DEBES hacer para que funcione

### 1. Configurar Variables de Entorno

#### Raíz del Proyecto (.env)

```bash
# Copiar el template
cp .env.example .env

# Editar y agregar tu API key de OpenAI
nano .env  # o usar tu editor favorito
```

**IMPORTANTE**: Contenido del `.env` (editar con tu API key real):
```env
# OpenAI (OBLIGATORIO)
OPENAI_API_KEY=sk-proj-TU_API_KEY_REAL_AQUI

# Django
DEBUG=True
SECRET_KEY=django-insecure-da2$%ev7q6bhw-!zllo0qh8=^^5z_-sye%v+=)uhn2@+b9r&_&

# MySQL
DB_NAME=FoodTrack_EC
DB_USER=root
DB_PASSWORD=admin  # Cambiar si usas otra contraseña
DB_HOST=localhost
DB_PORT=3306
```

#### Frontend (.env en frontend/)

```bash
cd frontend
cp .env.example .env
```

Contenido del `frontend/.env` (ya está correcto):
```env
VITE_API_URL=http://localhost:8000
```

---

### 2. Instalar Dependencias

#### Backend

```bash
cd backend
pip install -r ../requirements.txt
```

Dependencias principales que se instalarán:
- `tensorflow==2.10.1`
- `ultralytics` (YOLO)
- `opencv-python`
- `chromadb`
- `openai`
- `pandas`

#### Frontend

```bash
cd frontend
npm install
# Instalar Lucide React si no está
npm install lucide-react
```

---

### 3. Obtener y Colocar los Modelos ⚠️ IMPORTANTE

**Los modelos NO están en Git porque son muy pesados.**

Debes colocar estos archivos manualmente:

```
models/
├── yolo/
│   └── best.pt              # Modelo YOLO entrenado
└── vgg/
    └── vgg16_food_ec_best_tf.h5  # Modelo VGG16
```

**¿Dónde conseguir los modelos?**
- Si ya los tienes entrenados, cópialos a `models/`
- Si no, necesitarás entrenarlos o conseguirlos del equipo

---

### 4. Construir la Base de Datos RAG

El sistema RAG usa ChromaDB para búsquedas semánticas. Debes construirla:

```bash
cd Data/scripts
python build_rag_db.py
```

Esto creará `Data/scripts/chroma_db/` con los embeddings de los platos ecuatorianos.

---

### 5. Ejecutar Migraciones de Django

```bash
cd backend
python manage.py makemigrations
python manage.py migrate
```

---

### 6. Iniciar los Servidores

#### Backend (Terminal 1)

```bash
cd backend
python manage.py runserver
```

Debe iniciar en `http://localhost:8000`

#### Frontend (Terminal 2)

```bash
cd frontend
npm run dev
```

Debe iniciar en `http://localhost:5173`

---

## 🧪 Probar que Funciona

### 1. Test Básico del Backend

```bash
cd backend
python manage.py shell
```

```python
# Test de detección (requiere que tengas una imagen de prueba)
from meals.services import DishDetectionService

# Si tienes una imagen de prueba
result = DishDetectionService.detect_from_path("ruta/a/imagen.jpg", with_rag=True)
print(result)

# Test de búsqueda RAG
from meals.services import NutritionSearchService
results = NutritionSearchService.search("encebollado")
print(results)
```

### 2. Test del Frontend

1. Abre el navegador en `http://localhost:5173`
2. Inicia sesión en la aplicación
3. Navega a la página de **Platos**
4. Verás un **botón flotante azul con icono de cámara** (abajo a la derecha)
5. Click en el botón → Se abre la cámara
6. Toma una foto de un plato ecuatoriano
7. Espera 5-10 segundos (está procesando con IA)
8. Debe aparecer un **modal verde** con:
   - Nombre del plato detectado
   - Información nutricional (calorías, proteína, carbohidratos, grasas)
   - Análisis nutricional generado por GPT

---

## 🔄 Flujo Completo de la Detección

```
Usuario toma foto → CameraCapture
    ↓
Frontend envía foto → POST /api/meals/detect_from_photo/
    ↓
Backend (Django) → DishDetectionService.detect_from_bytes()
    ↓
src/pipeline/api.py → process_image_bytes_json()
    ├─ YOLO detecta plato en la imagen
    ├─ VGG refina la clasificación
    ├─ RAG busca macros nutricionales reales
    └─ GPT genera análisis en lenguaje natural
    ↓
Backend guarda Meal en DB con:
    - Foto
    - Descripción (nombre del plato)
    - Macros (calorías, proteína, carbs, grasas)
    - detected_foods (JSON completo con toda la data)
    ↓
Frontend muestra DetectionResultModal
    ↓
Usuario ve su plato detectado con toda la info nutricional
```

---

## 🎯 Endpoints Disponibles Ahora

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/meals/detect_from_photo/` | 📸 Detecta plato desde foto |
| GET | `/api/meals/weekly_analytics/` | 📊 Análisis semanal |
| GET | `/api/meals/smart_recommendations/` | 💡 Recomendaciones IA |
| GET | `/api/meals/search_nutrition/?q=query` | 🔍 Búsqueda nutricional |

---

## ❗ Posibles Problemas y Soluciones

### Error: "No module named 'src'"

**Causa**: Python no encuentra los módulos de IA

**Solución**: El código ya tiene `sys.path.insert(0, str(BASE_DIR))` en `services.py`, debería funcionar.

---

### Error: "OPENAI_API_KEY no configurada"

**Causa**: Falta la variable de entorno

**Solución**:
```bash
# Crear .env en la raíz
echo "OPENAI_API_KEY=sk-tu-key-aqui" > .env
```

---

### Error: "FileNotFoundError: models/yolo/best.pt"

**Causa**: Los modelos no están en su lugar

**Solución**: Copiar los archivos `.pt` y `.h5` a `models/yolo/` y `models/vgg/`

---

### Error: "No se encuentra la base de datos ChromaDB"

**Causa**: No se ha construido la base de datos RAG

**Solución**:
```bash
cd Data/scripts
python build_rag_db.py
```

---

### Error de CORS en el Frontend

**Causa**: Django no permite peticiones desde `localhost:5173`

**Solución**: Instalar django-cors-headers:
```bash
pip install django-cors-headers
```

Agregar en `backend/FoodTrackEc/settings.py`:
```python
INSTALLED_APPS = [
    ...
    'corsheaders',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',  # Al principio
    ...
]

CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
```

---

## 📊 Próximas Mejoras Sugeridas

1. **Agregar campo `fiber` al modelo Meal** para tracking completo de fibra
2. **Crear modelo `UserProfile`** para almacenar metas nutricionales del usuario
3. **Implementar caché con Redis** para recomendaciones
4. **Agregar tests unitarios** para los servicios
5. **Implementar procesamiento asíncrono** con Celery para la detección (para que no bloquee)
6. **Mejorar manejo de errores** en el frontend con mensajes más descriptivos

---

## 🎉 ¡Listo para Usar!

Si seguiste todos los pasos:

1. ✅ Backend corriendo en `http://localhost:8000`
2. ✅ Frontend corriendo en `http://localhost:5173`
3. ✅ Modelos YOLO y VGG en `models/`
4. ✅ Base de datos RAG construida
5. ✅ Variable `OPENAI_API_KEY` configurada

Entonces tu aplicación está **100% funcional** y puedes:

- 📸 Tomar fotos de platos ecuatorianos
- 🤖 Detectarlos automáticamente con IA
- 📊 Ver información nutricional detallada
- 💡 Recibir recomendaciones personalizadas
- 📈 Analizar tu progreso semanal

---

## 🆘 ¿Necesitas Ayuda?

Si algo no funciona:

1. Revisa los **logs de Django**: `backend/debug.log` o la terminal del servidor
2. Revisa la **consola del navegador** (F12) para errores de frontend
3. Verifica que los **modelos existen**: `ls models/yolo/best.pt models/vgg/vgg16_food_ec_best_tf.h5`
4. Verifica la **API key de OpenAI**: `cat .env | grep OPENAI`

**¡Buena suerte con tu aplicación! 🚀**
