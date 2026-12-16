# ShipSense AI

**AI Release Readiness & Risk Dashboard for Jira Service Management**

ShipSense AI helps software teams review Jira release scope, identify common delivery risks, and get actionable recommendations before a release.

## Overview

ShipSense AI is an Atlassian Forge app that connects to Jira Service Management and analyses issues associated with a selected project release.

It provides a release readiness score, detected risks, recommendations, and a Jira issue overview in one dashboard.

## Features

- **Release selector:** Choose a Jira project release.
- **Release issue analysis:** Fetch issues associated with the selected release.
- **Readiness score:** Calculate a score from configured risk rules.
- **Risk detection:**
  - Issues waiting for support.
  - Issues without an assigned owner.
  - High-priority and critical issues.
- **Recommendations:** Display suggested follow-up actions.
- **Jira overview:** View recent issues, status, priority, assignee, and issue type.
- **Error handling:** Display API and loading errors in the interface.

## How It Works

1. The app retrieves project versions from Jira.
2. A user selects a release.
3. The backend fetches issues linked to that release.
4. The risk analysis module evaluates issue status, assignment, and priority.
5. The dashboard displays the readiness score, risks, and recommendations.

## Technology Stack

- Atlassian Forge
- Jira REST API
- JavaScript
- React
- @forge/resolver
- @forge/api
- @forge/bridge

## Architecture

- `manifest.yml` — Forge app configuration and permissions.
- `src/index.js` — Backend resolvers and Jira API requests.
- `static/hello-world/src/App.js` — React dashboard.
- `static/hello-world/src/riskAnalysis.js` — Rule-based release risk analysis.

## Setup

### Requirements

- Node.js compatible with the Forge runtime.
- npm
- Atlassian account and Jira Service Management site.
- Atlassian Forge CLI.

### Installation

Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ShipSense-AI
```

Install backend dependencies:

```bash
npm install
```

Install frontend dependencies:

```bash
cd static/hello-world
npm install
```

Build the frontend:

```bash
npm run build
```

Return to the project root:

```bash
cd ../..
```

Log in to Forge:

```bash
forge login
```

Deploy to your development environment:

```bash
forge deploy -e development
```

Install the app on your Atlassian site using Forge CLI:

```bash
forge install -e development
```

Follow the CLI prompts to select the appropriate site and product.

## Configuration

The current implementation uses Jira project key `SA`.

Update the project key in `src/index.js` if you want to use another Jira project.

The Forge manifest currently requests:

- `read:jira-work`
- `read:servicedesk-request`

## Risk Scoring

The current readiness score is a rule-based estimate.

Configured deductions:

- Waiting-for-support issues: up to 35 points.
- Unassigned issues: up to 25 points.
- High-priority issues: up to 30 points.

The score starts at 100 and cannot fall below 0.

## Current Limitations

- Risk analysis uses deterministic rules, not an AI model.
- Rovo integration is not currently implemented.
- Release issue retrieval is limited to the first 100 results.
- The Jira project key is currently configured as `SA`.
- The readiness score is an estimate and does not guarantee production readiness.

## Project Status

Core release selection, Jira issue retrieval, rule-based risk analysis, and dashboard reporting are implemented.

## Disclaimer

ShipSense AI is a release-assessment aid. Teams should perform their own testing, security reviews, and release validation before deploying software.

## License

To be determined.
