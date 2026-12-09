# Developer Experience Guide

This guide provides shortcuts, workflows, and tips to help you be productive while working on the AEIP Benchmark SaaS project.

## Common Commands

- **Setup the project**: `./scripts/setup.sh`
- **Start all services**: `./scripts/dev.sh` (or `npm run dev`)
- **Reset the development database**: `./scripts/db-reset.sh`
- **Run tests**: `npm test`
- **Lint and type‑check**: `npm run lint && npm run typecheck`

## Git Hooks

We use **Husky** to enforce quality checks before commits:
- `pre-commit` runs **lint‑staged** to lint only staged files.
- `commit-msg` validates Conventional Commits format.

## Code Formatting

- Run `npm run format` to automatically format code with Prettier.
- Linting is configured via ESLint; fix issues with `npm run lint -- --fix`.

## Tips

- Use the VS Code workspace settings provided in `.vscode/settings.json` for consistent formatting.
- When adding new scripts, ensure they are executable (`chmod +x script.sh`).
- Keep the `.env.example` up‑to‑date; it serves as the source of truth for required environment variables.

Happy coding!
