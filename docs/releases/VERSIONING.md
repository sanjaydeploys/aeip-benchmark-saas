# Versioning Strategy

We use **Semantic Versioning 2.0.0** for all releases.

- **MAJOR** version when we make incompatible API changes.
- **MINOR** version when we add functionality in a backwards‑compatible manner.
- **PATCH** version for backwards‑compatible bug fixes.

The version is automatically determined by **semantic-release** based on commit messages following the Conventional Commits specification.

## Release Types

| Commit Type | Effect on Version |
|-------------|-------------------|
| feat        | MINOR increment   |
| fix         | PATCH increment   |
| BREAKING CHANGE or `!` in type| MAJOR increment |
| docs, style, refactor, perf, test | No version bump |

All releases are tagged with a `v` prefix (e.g., `v1.2.3`).
