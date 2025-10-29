<#
Creates a demo issue from .github/ISSUE_DEMOS and auto-closes it by creating an empty commit
that references the issue, opening a PR and merging it. Run this locally where `gh` is
installed and authenticated.

Usage:
  powershell -ExecutionPolicy Bypass -File .github\scripts\create_and_close_demo_issue.ps1

#>

Set-StrictMode -Version Latest

function Abort($msg){ Write-Host $msg -ForegroundColor Red; exit 1 }

# check gh
if (-not (Get-Command gh -ErrorAction SilentlyContinue)){
    Abort "gh CLI not found. Install it first: https://github.com/cli/cli#installation"
}

# ensure we're in the nested project folder (where package.json and .github live)
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $scriptDir\..\..

Write-Host "Working directory: $(Get-Location)"

# ensure git branch
git fetch origin
try { git checkout development } catch { Abort "Failed to checkout 'development'. Ensure it exists locally or remotely." }
git pull origin development

$issueFile = ".github/ISSUE_DEMOS/bug-docker-start-missing.md"
if (-not (Test-Path $issueFile)) { Abort "Demo issue file not found: $issueFile" }

Write-Host "Creating issue from $issueFile..."
$issueNumber = gh issue create --title "Sample: Docker start script missing" --body-file $issueFile --label bug,triage --json number -q .number
if (-not $issueNumber) { Abort "Failed to create issue via gh." }

Write-Host "Created issue #$issueNumber"

$branch = "fix/demo-add-start-script"
Write-Host "Creating branch $branch and an empty commit referencing the issue..."
git checkout -b $branch
git commit --allow-empty -m "chore: add start script (fixes #$issueNumber)"
git push -u origin $branch

Write-Host "Opening PR..."
$prUrl = gh pr create --title "Fix: add start script" --body "Fixes #$issueNumber" --head $branch --base development --web
if ($prUrl) { Write-Host "PR opened (browser): $prUrl" }
else { Write-Host "PR created. Proceeding to merge via CLI..."; gh pr merge --merge --delete-branch --subject "Merge $branch" --body "Auto-merged fix for #$issueNumber" }

Write-Host "Done. Issue #$issueNumber should be closed once the PR is merged."
