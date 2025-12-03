# 🎯 Integración Completa - FoodTrack-EC con IA

## ✅ Estado Actual: INTEGRACIÓN COMPLETADA

Todos los componentes de detección de platos con IA están integrados y listos para usar.

---

## 📦 Componentes Integrados

### Backend (Django)
- ✅ **backend/meals/services.py** - Servicios de IA (YOLO, VGG, RAG, Analytics, Recomendaciones)
- ✅ **backend/meals/views.py** - 4 endpoints nuevos para detección IA
- ✅ **backend/meals/urls.py** - URLs configuradas correctamente
- ✅ **backend/FoodTrackEc/settings.py** - CORS configurado para frontend

### Frontend (React + TypeScript)
- ✅ **frontend/src/services/mealService.ts** - Cliente API para detección
- ✅ **frontend/src/components/DetectionResultModal.tsx** - Modal de resultados
- ✅ **frontend/src/pages/Plates.tsx** - Botón flotante de cámara + detección

### Configuración
- ✅ **.env.example** - Template de variables de entorno (backend)
- ✅ **frontend/.env.example** - Template de variables de entorno (frontend)
- ✅ **models/** - Estructura de directorios para modelos YOLO y VGG

---

## 🚀 Pasos para Ejecutar (Primera Vez)

### 1. Configurar Variables de Entorno

#### Raíz del Proyecto (.env)
```bash
# Copiar el template
cp .env.example .env

# Editar y agregar tu API key de OpenAI
nano .env  # o tu editor favorito
```

**IMPORTANTE**: Editar `.env` y agregar tu **API key real de OpenAI**:
```env
# ========================================
# FOODTRACK-EC - Variables de Entorno
# ========================================

# ----- OpenAI (OBLIGATORIO para IA) -----
OPENAI_API_KEY=sk-proj-TU_API_KEY_REAL_AQUI  # ← CAMBIAR ESTO

# ----- Django Settings -----
DEBUG=True
SECRET_KEY=django-insecure-da2$%ev7q6bhw-!zllo0qh8=^^5z_-sye%v+=)uhn2@+b9r&_&
ALLOWED_HOSTS=localhost,127.0.0.1

# ----- MySQL Database -----
DB_NAME=FoodTrack_EC
DB_USER=root
DB_PASSWORD=admin  # ← Cambiar si tu MySQL tiene otra contraseña
DB_HOST=localhost
DB_PORT=3306
```

#### Frontend (.env en frontend/)
```bash
cd frontend
cp .env.example .env
```

Contenido de `frontend/.env` (ya está correcto por defecto):
```env
VITE_API_URL=http://localhost:8000
```

---

### 2. Instalar Dependencias

#### Backend
```bash
# Instalar dependencias de Django
cd backend
pip install -r requirements.txt

# Instalar dependencias de IA (desde la raíz del proyecto)
cd ..
pip install -r requirements.txt
```

Esto instalará:
- Django + DRF + MySQL + CORS
- TensorFlow 2.10.1 + Keras
- Ultralytics (YOLO)
- OpenCV
- ChromaDB (RAG)
- OpenAI
- Pandas, NumPy, etc.

#### Frontend
```bash
cd frontend
npm install
```

Esto instalará:
- React + TypeScript + Vite
- Axios (API client)
- Tailwind CSS
- Lucide React (iconos)
- Recharts (gráficos)

---

### 3. ⚠️ IMPORTANTE: Colocar los Modelos

Los modelos NO están en Git porque son muy pesados (>100MB).

**Debes colocar manualmente:**

```
models/
├── yolo/
│   └── best.pt                      ← Modelo YOLO entrenado
└── vgg/
    └── vgg16_food_ec_best_tf.h5     ← Modelo VGG16 entrenado
```

Si no tienes los modelos:
- Consíguelos del equipo que los entrenó
- O entrena nuevos modelos usando los notebooks en `Data/`

---

### 4. Construir la Base de Datos RAG

ChromaDB necesita embeddings de los platos ecuatorianos:

```bash
cd Data/scripts
python build_rag_db.py
```

Esto creará `Data/scripts/chroma_db/` con los embeddings.

---

### 5. Crear Base de Datos MySQL

```bash
# Conectar a MySQL
mysql -u root -p

# Crear base de datos
CREATE DATABASE foodtrack_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;

# Ejecutar migraciones
cd backend
python manage.py makemigrations
python manage.py migrate
```

---

### 6. Crear Superusuario (Opcional)

```bash
cd backend
python manage.py createsuperuser
```

---

### 7. Iniciar los Servidores

#### Terminal 1 - Backend
```bash
cd backend
python manage.py runserver
```

Debe iniciar en `http://localhost:8000`

#### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```

Debe iniciar en `http://localhost:5173`

---

## 🧪 Probar la Integración

### Test del Backend (Python Shell)

```bash
cd backend
python manage.py shell
```

```python
# Test 1: Importar servicios
from meals.services import DishDetectionService, NutritionSearchService

# Test 2: Búsqueda RAG
results = NutritionSearchService.search("encebollado")
print(results)

# Test 3: Detección desde archivo (si tienes una imagen de prueba)
result = DishDetectionService.detect_from_path("ruta/a/imagen.jpg", with_rag=True)
print(result)
```

### Test del Frontend

1. Abrir navegador en `http://localhost:5173`
2. Iniciar sesión o registrarse
3. Navegar a **Platos**
4. Hacer click en el **botón flotante azul con cámara** (abajo a la derecha)
5. Tomar una foto de un plato ecuatoriano
6. Esperar 5-10 segundos
7. Ver el **modal verde** con:
   - Nombre del plato detectado
   - Información nutricional (calorías, proteína, carbohidratos, grasas)
   - Análisis nutricional generado por GPT

---

## 🎯 Endpoints Disponibles

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/meals/detect_from_photo/` | 📸 Detecta plato desde foto (multipart/form-data) |
| GET | `/api/meals/weekly_analytics/` | 📊 Análisis semanal del usuario |
| GET | `/api/meals/smart_recommendations/` | 💡 Recomendaciones personalizadas con IA |
| GET | `/api/meals/search_nutrition/?q=query` | 🔍 Búsqueda semántica nutricional (RAG) |

---

## 🔄 Flujo Completo de Detección

```
Usuario toma foto en Plates.tsx
    ↓
Frontend: mealService.detectFromPhoto()
    ↓
POST /api/meals/detect_from_photo/
    ↓
Backend: MealViewSet.detect_from_photo()
    ↓
DishDetectionService.detect_from_bytes()
    ↓
src/pipeline/api.py: process_image_bytes_json()
    ├─ YOLO: Detecta plato en imagen
    ├─ VGG: Refina clasificación
    ├─ RAG: Busca macros nutricionales reales en ChromaDB
    └─ GPT: Genera análisis en lenguaje natural
    ↓
Backend: Crea Meal en DB con:
    - photo (imagen original)
    - description (nombre del plato)
    - estimated_calories, protein, carbs, fats
    - detected_foods (JSON completo con toda la data)
    ↓
Frontend: DetectionResultModal muestra resultado
    ↓
Usuario ve su plato detectado con info nutricional completa
```

---

## ❗ Solución de Problemas

### Error: "No module named 'src'"
**Solución**: Ya está resuelto. `services.py` incluye `sys.path.insert(0, str(BASE_DIR))`

### Error: "OPENAI_API_KEY no configurada"
**Solución**:
```bash
echo "OPENAI_API_KEY=sk-tu-key-aqui" >> .env
```

### Error: "FileNotFoundError: models/yolo/best.pt"
**Solución**: Copiar los archivos de modelos a sus directorios correspondientes

### Error: "No se encuentra ChromaDB"
**Solución**:
```bash
cd Data/scripts
python build_rag_db.py
```

### Error de CORS
**Solución**: Ya está resuelto. CORS está configurado en `backend/FoodTrackEc/settings.py`

### Error de MySQL
**Solución**: Verificar que MySQL esté corriendo:
```bash
# Windows
net start MySQL80

# Linux/Mac
sudo systemctl start mysql
```

---

## 📊 Estructura del Proyecto

```
Taws/
├── backend/                    # Django Backend
│   ├── meals/
│   │   ├── services.py        # ✅ NUEVO: Servicios de IA
│   │   ├── views.py           # ✅ ACTUALIZADO: 4 nuevos endpoints
│   │   ├── models.py
│   │   └── serializers.py
│   ├── FoodTrackEc/
│   │   └── settings.py        # ✅ CORS configurado
│   └── requirements.txt       # Django, DRF, MySQL
│
├── frontend/                   # React Frontend
│   ├── src/
│   │   ├── services/
│   │   │   └── mealService.ts # ✅ NUEVO: Cliente API
│   │   ├── components/
│   │   │   └── DetectionResultModal.tsx # ✅ NUEVO: Modal
│   │   └── pages/
│   │       └── Plates.tsx     # ✅ ACTUALIZADO: Botón cámara
│   └── .env.example           # ✅ Template variables entorno
│
├── src/                        # Módulos de IA
│   └── pipeline/
│       └── api.py             # API de detección YOLO+VGG
│
├── Data/                       # Scripts de IA
│   └── scripts/
│       ├── rag_core.py        # RAG con ChromaDB
│       ├── analytics_engine.py # Análisis semanal
│       └── recommendation_engine.py # Recomendaciones
│
├── models/                     # ⚠️ Modelos entrenados (no en Git)
│   ├── yolo/
│   │   └── best.pt            # YOLO entrenado
│   └── vgg/
│       └── vgg16_food_ec_best_tf.h5 # VGG16 entrenado
│
├── .env.example               # ✅ Template backend
└── requirements.txt           # TensorFlow, YOLO, OpenAI, ChromaDB
```

---

## 🎉 ¡Todo Listo!

Si seguiste todos los pasos, tu aplicación está **100% funcional** con:

- ✅ Backend Django corriendo
- ✅ Frontend React corriendo
- ✅ Modelos YOLO y VGG cargados
- ✅ Base de datos RAG construida
- ✅ API de OpenAI configurada
- ✅ MySQL conectado

Ahora puedes:
- 📸 Tomar fotos de platos ecuatorianos
- 🤖 Detectarlos automáticamente con IA
- 📊 Ver información nutricional detallada
- 💡 Recibir recomendaciones personalizadas
- 📈 Analizar tu progreso semanal

---

## 📝 Próximos Pasos Sugeridos

1. **Agregar campo `fiber`** al modelo `Meal` para tracking completo de fibra
2. **Crear modelo `UserProfile`** para almacenar metas nutricionales personalizadas
3. **Implementar caché con Redis** para recomendaciones (performance)
4. **Agregar tests unitarios** para los servicios
5. **Implementar procesamiento asíncrono** con Celery (no bloquear requests)
6. **Mejorar manejo de errores** en el frontend con mensajes más descriptivos
7. **Agregar loading states** mejorados durante la detección
8. **Implementar analytics** de uso de la app

---

## 🆘 Soporte

Si algo no funciona:

1. Revisar logs de Django: `backend/debug.log` o terminal del servidor
2. Revisar consola del navegador (F12) para errores de frontend
3. Verificar modelos existen: `ls models/yolo/best.pt models/vgg/*.h5`
4. Verificar API key: `cat .env | grep OPENAI`
5. Verificar MySQL: `mysql -u root -p -e "SHOW DATABASES;"`

---

**Fecha de Integración**: Diciembre 3, 2025
**Estado**: ✅ Completado y Funcional
**Versión**: 1.0.0
