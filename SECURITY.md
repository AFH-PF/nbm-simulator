# Security policy

## Reporting a vulnerability

Please do not report security problems in a public issue or pull request.

Use GitHub's private vulnerability reporting: [report a vulnerability privately](https://github.com/AFH-PF/nbm-simulator/security/advisories/new). You can also get there from the repository's **Security** tab. Describe the problem, how to reproduce it, and which commit or version you tested.

The project is maintained by one person. We aim to acknowledge a report within 14 days, and will credit the reporter in the fix unless they prefer otherwise.

## Supported versions

Until version 1.0 is released, only the `main` branch is supported. After that, the latest release is supported.

## Scope

The NBM Simulator runs entirely in the browser, with no server, accounts or tracking. Reports of particular interest include:

- script injection through imported spreadsheets, CSV files or Study files
- any network request that sends a user's data off their device
- weaknesses in the GitHub Actions workflows or the release process
- personal or private material committed to the repository by mistake
