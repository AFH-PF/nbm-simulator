# Contributing

Thank you for helping with Cogrips-NBM, a simulator of J. H. Østmoe’s National Budgeting Model. Please read the [Code of Conduct](CODE_OF_CONDUCT.md) first. Report security problems as described in [SECURITY.md](SECURITY.md), not in an issue.

## Workflow

1. Open an issue first for anything larger than a small fix.
2. Create a branch from `main`. All changes go through a pull request; nobody pushes to `main` directly.
3. Run `npm ci` once, then `node --run test` and `node --run lint` (Node.js 22.13 or later). The only packages installed are for linting; the app itself has no dependencies.
4. Open a pull request that says what changed, why, and how you checked it. The maintainer reviews every pull request before it is merged.

## Rules

The project rules are in [CLAUDE.md](CLAUDE.md) and apply to people as well as AI assistants. In short:

- The core is exactly the workbook formulas. Anything else is a labelled plug-in.
- User-facing text goes in the language files.
- No server, no tracking, and no new dependency without the maintainer's agreement.
- Never commit `sources/samgrip2.doc` (see [sources/README.md](sources/README.md)), secrets or personal data.

## AI-assisted contributions

They are welcome. Say in the pull request which tool you used. You are responsible for reading, understanding and testing what you submit.

## License

Contributions are licensed under the GNU AGPL v3, the license of the project.
