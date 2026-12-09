# Release Process

The release workflow is automated using **GitHub Actions** and **semantic-release**. The steps are:

1. **Feature Development** – Developers work on feature branches and merge into `main` via pull requests.
2. **Commit Message Discipline** – All commits must follow the Conventional Commits format. This drives version calculation.
3. **Pull Request Merge** – When a PR is merged into `main`, the `release.yml` workflow triggers.
4. **Automated Release** – `semantic-release` analyses the commit history, determines the next version, updates `CHANGELOG.md`, creates a Git tag, and publishes a GitHub Release.
5. **Approval Gates** – The workflow includes a manual `approval` step for production releases (optional). This can be configured in the workflow file.

## Gates & Approvals

- **Pre‑Release Validation** – Unit tests and integration tests must pass before the release job proceeds.
- **Manual Approval** – For major releases, a `workflow_dispatch` approval is required.

## Post‑Release

- Deploy artifacts to the production environment.
- Notify the team via Slack (configured in the workflow).

Refer to `.github/workflows/release.yml` for the exact CI configuration.
