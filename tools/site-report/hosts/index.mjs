// One entry point per host type. Each returns errors and deploys in the same shape:
//   error:  { id, ts, host, level, status, method, path, message }
//   deploy: { id, host, createdAt, state, commit }
import * as vercel from "./vercel.mjs";
import * as aws from "./aws.mjs";
import * as render from "./render.mjs";

const adapters = {
  vercel: { errors: vercel.errors, deploys: vercel.deploys },
  "aws-cloudwatch": { errors: aws.cloudwatchErrors },
  "aws-ssm": { errors: aws.ssmErrors },
  render: { errors: render.errors, deploys: render.deploys },
};

export async function hostErrors(host, range, repo) {
  const adapter = adapters[host.type];
  if (!adapter) throw new Error(`Unknown host type "${host.type}". Known: ${Object.keys(adapters).join(", ")}`);
  return adapter.errors(host, range, repo);
}

export async function hostDeploys(host, range, repo) {
  const adapter = adapters[host.type];
  return adapter?.deploys ? adapter.deploys(host, range, repo) : [];
}
