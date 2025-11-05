# ✅ FoodTrack-EC Setup Checklist

Use this checklist to ensure proper setup of the GitHub issues system.

## 📋 Pre-Setup Checklist

### 1. Access Verification
- [ ] You have access to the `Taws-Espol/FoodTrack-EC` repository
- [ ] You can create issues in the repository
- [ ] You know all team members' GitHub usernames

### 2. Tools & Dependencies
- [ ] Python 3.6+ installed (`python3 --version`)
- [ ] Git installed and configured
- [ ] Repository cloned locally
- [ ] You're in the project root directory

## 🔑 GitHub Token Setup

### 3. Create GitHub Personal Access Token
- [ ] Go to https://github.com/settings/tokens
- [ ] Click "Generate new token (classic)"
- [ ] Give it a descriptive name: "FoodTrack Issues Creator"
- [ ] Select scope: **`repo`** (full repository access)
- [ ] Click "Generate token"
- [ ] **COPY THE TOKEN** (you'll only see it once!)
- [ ] Store it securely (password manager recommended)

### 4. Configure Token
Choose one method:

**Method A: Environment Variable**
- [ ] `export GITHUB_TOKEN='your_token_here'` (Linux/Mac)
- [ ] `$env:GITHUB_TOKEN='your_token_here'` (Windows PowerShell)
- [ ] Verify: `echo $GITHUB_TOKEN`

**Method B: .env File**
- [ ] Copy template: `cp .env.example .env`
- [ ] Edit `.env` and add your token
- [ ] Load it: `source .env` (Linux/Mac)
- [ ] Verify `.env` is in `.gitignore` ✅ (already configured)

## 👥 Team Configuration

### 5. Update Team Usernames
- [ ] Open `create_issues.py` in your editor
- [ ] Find function `get_username_from_assignee()` (around line 67)
- [ ] Replace placeholder names with actual GitHub usernames:
  ```python
  username_map = {
      "javier": "actual-github-username-javier",
      "mateo": "actual-github-username-mateo",
      "diego": "actual-github-username-diego",
      "adrian": "actual-github-username-adrian"
  }
  ```
- [ ] Save the file

### 6. Verify Team Access
- [ ] All team members have access to the repository
- [ ] Team members can be @mentioned in issues
- [ ] Team members have accepted repository invitation (if needed)

## 📅 Dates Configuration (Optional)

### 7. Adjust Milestone Dates
If you want different due dates:
- [ ] Open `issues_data.json`
- [ ] Find `"milestones"` section
- [ ] Update `"due_on"` dates in ISO format (YYYY-MM-DDTHH:MM:SSZ)
- [ ] Default dates:
  - Week 1: 2025-11-15
  - Week 2: 2025-11-22
  - Week 3: 2025-11-29
  - Week 4: 2025-12-06

## 🚀 Execution Checklist

### 8. Install Dependencies
- [ ] Run: `pip install -r requirements.txt`
- [ ] Verify: `python3 -c "import requests; print('OK')"`

### 9. Validate Files
- [ ] JSON valid: `python3 -c "import json; json.load(open('issues_data.json'))"`
- [ ] Python syntax: `python3 -m py_compile create_issues.py`
- [ ] All files present (see below)

### 10. Execute Setup
Choose your preferred method:

**Option A: Interactive Script (Recommended)**
- [ ] Run: `./setup_issues.sh`
- [ ] Follow prompts
- [ ] Enter token when requested
- [ ] Confirm creation

**Option B: Direct Python**
- [ ] Ensure token is exported
- [ ] Run: `python3 create_issues.py`
- [ ] Watch for success messages

## ✅ Post-Setup Verification

### 11. Verify Creation
- [ ] Go to: https://github.com/Taws-Espol/FoodTrack-EC/issues
- [ ] Confirm: 16 issues created
- [ ] Check: Issues are numbered sequentially
- [ ] Verify: Labels applied correctly
- [ ] Confirm: Team members assigned

### 12. Check Milestones
- [ ] Go to: https://github.com/Taws-Espol/FoodTrack-EC/milestones
- [ ] Confirm: 4 milestones created
- [ ] Verify: Each milestone has 4 issues
- [ ] Check: Due dates are correct

### 13. Verify Labels
- [ ] Go to: https://github.com/Taws-Espol/FoodTrack-EC/labels
- [ ] Confirm: 22 labels created
- [ ] Check: Color coding is visible
- [ ] Verify: Descriptions are present

## 📊 Project Organization (Optional)

### 14. Set Up Project Board
- [ ] Go to Projects tab
- [ ] Create new Project (Board view)
- [ ] Add columns:
  - [ ] 📋 Backlog
  - [ ] 🏗️ In Progress
  - [ ] 👀 Review
  - [ ] ✅ Done
- [ ] Add all issues to Backlog

### 15. Configure Issue Templates (Optional)
- [ ] Create `.github/ISSUE_TEMPLATE/` folder
- [ ] Add templates for:
  - [ ] Bug reports
  - [ ] Feature requests
  - [ ] Weekly reports

## 🎯 Team Alignment

### 16. Schedule Meetings
- [ ] Week 1 Kickoff: _____________ (date/time)
- [ ] Week 1 Review: Friday 19:00
- [ ] Week 2 Review: Friday 19:00
- [ ] Week 3 Review: Friday 19:00
- [ ] Week 4 Demo: Friday 18:00

### 17. Team Communication
- [ ] Share repository link with team
- [ ] Share this checklist
- [ ] Explain issue structure
- [ ] Clarify expectations (~7h per issue)
- [ ] Review dependencies between issues

### 18. Documentation Review
All team members should review:
- [ ] README.md - Project overview
- [ ] QUICKSTART.md - Quick setup guide
- [ ] ISSUES_SETUP.md - Detailed setup documentation
- [ ] PROJECT_STRUCTURE.md - Architecture and timeline

## 🎓 Onboarding Materials

### 19. Share with Team
Send to all team members:
- [ ] Repository URL: https://github.com/Taws-Espol/FoodTrack-EC
- [ ] Their assigned issues (#X, #Y, #Z, #W)
- [ ] Week 1 deadline (typically Friday)
- [ ] Review meeting schedule
- [ ] Communication channels (Discord/Slack/etc.)

### 20. Individual Preparation
Each team member should:
- [ ] Review their 4 assigned issues
- [ ] Read the objectives and deliverables
- [ ] Note dependencies on others' work
- [ ] Prepare local development environment
- [ ] Estimate if 7h/issue is realistic

## 🔍 Quality Check

### 21. Final Verification
- [ ] All issues have clear objectives ✓
- [ ] All issues have acceptance criteria ✓
- [ ] Dependencies are documented ✓
- [ ] Time estimates are included ✓
- [ ] Team members understand their roles ✓

### 22. Backup & Security
- [ ] GitHub token stored securely (not in code!)
- [ ] `.env` file NOT committed to git ✓
- [ ] Team has backup communication channel
- [ ] Repository access is properly configured

## 📦 File Inventory

Required files (should all be present):

### Core Files
- [ ] `issues_data.json` - Issue data
- [ ] `create_issues.py` - Python script
- [ ] `setup_issues.sh` - Bash script
- [ ] `requirements.txt` - Dependencies

### Documentation
- [ ] `README.md` - Overview
- [ ] `QUICKSTART.md` - Quick start
- [ ] `ISSUES_SETUP.md` - Setup guide
- [ ] `PROJECT_STRUCTURE.md` - Architecture
- [ ] `SETUP_CHECKLIST.md` - This file

### Configuration
- [ ] `.env.example` - Environment template
- [ ] `.gitignore` - Git ignore rules (includes .env)
- [ ] `.github/workflows/example-project-workflow.yml`

## 🆘 Troubleshooting Reference

If you encounter issues, check:

1. **Token errors:** Review ISSUES_SETUP.md section "Troubleshooting"
2. **Assignment failures:** Verify usernames in `create_issues.py`
3. **Permission errors:** Confirm repository access
4. **Python errors:** Check Python version and dependencies
5. **JSON errors:** Validate `issues_data.json` syntax

## 🎉 Success Criteria

You're done when:
- ✅ 16 issues visible on GitHub
- ✅ 4 milestones with correct dates
- ✅ 22 labels applied
- ✅ Team members assigned
- ✅ All team members notified
- ✅ First meeting scheduled

## 📞 Getting Help

If stuck:
1. Review ISSUES_SETUP.md troubleshooting section
2. Check GitHub API documentation
3. Verify all prerequisites are met
4. Contact repository administrator
5. Check with team lead

---

**Estimated Setup Time:** 10-15 minutes (first time)
**Estimated Setup Time:** 5 minutes (with token ready)

**Last Updated:** 2025-11-05
**Version:** 1.0
