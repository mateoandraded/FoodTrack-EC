# FoodTrack-EC: Módulo de Ciencia de Datos

Este directorio contiene el motor de inteligencia de FoodTrack-EC. Aquí se encuentran los scripts de análisis de datos, búsqueda inteligente (RAG) y recomendaciones personalizadas.

## 📂 Estructura del Proyecto

*   **`data/processed/new_ecuadorian_foods_clean.csv`**: **Dataset Maestro**. Contiene la información nutricional de platos ecuatorianos. Este es el archivo que debe usarse en producción.
*   **`scripts/`**: Contiene los módulos de Python listos para importar.
*   **`notebooks/`**: Documentación del proceso de obtención y limpieza de datos (EDA).

---

## 🚀 Guía de Integración para Backend

A continuación se detallan las funciones principales que deben ser consumidas por la API (Django/FastAPI).

### 1. Motor de Análisis (`analytics_engine.py`)

**Ubicación:** `Data/scripts/analytics_engine.py`

**Integración:**
Este módulo es el corazón del seguimiento de progreso. Debe invocarse cada vez que el usuario quiera ver su resumen semanal o cuando se necesite detectar si está cumpliendo sus metas. El backend debe consultar la base de datos de comidas del usuario, convertir esos registros en un DataFrame de Pandas y pasárselo a este motor. El motor se encarga de toda la matemática (sumas, promedios, desviaciones estándar) y devuelve JSONs listos para renderizar gráficos en el frontend.

#### Función: `analyze_weekly(df)`
Calcula estadísticas diarias y promedios semanales.

**Ejemplo de Input (DataFrame):**
Imagina que el usuario registró 2 comidas en el mismo día: un **Encebollado** (Desayuno) y un **Seco de Pollo** (Almuerzo).
```python
[
  {
    "date": "2023-10-27",
    "day": "2023-10-27",
    "type": "Desayuno",
    "name": "Encebollado",
    "calories": 365,
    "protein": 23.5,
    "carbs": 32.1,
    "fats": 14.2,
    "fiber": 2.1
  },
  {
    "date": "2023-10-27",
    "day": "2023-10-27",
    "type": "Almuerzo",
    "name": "Seco de Pollo",
    "calories": 450,
    "protein": 35.0,
    "carbs": 45.0,
    "fats": 12.0,
    "fiber": 3.0
  }
]
```

**Ejemplo de Output (JSON):**
El motor suma automáticamente los valores del día.
```json
{
  "daily_breakdown": [
    {
      "day": "2023-10-27",
      "calories": 815.0,
      "protein": 58.5,
      "carbs": 77.1,
      "fats": 26.2,
      "fiber": 5.1,
      "type": 2
    }
  ],
  "weekly_averages": {
    "calories": 815.0,
    "protein": 58.5,
    "carbs": 77.1,
    "fats": 26.2,
    "fiber": 5.1
  },
  "total_calories_week": 815.0
}
```

---

### 2. Motor RAG (`rag_core.py`)

**Ubicación:** `Data/scripts/rag_core.py`

**Integración:**
Este módulo utiliza Inteligencia Artificial para entender el lenguaje natural. Se integra en dos puntos clave:
1.  **Buscador de Alimentos:** Cuando el usuario escribe "sopa de pollo", este motor busca en la base de datos vectorial (ChromaDB) los platos más similares semánticamente, devolviendo opciones con sus macros exactos.
2.  **Autocompletado:** Si el usuario selecciona un plato, la función `enrich_meal` recupera toda su data nutricional para guardarla en el historial.

#### Función: `search_nutrition(query)`
Búsqueda de texto libre para encontrar platos.

**Ejemplo de Input:** `"Encebollado"`

**Ejemplo de Output (JSON):**
```json
[
  {
    "nombre": "Encebollado",
    "descripcion": "plato con pescado, yuca, cebolla...",
    "macros": {
      "calorias": 365,
      "proteina": 23.5,
      "carbohidratos": 32.1,
      "grasas": 14.2,
      "fibra": 2.1
    },
    "score": 0.0
  }
]
```

---

### 3. Motor de Recomendaciones (`recommendation_engine.py`)

**Ubicación:** `Data/scripts/recommendation_engine.py`

**Integración:**
Este es el "Asesor Inteligente". Se debe llamar, por ejemplo, antes de la cena o al planificar la semana. Toma el historial del usuario (analizado previamente por `analytics_engine`) y sus metas.

**Características Clave:**
1.  **Lógica Multi-Objetivo**: No solo ve un problema a la vez. Detecta combinaciones (ej: "Falta Proteína" Y "Exceso de Grasa") y busca platos que resuelvan ambos.
2.  **Context-Aware (Ingredientes)**: Analiza qué comió el usuario recientemente (ej: "Encebollado") y extrae ingredientes clave ("albacora", "yuca") para buscar variantes similares pero nutricionalmente mejores.
3.  **Filtro Anti-Repetición**: Si el usuario ya comió "Bolón" hoy, el sistema lo elimina de las sugerencias para asegurar variedad.

#### Función: `get_smart_recommendations(df, user_goals)`

**Ejemplo de Input:**
El usuario comió un **Encebollado** (bajo en proteína para todo el día) y un **Ceviche** recientemente.
```python
# DataFrame de historial
[
  { "name": "Encebollado", "protein": 23.5, "fats": 14.2, ... },
  { "name": "Ceviche de Camarón", ... }
]

# Metas
user_goals = {'protein': 100, 'calories': 2000}
```

**Proceso Interno (Lo que hace el motor):**
1.  Detecta: `low_protein` (Falta proteína) + `high_fat` (Quizás comió algo grasoso antes).
2.  Contexto: Ve "Encebollado" y "Ceviche" -> Extrae keywords: *"albacora", "camarón"*.
3.  Genera Query IA: *"Plato ecuatoriano alto en proteína y bajo en grasa albacora, camarón"*.
4.  Filtra: Elimina "Encebollado" y "Ceviche" de los resultados.

**Ejemplo de Output (JSON):**
Devuelve 5 platos únicos que cumplen los criterios y no se han comido hoy.
```json
[
  {
    "plato": "Corviche de Pescado",
    "motivo": "Corregir: alto en proteína y bajo en grasa",
    "macros": {
      "calorias": 450,
      "proteina": 18.0,
      "carbohidratos": 50.0,
      "grasas": 20.0,
      "fibra": 3.0
    },
    "score_relevancia": 0.92
  },
  {
    "plato": "Sopa Marinera",
    "motivo": "Corregir: alto en proteína y bajo en grasa",
    "macros": { ... },
    "score_relevancia": 0.89
  }
]
```

---

