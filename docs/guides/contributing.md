# Contributing to AEIP Benchmark SaaS

Thank you for your interest in contributing! We welcome contributions of all kinds – bug fixes, new features, documentation improvements, and more.

## Development Workflow

1. **Fork the repository** and clone your fork.
2. **Create a feature branch** from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
3. **Make your changes**. Follow the coding standards outlined below.
4. **Run tests** to ensure nothing is broken:
   ```bash
   pytest tests/          # backend
   npm run test          # frontend
   ```
5. **Commit** with a conventional commit message, e.g., `feat(ui): add dark mode toggle`.
6. **Push** to your fork and open a Pull Request against the `main` branch.

## Pull Request Process

- **Title**: Use conventional commits format.
- **Description**: Explain *what* changed, *why* it was needed, and *how* it was tested.
- **Labels**: Add appropriate labels (e.g., `enhancement`, `bug`, `documentation`).
- **Review**: At least one maintainer must approve before merging.

## Code Standards

- **Python**: Follow PEP 8, use type hints, and run `black` and `ruff` before committing.
- **TypeScript/JavaScript**: Use `eslint` with the project's configuration, format with `prettier`.
- **Documentation**: Markdown files should be linted with `markdownlint`.
- **Testing**: Provide unit tests for new logic. Aim for >80% coverage.

## Local Development Setup

Refer to the [Getting Started guide](getting-started.md) for detailed setup instructions.

## Reporting Issues

If you encounter a bug or have a feature request, open an issue with:
- A clear title.
- Steps to reproduce (for bugs).
- Expected vs. actual behavior.
- Any relevant logs or screenshots.

We appreciate your contributions and look forward to collaborating with you!
