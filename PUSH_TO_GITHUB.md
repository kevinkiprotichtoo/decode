# Push to GitHub: kevinkiprotichtoo/decode

## ⚡ Quick Setup

### Step 1: Install Git

**Download and Install:**
1. Go to: https://git-scm.com/download/win
2. Download Git for Windows
3. Run the installer (accept all defaults)
4. **IMPORTANT: Restart PowerShell after installation**

### Step 2: After Installing Git, Run These Commands

Open PowerShell and paste this entire block:

```powershell
cd c:\Users\Administrator\Desktop\decode

# Initialize Git
git init

# Configure Git
git config user.name "DECODE Lab"
git config user.email "lab@decode.builders"

# Add all files
git add .

# Create first commit
git commit -m "Initial commit: MPESA Express MCP Server Lab 1 - Production Ready"

# Add your GitHub repository as remote
git remote add origin https://github.com/kevinkiprotichtoo/decode.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### Step 3: GitHub Authentication

When `git push` asks for credentials:
- **Username:** `kevinkiprotichtoo`
- **Password:** Use a GitHub Personal Access Token (or your password)

**To create a Personal Access Token:**
1. Go to https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Give it a name: "DECODE Lab Push"
4. Select scopes:
   - ✅ `repo` (Full control of private repositories)
5. Click "Generate token"
6. Copy the token (you'll only see it once!)
7. Use it as the password when git asks

---

## 📋 Step-by-Step with Explanations

### Step 1: Install Git for Windows

```
Download: https://git-scm.com/download/win
```

- Accept all default options during installation
- After installation completes, **close and reopen PowerShell**
- Verify installation:
  ```powershell
  git --version
  ```
  Should show: `git version 2.x.x.windows.1`

### Step 2: Navigate to Your Project

```powershell
cd c:\Users\Administrator\Desktop\decode
```

Verify you're in the right place:
```powershell
ls     # Should show: src/, deploy/, Dockerfile, package.json, etc.
```

### Step 3: Initialize Git Repository

```powershell
git init
```

Output: `Initialized empty Git repository in C:\Users\Administrator\Desktop\decode\.git`

### Step 4: Configure Git User Info

```powershell
git config user.name "DECODE Lab"
git config user.email "lab@decode.builders"
```

### Step 5: Stage All Files

```powershell
git add .
```

Check what will be committed:
```powershell
git status
```

### Step 6: Create First Commit

```powershell
git commit -m "Initial commit: MPESA Express MCP Server Lab 1 - Production Ready"
```

### Step 7: Connect to Your GitHub Repository

```powershell
git remote add origin https://github.com/kevinkiprotichtoo/decode.git
```

Verify it's set:
```powershell
git remote -v
```

Should show:
```
origin  https://github.com/kevinkiprotichtoo/decode.git (fetch)
origin  https://github.com/kevinkiprotichtoo/decode.git (push)
```

### Step 8: Set Main Branch and Push

```powershell
git branch -M main
git push -u origin main
```

**First time push will ask for authentication:**
- Username: `kevinkiprotichtoo`
- Password: Your Personal Access Token

### Step 9: Verify on GitHub

After successful push:
1. Go to https://github.com/kevinkiprotichtoo/decode
2. You should see all your files!
3. Verify `.env` is NOT included (protected by .gitignore)

---

## 🎯 All Commands at Once (Copy & Paste)

After installing and restarting PowerShell:

```powershell
cd c:\Users\Administrator\Desktop\decode; git init; git config user.name "DECODE Lab"; git config user.email "lab@decode.builders"; git add .; git commit -m "Initial commit: MPESA Express MCP Server Lab 1 - Production Ready"; git remote add origin https://github.com/kevinkiprotichtoo/decode.git; git branch -M main; git push -u origin main
```

---

## 🔑 GitHub Personal Access Token

### How to Create One:

1. Go to: https://github.com/settings/tokens
2. Click **"Generate new token"** → **"Generate new token (classic)"**
3. Fill in:
   - **Note:** `DECODE Lab Push`
   - **Expiration:** 90 days (or as preferred)
   - **Scopes:** Check `repo` (Full control of private repositories)
4. Click **"Generate token"**
5. **COPY the token immediately** (you won't see it again!)
6. Use this token as your password when git asks

### First Push Flow:

```
git push -u origin main
[Git will ask:]

Username for 'https://github.com': kevinkiprotichtoo
Password for 'https://kevinkiprotichtoo@github.com': [paste your token here]

[Then will show:]
Enumerating objects: X, done.
Counting objects: [...]
Compressing objects: 100%
Writing objects: 100%
remote: Resolving deltas: 100%
...
To https://github.com/kevinkiprotichtoo/decode.git
 * [new branch]      main -> main
Branch 'main' set up to track remote branch 'main' from 'origin'.
```

---

## ✅ What Gets Pushed

### ✅ WILL be pushed:
- ✅ All source code (`src/`)
- ✅ Documentation (`README.md`, `DEPLOY.md`, etc.)
- ✅ Configuration (`package.json`, `tsconfig.json`)
- ✅ Docker setup (`Dockerfile`)
- ✅ Deployment scripts (`deploy/`)
- ✅ Apigee config (`apigee/`)
- ✅ CI/CD workflows (`.github/workflows/`)

### ❌ WILL NOT be pushed (protected by .gitignore):
- ❌ `.env` (your credentials) ✅ **SAFE**
- ❌ `node_modules/` (regenerated)
- ❌ `dist/` (build output)
- ❌ `.DS_Store` (OS files)
- ❌ `*.log` (log files)

---

## 📊 Repository Structure on GitHub

After push, you'll see:

```
kevinkiprotichtoo/decode/
├── .github/
│   ├── copilot-instructions.md
│   └── workflows/
│       └── deploy.yml
├── src/                    # Source code
│   ├── config/
│   ├── mcp/
│   ├── services/
│   ├── middleware/
│   ├── utils/
│   └── types/
├── deploy/                 # Deployment scripts
├── apigee/                 # API Gateway config
├── .env.example            # Template (NOT .env)
├── Dockerfile              # Container image
├── package.json            # Dependencies
├── README.md               # Main docs
├── QUICKSTART.md
├── DEPLOY.md
├── SECURITY.md
├── CHECKLIST.md
└── (more docs...)
```

---

## 🔄 Future Pushes (After Initial Setup)

Once initialized, pushing updates is easy:

```powershell
cd c:\Users\Administrator\Desktop\decode

# Make some changes...

# Stage changes
git add .

# Commit
git commit -m "Update: Your change description"

# Push to GitHub
git push
```

---

## 🆘 Troubleshooting

### Error: "git: The term is not recognized"
**Solution:** Install Git and restart PowerShell
- https://git-scm.com/download/win
- Close and reopen PowerShell

### Error: "fatal: not a git repository"
**Solution:** You're not in the project directory
```powershell
cd c:\Users\Administrator\Desktop\decode
git status
```

### Error: "fatal: could not read Username for 'https://github.com'"
**Solution:** Git credential manager not configured
- Try: `git config --global credential.helper manager-core`
- Or use Personal Access Token as password

### Error: "remote origin already exists"
**Solution:** Remove and re-add the remote
```powershell
git remote remove origin
git remote add origin https://github.com/kevinkiprotichtoo/decode.git
```

### Error: "Please tell me who you are"
**Solution:** Configure Git user
```powershell
git config user.name "DECODE Lab"
git config user.email "lab@decode.builders"
git commit -m "message"
```

### Auth Success but Push Fails (403 Forbidden)
**Solutions:**
1. Token doesn't have `repo` scope → Generate new one
2. Token expired → Generate new one
3. Wrong username → Check it's `kevinkiprotichtoo`

---

## 📱 Check Progress

### After Push Succeeds:

```powershell
# Verify commits
git log --oneline

# Check remote
git remote -v

# Current status
git status
```

Should show:
```
On branch main
Your branch is up to date with 'origin/main'.

nothing to commit, working tree clean
```

### On GitHub:

1. Visit: https://github.com/kevinkiprotichtoo/decode
2. Verify files are there
3. Check commits: Click on commits icon
4. Should see: "Initial commit: MPESA Express MCP Server Lab 1 - Production Ready"

---

## 🎓 What's Next

### After Successful Push:

✅ Code backed up on GitHub  
✅ Ready for collaboration  
✅ CI/CD workflows can be enabled  
✅ Others can clone and contribute  

### Next Steps:

1. **Verify on GitHub** - Visit your repository
2. **Enable GitHub Actions** - For automatic Cloud Run deployment
3. **Add Collaborators** - If working as a team
4. **Deploy to Cloud Run** - Using deploy scripts or Cloud Build
5. **Proceed to Lab 2** - Build the ADK agent

---

## 💡 Git Commands Reference

```powershell
# Check setup
git config --list                          # View all git config
git remote -v                              # View remote URLs
git status                                 # Current status
git log --oneline                          # View commits
git branch -a                              # View branches

# Push updates (after initial setup)
git add .                                  # Stage all changes
git commit -m "message"                    # Create commit
git push                                   # Push to GitHub

# Other useful commands
git pull                                   # Fetch and merge
git clone <url>                           # Clone repository
git fetch                                  # Update from remote
```

---

## 🚀 You're Ready!

1. ✅ Install Git for Windows
2. ✅ Restart PowerShell
3. ✅ Copy the commands from "All Commands at Once"
4. ✅ Use your Personal Access Token when prompted
5. ✅ Verify on GitHub

**That's it! Your code is on GitHub!**

---

**Need help?**
- Git Docs: https://git-scm.com/doc
- GitHub Help: https://docs.github.com/en
- Ask in issues on your repo!
