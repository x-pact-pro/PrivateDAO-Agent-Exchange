# Production deployment source

The `PDAO-Wallet` monorepo is the only production deployment source for Agent
Exchange. Its reviewed service code lives in `services/agent-exchange`, and
its gated workflow is `.github/workflows/agent-exchange-production.yml`.

This standalone repository is for Agent Exchange development, verification,
and documentation. Its CI must not publish Lambda versions or change API
Gateway integrations. The retired workflow is kept at
`docs/retired/agent-exchange-deploy.yml.disabled` for history only; files
outside `.github/workflows` are not executable GitHub Actions workflows.

Production changes must be reviewed and merged into `PDAO-Wallet` first. Use
that repository's successful CI and its production approval gate. Do not add a
second deployment workflow here, even if it targets the same Lambda or API.
