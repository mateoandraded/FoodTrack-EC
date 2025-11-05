# 📊 FoodTrack-EC - Estructura del Proyecto

## 🎯 Visión General

Sistema de seguimiento nutricional inteligente para estudiantes ecuatorianos que combina Computer Vision, RAG (Retrieval-Augmented Generation) y GPT-4 para análisis personalizado de hábitos alimenticios.

## 👥 Equipo y Responsabilidades

```
┌─────────────────────────────────────────────────────────────┐
│                     EQUIPO FOODTRACK-EC                      │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  👨‍💻 JAVIER - Fullstack Developer                            │
│  ├─ Backend: Django 5.0 + PostgreSQL + DRF                  │
│  ├─ Frontend: React + Tailwind CSS                          │
│  ├─ API REST + JWT Authentication                           │
│  └─ DevOps: Railway/Render + CI/CD                          │
│                                                              │
│  📊 MATEO - Data Scientist                                   │
│  ├─ RAG System con ChromaDB                                 │
│  ├─ Dataset nutricional ecuatoriano                         │
│  ├─ Analytics Engine                                        │
│  └─ SQL Analytics + Pattern Detection                       │
│                                                              │
│  🤖 DIEGO - ML Engineer                                      │
│  ├─ Computer Vision (VGG16/ResNet)                          │
│  ├─ Dataset de comidas ecuatorianas (300+ imgs)             │
│  ├─ GPT-4 Integration                                       │
│  └─ Model Deployment                                        │
│                                                              │
│  🎨 ADRIÁN - UI/UX Designer + Prompt Engineer                │
│  ├─ Design System (Figma)                                   │
│  ├─ React Components                                        │
│  ├─ Biblioteca de Prompts GPT-4                             │
│  └─ User Documentation                                      │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## 📅 Timeline de 4 Semanas

```
SEMANA 1: FUNDAMENTOS & DATASETS (15/11/2025)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
│
├─► Issue #1: [Javier] Backend Django + Frontend Base
│   └─ Django 5.0, PostgreSQL, DRF, React, Tailwind
│
├─► Issue #2: [Mateo] Dataset Nutricional + RAG System
│   └─ 50+ alimentos, ChromaDB, embeddings
│
├─► Issue #3: [Diego] Computer Vision Dataset + GPT
│   └─ 300+ imágenes, 20 categorías, GPT-4 setup
│
└─► Issue #4: [Adrián] Diseño UI/UX + Prompts
    └─ Wireframes, mockups, 10 prompts optimizados

SEMANA 2: MODELOS CORE & INTEGRACIÓN (22/11/2025)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
│
├─► Issue #5: [Javier] Integración CV + Dashboard
│   └─ /analyze-image endpoint, Chart.js, staging deploy
│
├─► Issue #6: [Mateo] Analytics Engine + Patterns
│   └─ analyze_weekly(), pattern detection, SQL optimization
│
├─► Issue #7: [Diego] Fine-tuning Modelo CV
│   └─ VGG16/ResNet, accuracy >80%, modelo exportado
│
└─► Issue #8: [Adrián] Implementación UI + GPT Reports
    └─ Design system en React, reportes semanales GPT

SEMANA 3: FEATURES AVANZADAS (29/11/2025)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
│
├─► Issue #9: [Javier] Features + Optimización
│   └─ Notificaciones, export, cache, 15+ tests
│
├─► Issue #10: [Mateo] Análisis Comparativo + SQL
│   └─ Comparación con peers, SQL views, tendencias
│
├─► Issue #11: [Diego] Refinamiento Modelo + Deploy
│   └─ Accuracy >85%, edge cases, monitoreo
│
└─► Issue #12: [Adrián] UX Polish + Advanced GPT
    └─ Onboarding, chatbot, dark mode, a11y

SEMANA 4: POLISH & DEMO (06/12/2025)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
│
├─► Issue #13: [Javier] Deploy Producción + Docs
│   └─ Production deploy, CI/CD, Swagger docs
│
├─► Issue #14: [Mateo] Testing Final + Reporte
│   └─ 30+ test cases, 10 beta users, README_DATA.md
│
├─► Issue #15: [Diego] Video Demo + Presentación
│   └─ Video 5-7 min, 20 slides, demo ensayada
│
└─► Issue #16: [Adrián] Docs Usuario + Polish
    └─ Manual PDF, tutorial video, landing page

🎉 DEMO FINAL: Viernes 06/12/2025 - 18:00
```

## 🏗️ Arquitectura del Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                         FRONTEND                             │
│  React + Tailwind CSS + Chart.js + Framer Motion           │
│  ┌──────────┬──────────┬──────────┬──────────┬──────────┐  │
│  │  Login   │Dashboard │ Upload   │ History  │ Insights │  │
│  └──────────┴──────────┴──────────┴──────────┴──────────┘  │
└──────────────────────────┬──────────────────────────────────┘
                           │ REST API (JWT)
┌──────────────────────────▼──────────────────────────────────┐
│                      BACKEND (Django)                        │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  /api/auth/     - Register, Login                      │ │
│  │  /api/meals/    - CRUD, analyze-image, export         │ │
│  │  /api/analytics/- weekly, patterns, compare           │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
│  ┌──────────────┬──────────────┬──────────────────────────┐ │
│  │  PostgreSQL  │  Redis Cache │  TensorFlow (CV Model)  │ │
│  └──────────────┴──────────────┴──────────────────────────┘ │
└──────────────────────────┬──────────────────────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
        ▼                  ▼                  ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│   ChromaDB   │  │    GPT-4     │  │  CV Model    │
│     (RAG)    │  │  (OpenAI)    │  │ VGG16/ResNet │
│              │  │              │  │              │
│ • Recetas    │  │ • Reports    │  │ • Classify   │
│ • Nutrition  │  │ • Insights   │  │ • 20+ plates │
│ • Embeddings │  │ • Chatbot    │  │ • >85% acc   │
└──────────────┘  └──────────────┘  └──────────────┘
```

## 📦 Entregables por Semana

### Semana 1
- ✅ Django + PostgreSQL setup
- ✅ React app funcional
- ✅ 50+ alimentos en CSV
- ✅ RAG system operativo
- ✅ 300+ imágenes dataset CV
- ✅ GPT-4 integration
- ✅ Design system completo
- ✅ 10 prompts optimizados

### Semana 2
- ✅ CV model integrado en API
- ✅ Dashboard con 4 gráficas
- ✅ Analytics engine
- ✅ Pattern detection
- ✅ Modelo accuracy >80%
- ✅ UI components React
- ✅ GPT weekly reports

### Semana 3
- ✅ Export CSV/JSON
- ✅ Notificaciones
- ✅ Sistema de comparación
- ✅ SQL views optimizadas
- ✅ Modelo accuracy >85%
- ✅ Onboarding tutorial
- ✅ Chatbot GPT

### Semana 4
- ✅ Deploy producción
- ✅ CI/CD GitHub Actions
- ✅ 30+ test cases
- ✅ Video demo 5-7 min
- ✅ Presentación 20 slides
- ✅ Manual de usuario
- ✅ Landing page

## 🎯 Criterios de Éxito

| Métrica | Objetivo |
|---------|----------|
| API Response Time | < 1s |
| CV Model Accuracy | > 85% |
| RAG Search Time | < 2s |
| Test Coverage | > 70% |
| GPT Report Length | 300+ palabras |
| Dataset Size | 300+ imágenes, 50+ alimentos |
| User Testing | 10 beta users |
| Demo Duration | 5-7 minutos |

## 🏷️ Sistema de Labels

### Por Semana
🟢 `semana-1` `semana-2` `semana-3` 🔴 `semana-4`

### Por Área
💻 `backend` `frontend` | 📊 `data` `analytics` `rag` | 🤖 `ml` `llm` | 🎨 `design` | 🚀 `devops` `testing` `demo` `docs`

### Por Prioridad
🔴 `priority-high` | 🟡 `priority-medium` | 🟢 `priority-low`

### Por Estado
🚫 `blocked` | 👀 `in-review` | ✅ `ready-to-merge`

## 📊 Distribución de Esfuerzo

```
Total: 16 issues × 7 horas = 112 horas de trabajo

Por persona: 28 horas (4 issues × 7h)
Por semana: 28 horas totales del equipo (7h × 4 personas)
Ritmo: ~1 hora/día por persona
```

## 🔗 Dependencias entre Issues

```
Issue #1 (Backend Base) ──┬──> Issue #5 (Integración CV)
                          └──> Issue #6 (Analytics API)

Issue #2 (RAG) ───────────────> Issue #6 (Analytics Engine)

Issue #3 (CV Dataset) ────────> Issue #7 (Fine-tuning CV)

Issue #4 (Diseño) ────────────> Issue #8 (Implementación UI)

Issue #5 ─────────────────────> Issue #9 (Features Avanzadas)

Issue #6 ──────────┬──────────> Issue #8 (GPT Reports)
                   └──────────> Issue #10 (Comparativo)

Issue #7 ─────────────────────> Issue #11 (Refinamiento)

Issue #8 ─────────────────────> Issue #12 (UX Polish)

Issues #9-#12 ─────────────────> Issue #13 (Deploy)

Issue #13 ──────────┬─────────> Issue #14 (Testing Final)
                    └─────────> Issue #15 (Demo)
                    └─────────> Issue #16 (Docs Usuario)
```

## 🚀 Stack Tecnológico Detallado

### Backend
- **Framework:** Django 5.0
- **Database:** PostgreSQL
- **API:** Django REST Framework
- **Auth:** JWT (djangorestframework-simplejwt)
- **Cache:** Redis (opcional)
- **Testing:** pytest, pytest-django

### Frontend
- **Framework:** React 18
- **Styling:** Tailwind CSS
- **Charts:** Chart.js / Recharts
- **Animations:** Framer Motion
- **HTTP Client:** Axios
- **State:** Context API / Redux (opcional)

### AI/ML
- **LLM:** OpenAI GPT-4
- **CV Framework:** TensorFlow / PyTorch
- **Model:** VGG16 / ResNet (transfer learning)
- **RAG:** ChromaDB + OpenAI Embeddings
- **Image Processing:** OpenCV, PIL

### DevOps
- **Backend Deploy:** Railway / Render
- **Frontend Deploy:** Vercel / Netlify
- **CI/CD:** GitHub Actions
- **Monitoring:** Sentry
- **Containerization:** Docker

## 📝 Documentación Generada

Al final del proyecto tendremos:

1. **README.md** - Overview del proyecto
2. **README_DATA.md** - Documentación de datasets
3. **README_MODEL.md** - Documentación técnica del modelo CV
4. **README_RAG.md** - Documentación del sistema RAG
5. **ISSUES_SETUP.md** - Guía de setup de issues
6. **Manual de Usuario** (PDF/Web)
7. **API Documentation** (Swagger/OpenAPI)
8. **Video Demo** (5-7 min)
9. **Presentación** (20 slides)
10. **Video Tutorial Usuario** (2-3 min)

## 🎓 Contexto Ecuatoriano

### Regiones y Platos
- **Costa:** Encebollado, bolón, arroz con menestra
- **Sierra:** Hornado, locro, fritada
- **Oriente:** Maito, chicha, yuca

### Fuentes de Datos
- Ministerio de Salud Pública (MSP)
- FAO - Composición de alimentos
- Laylita.com - Recetas ecuatorianas
- RecetasEcuador.com

### Benchmarks Nutricionales
- Calorías promedio estudiante: 2000-2500 kcal/día
- Proteínas: 15-20% del total
- Carbohidratos: 50-60% del total
- Grasas: 25-30% del total

## 📞 Contacto y Soporte

Para dudas o problemas con la configuración de issues:
- Revisa `ISSUES_SETUP.md`
- Consulta la [documentación de GitHub API](https://docs.github.com/en/rest)
- Contacta al equipo en las reviews semanales

---

**Reviews Semanales:** Todos los viernes 19:00
**Demo Final:** Viernes 06/12/2025 - 18:00
