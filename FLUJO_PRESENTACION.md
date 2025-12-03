# FOODTRACK-EC - FLUJO DE LA APLICACIÓN
## Presentación de Avance del Proyecto

---

## DIAGRAMA DE FLUJO GENERAL

```
┌─────────────────────────────────────────────────────────────┐
│                    FOODTRACK-EC                             │
│          Seguimiento Nutricional Inteligente                │
└─────────────────────────────────────────────────────────────┘

┌──────────────┐
│   USUARIO    │
│  Descarga    │
│     App      │
└──────┬───────┘
       │
       ▼
┌──────────────────┐
│  REGISTRO/LOGIN  │──► Perfil personalizado
│                  │    • Peso, altura, edad
│                  │    • Objetivos nutricionales
└────────┬─────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────┐
│                    DASHBOARD PRINCIPAL                       │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │   HOME   │  │   FOTO   │  │  PLATOS  │  │ HISTORIAL│   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
         │              │             │             │
         │              │             │             │
         │              │             │             ▼
         │              │             │      ┌─────────────────┐
         │              │             │      │   HISTORIAL DE  │
         │              │             │      │     COMIDAS     │
         │              │             │      │                 │
         │              │             │      │ • Búsqueda      │
         │              │             │      │ • Detalles      │
         │              │             │      │ • Edición       │
         │              │             │      │ • Eliminación   │
         │              │             │      └─────────────────┘
         │              │             │
         │              │             ▼
         │              │      ┌──────────────────┐
         │              │      │  CATÁLOGO DE     │
         │              │      │  PLATOS ECUADOR  │
         │              │      │                  │
         │              │      │ • Encebollado    │
         │              │      │ • Hornado        │
         │              │      │ • Fanesca        │
         │              │      │ • Ceviche        │
         │              │      │ • Info Nutr.     │
         │              │      │ • Por región     │
         │              │      └──────────────────┘
         │              │
         │              ▼
         │       ┌──────────────────┐
         │       │     CÁMARA       │
         │       │                  │
         │       │ 1. Usuario abre  │
         │       │    cámara        │
         │       │                  │
         │       │ 2. Toma foto     │
         │       │    del plato     │
         │       │                  │
         │       │ 3. Captura       │
         │       │    imagen        │
         │       └────────┬─────────┘
         │                │
         │                ▼
         │       ┌──────────────────────┐
         │       │   ANÁLISIS DE IA     │──► [EN DESARROLLO]
         │       │   (Próximamente)     │
         │       │                      │    Módulos pendientes:
         │       │  Por ahora:          │    • Visión por IA
         │       │  Registro manual     │    • RAG (Búsqueda)
         │       │  de alimentos        │    • Análisis GPT
         │       └────────┬─────────────┘
         │                │
         │                ▼
         │       ┌──────────────────────┐
         │       │   DETECCIÓN DE       │
         │       │    ALIMENTOS         │
         │       │                      │
         │       │ • Identificación     │
         │       │ • Estimación cantidad│
         │       │ • Cálculo nutricional│
         │       └────────┬─────────────┘
         │                │
         ▼                ▼
┌────────────────────────────────────┐
│   ESTADÍSTICAS Y VISUALIZACIÓN     │
│                                    │
│  • Resumen del día                 │
│  • Calorías totales                │
│  • Desglose macronutrientes        │
│    - Proteínas                     │
│    - Carbohidratos                 │
│    - Grasas                        │
│                                    │
│  • Tendencias semanales            │
│  • Tendencias mensuales            │
│  • Comparación vs objetivos        │
│                                    │
│  [Gráficos Interactivos]           │
│  ━━━━━━━━━━━━━━━━━━━━━━━━         │
│  📊 Líneas  📈 Barras  🥧 Circular │
└────────────────────────────────────┘
         │
         ▼
┌────────────────────────────────────┐
│    REPORTES INTELIGENTES           │──► [PRÓXIMAMENTE]
│    (Powered by GPT)                │
│                                    │
│  • Análisis de patrones            │
│  • Recomendaciones personales      │
│  • Alertas de salud                │
│  • Sugerencias de mejora           │
│  • Planes de alimentación          │
└────────────────────────────────────┘
```

---

## ESTADO DE IMPLEMENTACIÓN

### ✅ COMPLETADO (Funcional)

1. **Sistema de Autenticación**
   - Registro de usuarios
   - Login/Logout
   - Gestión de perfil
   - Datos biométricos (peso, altura, edad)

2. **Captura de Fotos**
   - Acceso a cámara del dispositivo
   - Captura de alta calidad
   - Almacenamiento en servidor
   - Opción de retomar foto

3. **Catálogo de Alimentos**
   - Base de datos de platos ecuatorianos
   - Información nutricional por 100g
   - Categorización por región
   - Búsqueda y filtros

4. **Registro de Comidas**
   - Crear comida con foto
   - Agregar alimentos manualmente
   - Calcular valores nutricionales
   - Editar y eliminar comidas

5. **Estadísticas y Visualización**
   - Dashboard con métricas del día
   - Gráficos interactivos (líneas, barras, circular)
   - Historial semanal y mensual
   - Comparación con objetivos

6. **Historial**
   - Listado de todas las comidas
   - Búsqueda por nombre
   - Vista detallada de cada comida
   - Indicador de confianza del análisis

---

### 🔄 EN DESARROLLO (Próximamente)

1. **Análisis Automático por IA**
   - Reconocimiento visual de alimentos
   - Estimación de cantidades
   - Identificación de platos ecuatorianos

2. **RAG (Retrieval-Augmented Generation)**
   - Búsqueda semántica de alimentos
   - Mejora de precisión en detección
   - Base de conocimiento expandible

3. **Reportes con GPT**
   - Análisis de hábitos alimenticios
   - Recomendaciones personalizadas
   - Alertas nutricionales
   - Planes de mejora

---

## TECNOLOGÍAS UTILIZADAS

### Frontend
- **React** + **TypeScript** - Interfaz moderna y tipada
- **Vite** - Build tool rápido
- **Tailwind CSS** - Diseño responsive
- **Recharts** - Gráficos interactivos
- **Axios** - Comunicación con API

### Backend
- **Django** + **Django REST Framework** - API robusta
- **MySQL** - Base de datos relacional
- **Pillow** - Procesamiento de imágenes
- **Token Authentication** - Seguridad

### Por Integrar
- **OpenAI GPT** - Análisis inteligente
- **Computer Vision** - Reconocimiento de imágenes
- **Vector Database** - RAG implementation

---

## VENTAJAS COMPETITIVAS

1. **Especialización en Ecuador**
   - Conoce platos típicos ecuatorianos
   - Datos nutricionales locales
   - Categorización por regiones

2. **Simplicidad de Uso**
   - Solo tomar una foto
   - Sin registro manual tedioso
   - Interfaz intuitiva

3. **Análisis Completo**
   - Macronutrientes detallados
   - Tendencias temporales
   - Comparación con objetivos

4. **Escalabilidad**
   - Arquitectura preparada para IA
   - Base de datos expandible
   - Sistema modular

---

## ROADMAP DE DESARROLLO

**Fase 1 (Actual)**: ✅ Completada
- Funcionalidad básica de registro
- Captura y almacenamiento de fotos
- Estadísticas manuales

**Fase 2 (En curso)**:
- Integración de análisis por IA
- Implementación de RAG
- Reportes automáticos con GPT

**Fase 3 (Futuro)**:
- App móvil nativa (iOS/Android)
- Integración con wearables
- Panel para nutricionistas
- API para terceros

---

## MERCADO OBJETIVO

### Usuarios Individuales
- Personas interesadas en salud
- Usuarios de gimnasios
- Pacientes con dietas especiales
- Deportistas

### B2B
- Nutricionistas y dietistas
- Gimnasios y centros deportivos
- Empresas (bienestar corporativo)
- Centros médicos

---

**Fin del Documento**
