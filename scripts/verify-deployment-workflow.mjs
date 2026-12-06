import { access, readFile, readdir } from "node:fs/promises";
import { constants } from "node:fs";

const root = new URL("../", import.meta.url);
const workflowDir = new URL(".github/workflows/", root);
const canonicalGuide = await readFile(new URL("docs/deployment-source.md", root), "utf8");
const ciWorkflow = await readFile(new URL(".github/workflows/agent-exchange.yml", root), "utf8");
const archivedWorkflow = await readFile(new URL("docs/retired/agent-exchange-deploy.yml.disabled", root), "utf8");
const deploymentPolicy = JSON.parse(await readFile(new URL("infra/iam/agent-exchange-github-oidc-policy.json", root), "utf8"));
const activeWorkflows = await readdir(workflowDir);

if (activeWorkflows.some((name) => /deploy/i.test(name) && /agent.exchange/i.test(name))) {
  throw new Error("the standalone Agent Exchange repository must not contain a production deployment workflow");
}

try {
  await access(new URL(".github/workflows/agent-exchange-deploy.yml", root), constants.F_OK);
  throw new Error("the standalone production deployment workflow is still active");
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

for (const fragment of [
  "PDAO-Wallet",
  "services/agent-exchange",
  ".github/workflows/agent-exchange-production.yml",
  "only production deployment source",
]) {
  if (!canonicalGuide.includes(fragment)) {
    throw new Error(`deployment source documentation is missing: ${fragment}`);
  }
}

if (!ciWorkflow.includes("npm run verify:deployment-workflow")) {
  throw new Error("the standalone CI workflow must enforce the deployment-source boundary");
}
if (!archivedWorkflow.includes("name: Deploy Agent Exchange")) {
  throw new Error("the retired workflow archive is missing or does not look like the former workflow");
}

if (deploymentPolicy.RoleName !== "PrivateDAOAgentExchange-GitHubOIDCDeploy"
  || deploymentPolicy.PolicyName !== "AgentExchangeLambdaDeploy") {
  throw new Error("the reviewed Virginia deployment policy identity changed");
}
const policyText = JSON.stringify(deploymentPolicy.PolicyDocument);
if (policyText.includes("eu-north-1") || policyText.includes("PrivateDAOAgentExchange-Function-N2zgpQmMN41S")) {
  throw new Error("the deployment role policy still authorizes retired Stockholm resources");
}
for (const action of [
  "events:DescribeRule",
  "events:ListTargetsByRule",
  "events:RemoveTargets",
  "events:DeleteRule",
  "lambda:RemovePermission",
]) {
  if (!policyText.includes(action)) throw new Error(`the Virginia deploy policy cannot roll back: missing ${action}`);
}

console.log("Deployment source verification: PASS (standalone deployment disabled; Wallet monorepo is canonical)");
