# Push to GitHub - Step by Step Guide

## Prerequisites

1. **Install Git for Windows**
   - Download: https://git-scm.com/download/win
   - Run installer and complete setup
   - Restart PowerShell after installation

2. **Have GitHub Account**
   - Go to https://github.com
   - Create account if you don't have one

3. **Create Personal Access Token**
   - GitHub Settings → Developer settings → Personal access tokens
   - Generate new token (classic or fine-grained)
   - Grant `repo` scope (full control of private repositories)
   - Copy token (you'll use it as password)

## Setup Steps

### Step 1: Create Repository on GitHub

1. Go to https://github.com/new
2. Enter repository name: `mpesa-express-mcp` (or your preferred name)
3. Description: `Secure MPESA Express MCP server on Google Cloud Run with Apigee integration`
4. Choose: **Private** (recommended for credentials)
5. Click **Create repository**

### Step 2: Initialize Git in Your Project

```powershell
cd c:\Users\Administrator\Desktop\decode

# Initialize Git repository
git init

# Configure Git with your name and email
git config user.name "Your Name"
git config user.email "your-email@example.com"

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: MPESA Express MCP server Lab 1"
```

### Step 3: Connect to GitHub

```powershell
# Add GitHub as remote (replace USERNAME with your GitHub username)
git remote add origin https://github.com/USERNAME/mpesa-express-mcp.git

# Verify remote
git remote -v
```

### Step 4: Push to GitHub

```powershell
# Push to main branch
git branch -M main
git push -u origin main

# When prompted for password, use your Personal Access Token
# Username: your-github-username
# Password: ghp_xxxxxxxxxxxxxx (your token)
```

## Complete Commands (Copy & Paste)

```powershell
cd c:\Users\Administrator\Desktop\decode

# Initialize and commit
git init
git config user.name "Your Name"
git config user.email "your-email@example.com"
git add .
git commit -m "Initial commit: MPESA Express MCP server Lab 1"

# Add GitHub remote (replace USERNAME)
git remote add origin https://github.com/USERNAME/mpesa-express-mcp.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## If Git is Not Installed

**Install Git for Windows:**

```powershell
# Option 1: Using Winget (if available)
winget install Git.Git

# Option 2: Using Chocolatey (if installed)
choco install git

# Option 3: Download and Install Manually
# https://git-scm.com/download/win
```

After installation, **restart PowerShell** and try again.

## Troubleshooting

### "git: The term is not recognized"

**Solution**: Git is not installed or PowerShell needs restart
- Download from: https://git-scm.com/download/win
- Restart PowerShell after installation

### "fatal: not a git repository"

**Solution**: You're not in the project directory
```powershell
cd c:\Users\Administrator\Desktop\decode
git status
```

### "remote: Permission denied"

**Solutions**:
1. Verify token has `repo` scope
2. Check username is correct
3. Generate new token and try again

### "fatal: unable to access - The requested URL returned error: 403"

**Solutions**:
1. Verify Personal Access Token is correct
2. Ensure it has `repo` scope
3. Check GitHub username in URL

### "Please tell me who you are"

**Solution**: Configure Git user
```powershell
git config user.name "Your Name"
git config user.email "your-email@example.com"
```

## Store Credentials for Future Pushes

**Option 1: Credential Manager (Recommended)**

```powershell
# Configure Git to use Windows Credential Manager
git config --global credential.helper manager-core

# After first successful push, credentials are stored
```

**Option 2: Store Credentials in Git Config**

```powershell
# WARNING: This stores credentials in plain text
git config --global credential.helper store

# Use this only on secure personal devices
```

## After Pushing to GitHub

1. ✅ Go to your repository: https://github.com/USERNAME/mpesa-express-mcp
2. ✅ Verify all files are there
3. ✅ Check that `.env` is NOT included (should be .gitignored)
4. ✅ Share the repository URL with your team

## Future Pushes

After the initial setup, pushing updates is simple:

```powershell
cd c:\Users\Administrator\Desktop\decode

# Stage changes
git add .

# Commit with message
git commit -m "Your commit message"

# Push to GitHub
git push
```

## GitHub Actions - Automatic Cloud Run Deployment

After pushing to GitHub, you can set up automatic deployment:

1. **Add GitHub Secrets**
   - Go to Repository Settings → Secrets and variables → Actions
   - Add these secrets:
     - `WIF_PROVIDER` - (get from GCP)
     - `WIF_SERVICE_ACCOUNT` - (get from GCP)

2. **Enable GitHub Actions**
   - Actions tab → Enable Actions
   - Workflow `.github/workflows/deploy.yml` will run on push

3. **Automatic Deployment**
   - Every push to main → Builds and deploys to Cloud Run

## Project Structure in GitHub

```
mpesa-express-mcp/
├── src/                    # TypeScript source code
├── deploy/                 # Deployment scripts
├── apigee/                 # Apigee proxy
├── .github/
│   └── workflows/
│       └── deploy.yml     # CI/CD pipeline
├── .env.example           # DO NOT commit .env
├── Dockerfile             # Container image
├── package.json           # Dependencies
├── README.md              # Documentation
├── DEPLOY.md              # Deployment guide
├── SECURITY.md            # Security guidelines
└── .gitignore             # Ignore sensitive files
```

## What's NOT Pushed (Protected by .gitignore)

```
.env                 # Your credentials
node_modules/        # Dependencies (regenerated)
dist/                # Build output
.DS_Store            # OS files
*.log                # Log files
coverage/            # Test coverage
```

## Verify Your Push Succeeded

```powershell
# Check remote URL
git remote -v

# Check last commit pushed
git log --oneline -5

# Check current branch
git branch -a

# Check status
git status
```

## Team Collaboration Setup

After pushing to GitHub, team members can:

```powershell
# Clone the repository
git clone https://github.com/USERNAME/mpesa-express-mcp.git

# Navigate to project
cd mpesa-express-mcp

# Install dependencies
npm install

# Create .env from example
cp .env.example .env
# Edit .env with their own credentials

# Start working
npm run dev
```

## Next Steps

1. ✅ Push code to GitHub
2. ✅ Share repository URL with team
3. ✅ Configure GitHub Secrets for CI/CD (optional)
4. ✅ Deploy to Google Cloud (when ready)
5. ✅ Proceed to Lab 2

---

**Need Help?**
- [GitHub Getting Started](https://docs.github.com/en/get-started)
- [Git Documentation](https://git-scm.com/doc)
- [Personal Access Tokens](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/creating-a-personal-access-token)
