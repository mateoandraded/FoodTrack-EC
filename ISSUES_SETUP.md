# 📋 FoodTrack-EC - Configuración de Issues Semanales

Este documento explica cómo crear automáticamente los 16 issues semanales del proyecto FoodTrack-EC usando el script proporcionado.

## 📦 Contenido

- `issues_data.json` - Datos estructurados con todos los issues, milestones y labels
- `create_issues.py` - Script Python para crear los issues en GitHub
- `ISSUES_SETUP.md` - Este documento con instrucciones

## 🚀 Pasos para Crear los Issues

### 1. Requisitos Previos

- Python 3.6 o superior
- Acceso al repositorio `Taws-Espol/FoodTrack-EC`
- Token de acceso personal de GitHub con permisos de `repo`

### 2. Crear un Token de GitHub

1. Ve a https://github.com/settings/tokens
2. Click en "Generate new token (classic)"
3. Dale un nombre descriptivo (ej: "FoodTrack Issues Creator")
4. Selecciona el scope **`repo`** (acceso completo a repositorios)
5. Click en "Generate token"
6. **Copia el token** (solo se muestra una vez)

### 3. Configurar el Token

```bash
# En Linux/Mac
export GITHUB_TOKEN='tu_token_aqui'

# En Windows (PowerShell)
$env:GITHUB_TOKEN='tu_token_aqui'

# En Windows (CMD)
set GITHUB_TOKEN=tu_token_aqui
```

### 4. Actualizar Nombres de Usuario (IMPORTANTE)

Antes de ejecutar el script, edita `create_issues.py` y actualiza la función `get_username_from_assignee()` con los **usernames reales de GitHub** de cada miembro del equipo:

```python
username_map = {
    "javier": "username-github-javier",  # Reemplazar
    "mateo": "username-github-mateo",    # Reemplazar
    "diego": "username-github-diego",    # Reemplazar
    "adrian": "username-github-adrian"   # Reemplazar
}
```

### 5. Ejecutar el Script

```bash
# Instalar dependencia (si no la tienes)
pip install requests

# Ejecutar el script
python create_issues.py
```

### 6. Verificar Resultados

El script creará:
- ✅ 22 labels (semanas, roles, prioridades)
- ✅ 4 milestones (una por semana)
- ✅ 16 issues asignados y etiquetados

Verifica en: https://github.com/Taws-Espol/FoodTrack-EC/issues

## 📊 Estructura del Proyecto

### Milestones (4 semanas)

1. **Semana 1 - Fundamentos & Datasets** (Issues #1-4)
2. **Semana 2 - Modelos & Integración** (Issues #5-8)
3. **Semana 3 - Features Avanzadas** (Issues #9-12)
4. **Semana 4 - Entrega Final** (Issues #13-16)

### Issues por Persona y Semana

#### 👨‍💻 Javier (Fullstack - Backend + Frontend)
- Semana 1: Backend Django + Frontend Base
- Semana 2: Integración CV + Dashboard Interactivo
- Semana 3: Features Avanzadas + Optimización
- Semana 4: Deploy Producción + Docs Backend

#### 📊 Mateo (Análisis de Datos - RAG + Analytics)
- Semana 1: Dataset Nutricional + RAG System
- Semana 2: Analytics Engine + Pattern Detection
- Semana 3: Análisis Comparativo + SQL Analytics
- Semana 4: Testing Final + Reporte Técnico

#### 🤖 Diego (ML + Computer Vision)
- Semana 1: Computer Vision Dataset + GPT Integration
- Semana 2: Fine-tuning Modelo CV + Testing
- Semana 3: Refinamiento Modelo + Deploy
- Semana 4: Video Demo + Presentación

#### 🎨 Adrián (Diseño + LLM Prompts)
- Semana 1: Diseño UI/UX + Biblioteca de Prompts
- Semana 2: Implementación UI + GPT Reports
- Semana 3: UX Polish + Advanced GPT Features
- Semana 4: Documentación Usuario + Polish Final

## 🏷️ Labels Creados

### Por Semana
- `semana-1` - Primera semana
- `semana-2` - Segunda semana
- `semana-3` - Tercera semana
- `semana-4` - Cuarta semana

### Por Rol/Área
- `backend` - Backend development
- `frontend` - Frontend development
- `data` - Data science y análisis
- `rag` - RAG system
- `analytics` - Analytics engine
- `ml` - Machine Learning
- `llm` - Large Language Models
- `design` - UI/UX Design
- `testing` - Testing
- `devops` - DevOps y deployment
- `demo` - Demo y presentación
- `docs` - Documentación

### Por Estado
- `priority-high` - Alta prioridad
- `priority-medium` - Prioridad media
- `priority-low` - Baja prioridad
- `blocked` - Bloqueado
- `in-review` - En revisión
- `ready-to-merge` - Listo para merge

## 📅 Calendario de Entregas

Cada milestone tiene fecha límite los **viernes a las 23:59**:

- **Semana 1:** 15/11/2025 - Review viernes 19:00
- **Semana 2:** 22/11/2025 - Review viernes 19:00
- **Semana 3:** 29/11/2025 - Review viernes 19:00
- **Semana 4:** 06/12/2025 - DEMO FINAL viernes 18:00

## 🔧 Personalización

### Actualizar Fechas

Edita el archivo `issues_data.json` y modifica los campos `due_on` en la sección `milestones`:

```json
{
  "milestones": [
    {
      "title": "Semana 1 - Fundamentos & Datasets",
      "due_on": "2025-11-15T23:59:59Z"  // Cambiar aquí
    }
  ]
}
```

### Modificar Issues

Para cambiar contenido de un issue, edita el objeto correspondiente en `issues_data.json`:

```json
{
  "title": "[SEMANA 1] Javier - Nuevo Título",
  "labels": ["semana-1", "backend"],
  "assignee": "javier",
  "milestone": 1,
  "body": "Contenido markdown del issue..."
}
```

## 🔄 Re-ejecutar el Script

Si necesitas crear los issues nuevamente:

1. **Elimina los issues existentes** desde GitHub (Settings > Issues)
2. **Elimina los milestones** desde la pestaña Milestones
3. Los labels se pueden reutilizar (el script los detecta)
4. Ejecuta el script nuevamente

## 🎯 Project Board (Opcional)

Después de crear los issues, puedes organizarlos en un Project Board:

1. Ve a la pestaña "Projects" en GitHub
2. Crea un nuevo Project (Board view)
3. Agrega columnas:
   - 📋 Backlog
   - 🏗️ In Progress
   - 👀 Review
   - ✅ Done
4. Arrastra los issues a las columnas según su estado

## 🐛 Troubleshooting

### Error: "GITHUB_TOKEN environment variable not set"
- Asegúrate de haber exportado el token correctamente
- Verifica con `echo $GITHUB_TOKEN` (Linux/Mac) o `echo %GITHUB_TOKEN%` (Windows)

### Error: "401 Unauthorized"
- Tu token no tiene permisos suficientes
- Crea un nuevo token con scope `repo`

### Error: "404 Not Found"
- Verifica que el nombre del repositorio sea correcto en `create_issues.py`
- Confirma que tienes acceso al repositorio

### Error: "422 Unprocessable Entity" al asignar
- El username en `assignees` no existe o no tiene acceso al repo
- Actualiza la función `get_username_from_assignee()` con usernames válidos
- Los usuarios deben tener acceso al repositorio

### Issues creados sin asignación
- Normal si los usernames no existen
- Puedes asignar manualmente desde GitHub después

## 📝 Notas Adicionales

- Los issues se crean en orden secuencial
- Las dependencias entre issues están documentadas en la descripción
- Cada issue tiene ~7 horas de trabajo estimado
- Reviews semanales configuradas para viernes 19:00
- Demo final: viernes de la semana 4 a las 18:00

## ✅ Checklist de Configuración

- [ ] Token de GitHub creado con permisos `repo`
- [ ] Variable de entorno `GITHUB_TOKEN` configurada
- [ ] Usernames de GitHub actualizados en `create_issues.py`
- [ ] Fechas de milestones ajustadas en `issues_data.json` (si es necesario)
- [ ] Script `create_issues.py` ejecutado exitosamente
- [ ] Issues verificados en GitHub
- [ ] Milestones configurados con fechas límite
- [ ] Labels aplicados correctamente
- [ ] Asignaciones verificadas
- [ ] Project Board creado (opcional)

## 🎉 ¡Listo!

Una vez completada la configuración, tu equipo puede comenzar a trabajar en el proyecto con una estructura clara de 4 semanas de desarrollo.

Para cualquier duda o problema, consulta la [documentación de GitHub API](https://docs.github.com/en/rest).
