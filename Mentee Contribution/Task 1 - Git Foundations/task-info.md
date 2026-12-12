# Task 1 – Git Foundations

**Batch:** G1 – Agentic AI  
**Difficulty:** Beginner  
**Assignment type:** Hands-on practical

## Objective

Learn the fundamentals of Git and GitHub by setting up Git locally, forking a repository, cloning your fork, creating a simple HTML file, committing and pushing your changes, and raising a Pull Request (PR).

## Prerequisites

- A GitHub account: [Sign up](https://github.com/signup)
- Git installed on your computer
- A code editor such as [Visual Studio Code](https://code.visualstudio.com/)
- A web browser and internet connection

## Step 1: Install and configure Git locally

Download and install Git from [git-scm.com/downloads](https://git-scm.com/downloads).

Open Git Bash or the terminal in VS Code and verify the installation:

```bash
git --version
```

Configure your Git identity using your own name and GitHub email address (or your GitHub-provided no-reply email address):

```bash
git config --global user.name "Your Full Name"
git config --global user.email "Your GitHub Email"
```

Verify your configuration:

```bash
git config --global user.name
git config --global user.email
```

These settings identify the author of your commits. They do not log you into GitHub.

## Step 2: Fork the original repository

Original repository: [akshara-a/please-dont-hallucinate](https://github.com/akshara-a/please-dont-hallucinate)

1. Log in to GitHub and open the original repository.
2. Click **Fork** in the top-right corner.
3. Select your own GitHub account as the owner.
4. Click **Create fork**.

A fork is your own copy of an existing GitHub repository. You will make changes to your fork, not directly to the original repository.

## Step 3: Clone your fork to your local machine

Open your forked repository under your own GitHub account. Click **Code → HTTPS** and copy the repository URL.

Run the following commands in your terminal. Replace `YOUR_USERNAME` with your actual GitHub username.

```bash
git clone https://github.com/YOUR_USERNAME/please-dont-hallucinate.git
cd please-dont-hallucinate
```

Verify that `origin` points to your own fork:

```bash
git remote -v
```

Open the cloned repository in VS Code:

```bash
code .
```

If the `code` command is unavailable, open the folder manually using **File → Open Folder** in VS Code.

## Step 4: Create a new branch

Create a separate branch for your assignment. Replace `your-name` with your name (use hyphens instead of spaces).

```bash
git switch -c task-1-your-name
```

Example:

```bash
git switch -c task-1-ananya-sharma
```

A branch allows you to work on changes independently without changing the main branch.

## Step 5: Create your personal submission folder

Navigate to the existing [Task 1 - Git Foundations](https://github.com/akshara-a/please-dont-hallucinate/tree/main/Mentee%20Contribution/Task%201%20-%20Git%20Foundations) folder inside the cloned repository.

Create a folder using the following naming convention:

```text
Your Full Name - G1 Agentic AI
```

For example, if your name is Ananya Sharma:

```bash
cd "Mentee Contribution\Task 1 - Git Foundations"
mkdir "Ananya Sharma - G1 Agentic AI"
cd "Ananya Sharma - G1 Agentic AI"
```

Replace the example name with your own full name. Do not create another `Task 1 - Git Foundations` folder.

Your submission should follow this structure:

```text
please-dont-hallucinate/
└── Task 1 - Git Foundations/
    ├── task-info.md
    └── Ananya Sharma - G1 Agentic AI/
        └── demo.html
```

## Step 6: Create a demo HTML file

Inside your personal folder, create a file named `demo.html` using VS Code.

Add the following HTML code:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>My First Git Assignment</title>
</head>
<body>
    <h1>Hello, World!</h1>
    <p>My name is Ananya Sharma.</p>
    <p>I am part of G1 - Agentic AI.</p>
    <p>This is my first GitHub contribution!</p>
</body>
</html>
```

Replace the example name with your own name. Save the file and open it in your browser to verify that it works.

**Expected output:**

> # Hello, World!
>
> My name is Ananya Sharma.
>
> I am part of G1 - Agentic AI.
>
> This is my first GitHub contribution!

## Step 7: Stage and commit your changes

From inside your personal submission folder, check the status of your changes:

```bash
git status
```

Stage only your HTML file:

```bash
git add demo.html
```

Review the staged changes:

```bash
git diff --cached
```

Commit your changes with a meaningful commit message. Replace `Your Name` with your actual name.

```bash
git commit -m "Add Git Foundations assignment - Your Name"
```

Verify your commit:

```bash
git log --oneline -5
```

## Step 8: Push your changes to GitHub

Push your branch to your own fork. Use the same branch name you created in Step 4.

```bash
git push -u origin task-1-your-name
```

If prompted to authenticate, follow the GitHub sign-in instructions. GitHub does not accept account passwords for Git operations over HTTPS.

Open your fork on GitHub, select your assignment branch, and verify that your personal folder and `demo.html` are present.

## Step 9: Raise a Pull Request

1. Open your forked repository on GitHub.
2. Click **Compare & pull request**. If it is not visible, open **Pull requests → New pull request** and use **compare across forks** if needed.
3. Verify the following settings:

| Setting | Value |
| --- | --- |
| Base repository | `akshara-a/please-dont-hallucinate` |
| Base branch | `main` |
| Head repository | Your forked repository |
| Compare branch | `task-1-your-name` |

**PR title:**

```text
Task 1 - Git Foundations - Your Full Name - G1 Agentic AI
```

**PR description:**

```text
Name: Your Full Name
Batch: G1 - Agentic AI
Assignment: Task 1 - Git Foundations

I have configured Git locally, forked and cloned the repository,
created my personal folder, and added a working demo.html file.
```

Review the changed files to make sure the PR contains only your assignment. Click **Create pull request**.

Do not merge or close your Pull Request yourself. Your mentor will review it.

## Git workflow at a glance

```mermaid
flowchart TD
    A[Original GitHub repository] --> B[Fork to your GitHub account]
    B --> C[Clone to your local machine]
    C --> D[Create a new branch]
    D --> E[Create personal folder and demo.html]
    E --> F[Stage and commit changes]
    F --> G[Push branch to your fork]
    G --> H[Raise Pull Request to original repository]
    H --> I[Mentor review]
```

## Git command reference

| Command | Purpose |
| --- | --- |
| `git --version` | Verify Git installation |
| `git config` | Configure your Git identity |
| `git clone` | Copy a remote repository locally |
| `git remote -v` | View remote repository URLs |
| `git switch -c` | Create and switch to a new branch |
| `git status` | Check changed and staged files |
| `git add` | Stage selected changes |
| `git commit` | Record a snapshot of staged changes locally |
| `git log` | View commit history |
| `git push` | Upload local commits to a remote repository |

## Submission checklist

- [ ] Installed and configured Git locally.
- [ ] Forked the original repository to my own GitHub account.
- [ ] Cloned my own fork to my local machine.
- [ ] Created a separate assignment branch.
- [ ] Created my folder inside `Mentee Contribution/Task 1 - Git Foundations` using `Your Full Name - G1 Agentic AI`.
- [ ] Created `demo.html` with a Hello message and my name.
- [ ] Opened the HTML file in a browser and verified the output.
- [ ] Staged and committed my changes with a meaningful message.
- [ ] Pushed my branch to my own fork.
- [ ] Raised a Pull Request against the original repository's `main` branch.
- [ ] Submitted my Pull Request link to the mentor.

## Evaluation criteria

| Criteria | Marks |
| --- | ---: |
| Git installation and configuration | 10 |
| Forking and cloning | 15 |
| Branch creation | 10 |
| Correct folder structure and naming | 15 |
| Working HTML file | 20 |
| Meaningful commit message | 10 |
| Successful Pull Request submission | 20 |
| **Total** | **100** |

## Assignment rules

- Complete the assignment individually.
- Perform Git operations locally using the terminal. Do not upload the HTML file directly through the GitHub website.
- Do not modify `task-info.md` or other mentees' files.
- Do not commit passwords, tokens, credentials, or unrelated files.
- Follow the specified folder naming convention.
- Understand each command before executing it.
- Submit your Pull Request URL as proof of completion.

**Happy coding, G1 – Agentic AI! Welcome to your first GitHub contribution.**
