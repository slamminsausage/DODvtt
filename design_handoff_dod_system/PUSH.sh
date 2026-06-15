#!/bin/bash
# Push Dead Orbit Decay Design System handoff to GitHub

set -e

REPO_URL="https://github.com/slamminsausage/DODvtt.git"
BRANCH="design/system-handoff"
COMMIT_MSG="Handoff: Dead Orbit Decay Design System (V2 canon, lore + field-codex)"

echo "📦 Preparing design system handoff for DODvtt..."

# Initialize git if needed
if [ ! -d ".git" ]; then
  echo "⚠️  Not a git repo. Run 'git init' and set remote to:"
  echo "   git remote add origin $REPO_URL"
  exit 1
fi

# Ensure we're on the right remote
REMOTE_URL=$(git config --get remote.origin.url || echo "")
if [[ "$REMOTE_URL" != *"DODvtt"* ]]; then
  echo "⚠️  Remote does not point to DODvtt. Set it with:"
  echo "   git remote set-url origin $REPO_URL"
  exit 1
fi

# Create/switch to design branch
if git rev-parse --verify $BRANCH >/dev/null 2>&1; then
  echo "✓ Branch '$BRANCH' exists, checking it out..."
  git checkout $BRANCH
else
  echo "✓ Creating new branch '$BRANCH'..."
  git checkout -b $BRANCH
fi

# Stage the handoff folder
echo "✓ Staging design_handoff_dod_system/..."
git add design_handoff_dod_system/

# Commit
echo "✓ Committing..."
git commit -m "$COMMIT_MSG" || echo "⚠️  Nothing to commit (already up to date)"

# Push
echo "✓ Pushing to origin/$BRANCH..."
git push -u origin $BRANCH

echo ""
echo "✅ Design system handoff pushed to: $REPO_URL"
echo "   Branch: $BRANCH"
echo "   Next: Create a pull request on GitHub to merge into main"
