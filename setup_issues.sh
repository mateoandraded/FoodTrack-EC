#!/bin/bash
# FoodTrack-EC - GitHub Issues Setup Script
# This script guides you through creating all project issues

set -e

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  🚀 FoodTrack-EC - GitHub Issues Setup"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Error: Python 3 is not installed"
    echo "   Please install Python 3.6 or higher"
    exit 1
fi

echo "✓ Python 3 found: $(python3 --version)"
echo ""

# Check if issues_data.json exists
if [ ! -f "issues_data.json" ]; then
    echo "❌ Error: issues_data.json not found"
    echo "   Make sure you're in the project root directory"
    exit 1
fi

echo "✓ Found issues_data.json"
echo ""

# Check if create_issues.py exists
if [ ! -f "create_issues.py" ]; then
    echo "❌ Error: create_issues.py not found"
    exit 1
fi

echo "✓ Found create_issues.py"
echo ""

# Check for requests library
echo "📦 Checking dependencies..."
if ! python3 -c "import requests" 2>/dev/null; then
    echo "⚠️  'requests' library not found. Installing..."
    pip install -r requirements.txt
    echo "✓ Dependencies installed"
else
    echo "✓ All dependencies satisfied"
fi
echo ""

# Check for GitHub token
if [ -z "$GITHUB_TOKEN" ]; then
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "  🔑 GitHub Token Required"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    echo "To create issues, you need a GitHub Personal Access Token."
    echo ""
    echo "Steps to create a token:"
    echo "  1. Go to: https://github.com/settings/tokens"
    echo "  2. Click 'Generate new token (classic)'"
    echo "  3. Give it a name: 'FoodTrack Issues Creator'"
    echo "  4. Select scope: 'repo' (full repository access)"
    echo "  5. Click 'Generate token'"
    echo "  6. Copy the token (it's shown only once!)"
    echo ""
    echo -n "Enter your GitHub token: "
    read -s GITHUB_TOKEN
    echo ""
    export GITHUB_TOKEN
    echo ""
fi

echo "✓ GitHub token configured"
echo ""

# Confirmation
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  📋 Ready to Create Issues"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "This will create:"
echo "  • 4 milestones (one per week)"
echo "  • 22 labels (weeks, roles, priorities)"
echo "  • 16 issues (4 per week, 1 per team member)"
echo ""
echo "Repository: Taws-Espol/FoodTrack-EC"
echo ""
echo -n "Do you want to proceed? (y/N): "
read -r response

if [[ ! "$response" =~ ^[Yy]$ ]]; then
    echo ""
    echo "❌ Cancelled by user"
    exit 0
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  🔨 Creating Issues..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Run the Python script
python3 create_issues.py

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  ✨ Setup Complete!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "View your issues at:"
echo "  👉 https://github.com/Taws-Espol/FoodTrack-EC/issues"
echo ""
echo "Next steps:"
echo "  1. Review the created issues"
echo "  2. Set up a Project Board (optional)"
echo "  3. Schedule your Week 1 kickoff meeting"
echo "  4. Start working on Issues #1-4"
echo ""
echo "Good luck with FoodTrack-EC! 🚀"
echo ""
