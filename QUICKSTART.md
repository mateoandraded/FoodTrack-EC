# 🚀 FoodTrack-EC - Quick Start Guide

## ⚡ 3-Step Setup

### Step 1: Get Your GitHub Token
```bash
# Go to: https://github.com/settings/tokens
# Click: "Generate new token (classic)"
# Select: "repo" scope
# Copy the token
```

### Step 2: Configure Script
```bash
# Export your token
export GITHUB_TOKEN='ghp_your_token_here'

# Update team usernames in create_issues.py
# Replace "javier", "mateo", "diego", "adrian" with actual GitHub usernames
```

### Step 3: Run Script
```bash
# Install dependencies
pip install -r requirements.txt

# Create all issues
python create_issues.py
```

## 📊 What Gets Created

```
✅ 4 Milestones
   └─ Semana 1 (Nov 15) - Fundamentos & Datasets
   └─ Semana 2 (Nov 22) - Modelos & Integración  
   └─ Semana 3 (Nov 29) - Features Avanzadas
   └─ Semana 4 (Dec 06) - Entrega Final

✅ 22 Labels
   └─ semana-1, semana-2, semana-3, semana-4
   └─ backend, frontend, data, ml, llm, design, etc.
   └─ priority-high, priority-medium, priority-low
   └─ blocked, in-review, ready-to-merge

✅ 16 Issues (4 per week, 1 per team member)
   └─ Each with ~7 hours of work
   └─ Complete task breakdown
   └─ Acceptance criteria
   └─ Dependencies mapped
```

## 📋 Issues Overview

### Week 1 - Fundamentals
| # | Assignee | Title | Focus |
|---|----------|-------|-------|
| 1 | Javier | Backend Django + Frontend Base | Django 5.0, PostgreSQL, React, DRF |
| 2 | Mateo | Dataset Nutricional + RAG System | ChromaDB, 50+ foods, embeddings |
| 3 | Diego | Computer Vision Dataset + GPT | 300+ images, GPT-4 setup |
| 4 | Adrián | Diseño UI/UX + Prompts | Figma, design system, 10 prompts |

### Week 2 - Integration
| # | Assignee | Title | Focus |
|---|----------|-------|-------|
| 5 | Javier | Integración CV + Dashboard | /analyze-image, charts, deploy |
| 6 | Mateo | Analytics Engine + Patterns | Weekly analysis, pattern detection |
| 7 | Diego | Fine-tuning Modelo CV | VGG16/ResNet, >80% accuracy |
| 8 | Adrián | Implementación UI + GPT Reports | React components, GPT reports |

### Week 3 - Advanced Features
| # | Assignee | Title | Focus |
|---|----------|-------|-------|
| 9 | Javier | Features Avanzadas + Optimización | Notifications, export, cache, tests |
| 10 | Mateo | Análisis Comparativo + SQL | Peer comparison, SQL views |
| 11 | Diego | Refinamiento Modelo + Deploy | >85% accuracy, edge cases |
| 12 | Adrián | UX Polish + Advanced GPT | Onboarding, chatbot, a11y |

### Week 4 - Polish & Demo
| # | Assignee | Title | Focus |
|---|----------|-------|-------|
| 13 | Javier | Deploy Producción + Docs | Production deploy, CI/CD, Swagger |
| 14 | Mateo | Testing Final + Reporte | 30+ tests, 10 beta users, report |
| 15 | Diego | Video Demo + Presentación | 5-7 min video, 20 slides |
| 16 | Adrián | Docs Usuario + Polish | User manual, tutorial, landing |

## 🎯 Success Criteria

After running the script, verify:

✅ All 16 issues appear at: `https://github.com/Taws-Espol/FoodTrack-EC/issues`
✅ 4 milestones with correct due dates
✅ Issues are assigned to team members
✅ Labels are applied correctly
✅ Dependencies are documented in issue descriptions

## 🔧 Troubleshooting

### Token Error?
```bash
# Make sure token is exported
echo $GITHUB_TOKEN

# Re-export if empty
export GITHUB_TOKEN='your_token'
```

### Assignment Failed?
- Update usernames in `create_issues.py` line 67-72
- Users must have access to the repo
- Issues will create without assignees if username is invalid

### Want to Start Over?
1. Delete all issues from GitHub UI
2. Delete milestones from Milestones page
3. Re-run the script

## 📚 Full Documentation

- **ISSUES_SETUP.md** - Detailed setup guide
- **PROJECT_STRUCTURE.md** - Complete project architecture
- **README.md** - Project overview

## 🎉 Next Steps

After creating the issues:

1. **Review Issues** - Check each issue for clarity
2. **Set Up Project Board** - Organize issues in kanban board
3. **Schedule First Meeting** - Kick off Week 1
4. **Start Coding** - Begin with Issue #1-4 in parallel

## 📞 Need Help?

- Check `ISSUES_SETUP.md` for detailed troubleshooting
- Review GitHub API docs: https://docs.github.com/en/rest
- Contact team lead for access issues

---

**Time to complete setup: ~5 minutes** ⏱️
**Total issues to create: 16** 📝
**Estimated project duration: 4 weeks** 📅
