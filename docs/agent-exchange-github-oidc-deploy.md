# Agent Exchange production deployment

Production deployment from this standalone repository has been retired. The
old workflow is archived at
[`docs/retired/agent-exchange-deploy.yml.disabled`](retired/agent-exchange-deploy.yml.disabled)
and is not an active GitHub Actions workflow.

The PDAO Wallet monorepo is now the only production deployment source:

- Service source: `services/agent-exchange`
- Gated workflow: `.github/workflows/agent-exchange-production.yml`
- Deployment target: Virginia (`us-east-1`) Agent Exchange Lambda and its
  verified API Gateway mappings

Make production changes in the monorepo, pass its CI, and use its production
approval gate. Do not recreate deployment credentials or a deployment
workflow in this repository. See [deployment-source.md](deployment-source.md).
