#!/usr/bin/env python3
"""
Script to create GitHub issues for FoodTrack-EC project
Reads from issues_data.json and creates milestones, labels, and issues
"""

import json
import os
import sys
from datetime import datetime
import requests

# GitHub API configuration
GITHUB_API_URL = "https://api.github.com"
REPO_OWNER = "Taws-Espol"
REPO_NAME = "FoodTrack-EC"


def get_headers(token):
    """Get GitHub API headers with authentication"""
    return {
        "Authorization": f"token {token}",
        "Accept": "application/vnd.github.v3+json"
    }


def create_labels(token, labels_data):
    """Create labels in the repository"""
    headers = get_headers(token)
    url = f"{GITHUB_API_URL}/repos/{REPO_OWNER}/{REPO_NAME}/labels"
    
    created_labels = []
    print("\n📌 Creating labels...")
    
    for label in labels_data:
        response = requests.post(url, headers=headers, json=label)
        
        if response.status_code == 201:
            print(f"  ✓ Created label: {label['name']}")
            created_labels.append(label['name'])
        elif response.status_code == 422:
            print(f"  ℹ Label already exists: {label['name']}")
            created_labels.append(label['name'])
        else:
            print(f"  ✗ Failed to create label {label['name']}: {response.status_code}")
            print(f"    {response.json()}")
    
    return created_labels


def create_milestones(token, milestones_data):
    """Create milestones in the repository"""
    headers = get_headers(token)
    url = f"{GITHUB_API_URL}/repos/{REPO_OWNER}/{REPO_NAME}/milestones"
    
    milestone_map = {}
    print("\n🎯 Creating milestones...")
    
    for idx, milestone in enumerate(milestones_data, start=1):
        response = requests.post(url, headers=headers, json=milestone)
        
        if response.status_code == 201:
            milestone_number = response.json()['number']
            print(f"  ✓ Created milestone: {milestone['title']} (#{milestone_number})")
            milestone_map[idx] = milestone_number
        else:
            print(f"  ✗ Failed to create milestone {milestone['title']}: {response.status_code}")
            print(f"    {response.json()}")
    
    return milestone_map


def get_username_from_assignee(assignee):
    """
    Map assignee names to GitHub usernames.
    Update this function with actual GitHub usernames.
    """
    username_map = {
        "javier": "javier",  # Replace with actual GitHub username
        "mateo": "mateo",    # Replace with actual GitHub username
        "diego": "diego",    # Replace with actual GitHub username
        "adrian": "adrian"   # Replace with actual GitHub username
    }
    return username_map.get(assignee.lower(), assignee)


def create_issues(token, issues_data, milestone_map):
    """Create issues in the repository"""
    headers = get_headers(token)
    url = f"{GITHUB_API_URL}/repos/{REPO_OWNER}/{REPO_NAME}/issues"
    
    created_issues = []
    print("\n📝 Creating issues...")
    
    for idx, issue in enumerate(issues_data, start=1):
        issue_payload = {
            "title": issue["title"],
            "body": issue["body"],
            "labels": issue["labels"]
        }
        
        # Add milestone if it exists in the map
        if issue["milestone"] in milestone_map:
            issue_payload["milestone"] = milestone_map[issue["milestone"]]
        
        # Add assignee if provided (this will fail silently if user doesn't exist)
        if "assignee" in issue:
            username = get_username_from_assignee(issue["assignee"])
            issue_payload["assignees"] = [username]
        
        response = requests.post(url, headers=headers, json=issue_payload)
        
        if response.status_code == 201:
            issue_number = response.json()['number']
            print(f"  ✓ Created issue #{issue_number}: {issue['title']}")
            created_issues.append(issue_number)
        else:
            print(f"  ✗ Failed to create issue: {issue['title']}")
            print(f"    Status: {response.status_code}")
            print(f"    Response: {response.json()}")
    
    return created_issues


def main():
    """Main function to create all GitHub issues"""
    # Get GitHub token from environment variable
    token = os.environ.get("GITHUB_TOKEN")
    
    if not token:
        print("❌ Error: GITHUB_TOKEN environment variable not set")
        print("\nUsage:")
        print("  export GITHUB_TOKEN='your_github_personal_access_token'")
        print("  python create_issues.py")
        print("\nTo create a token, go to:")
        print("  https://github.com/settings/tokens")
        print("  - Select 'repo' scope for full repository access")
        sys.exit(1)
    
    # Load issues data
    print("📖 Loading issues data from issues_data.json...")
    try:
        with open("issues_data.json", "r", encoding="utf-8") as f:
            data = json.load(f)
    except FileNotFoundError:
        print("❌ Error: issues_data.json not found")
        sys.exit(1)
    except json.JSONDecodeError as e:
        print(f"❌ Error: Invalid JSON in issues_data.json: {e}")
        sys.exit(1)
    
    print(f"  ✓ Loaded data for {REPO_OWNER}/{REPO_NAME}")
    print(f"  ✓ Found {len(data['labels'])} labels")
    print(f"  ✓ Found {len(data['milestones'])} milestones")
    print(f"  ✓ Found {len(data['issues'])} issues")
    
    # Create labels
    created_labels = create_labels(token, data["labels"])
    
    # Create milestones
    milestone_map = create_milestones(token, data["milestones"])
    
    # Create issues
    created_issues = create_issues(token, data["issues"], milestone_map)
    
    # Summary
    print("\n" + "="*60)
    print("✅ SUMMARY")
    print("="*60)
    print(f"Labels created/verified: {len(created_labels)}")
    print(f"Milestones created: {len(milestone_map)}")
    print(f"Issues created: {len(created_issues)}")
    print("\n🎉 All done! Check your repository:")
    print(f"   https://github.com/{REPO_OWNER}/{REPO_NAME}/issues")
    print("="*60)


if __name__ == "__main__":
    main()
