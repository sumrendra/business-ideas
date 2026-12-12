#!/usr/bin/env bash
# Read-only snapshot of the GCP side of businessideas.live.
# Prints names/metadata only — never secret VALUES or plain env var values.
#
# Usage:  scripts/gcp-audit.sh <GCP_PROJECT_ID> [region] [service]
# Needs:  gcloud CLI, `gcloud auth login`, and viewer access to the project.
set -uo pipefail

PROJECT="${1:?usage: $0 <GCP_PROJECT_ID> [region] [service]}"
REGION="${2:-asia-south1}"
SERVICE="${3:-business-ideas}"
G="gcloud --project=$PROJECT --quiet"

hr() { printf '\n==== %s ====\n' "$1"; }

hr "Account / project"
gcloud auth list --filter=status:ACTIVE --format='value(account)'
$G projects describe "$PROJECT" --format='value(projectId,name,lifecycleState)'

hr "Enabled APIs we depend on"
$G services list --enabled --format='value(config.name)' \
  | grep -E 'run\.googleapis|artifactregistry|cloudbuild|secretmanager|iamcredentials|sts\.googleapis' || echo "(none of the expected APIs found)"

hr "Cloud Run service: $SERVICE ($REGION)"
$G run services describe "$SERVICE" --region="$REGION" --format=json 2>/dev/null | python3 -c '
import json, sys
try:
    d = json.load(sys.stdin)
except Exception:
    print("!! service not found / no access"); sys.exit()
t = d["spec"]["template"]; c = t["spec"]["containers"][0]
print("url            :", d["status"].get("url"))
print("latest ready   :", d["status"].get("latestReadyRevisionName"))
print("image          :", c.get("image"))
print("resources      :", c.get("resources", {}).get("limits"))
ann = t["metadata"].get("annotations", {})
print("scaling        :", {k.split("/")[-1]: v for k, v in ann.items() if "autoscaling" in k})
print("service acct   :", t["spec"].get("serviceAccountName"))
print("traffic        :", [(x.get("revisionName") or "LATEST", x["percent"]) for x in d["status"].get("traffic", [])])
print("-- env (names only; SECRET = from Secret Manager, PLAIN = literal value on the service)")
for e in c.get("env", []):
    kind = "SECRET" if "valueFrom" in e else "PLAIN "
    ref = ""
    if "valueFrom" in e:
        r = e["valueFrom"]["secretKeyRef"]; ref = "  <- %s:%s" % (r["name"], r["key"])
    print("  %s %s%s" % (kind, e["name"], ref))
expected = ["SANITY_API_TOKEN","SANITY_WEBHOOK_SECRET","SANITY_WRITE_TOKEN","DATABASE_URL","DATA_GOV_IN_API_KEY","GOOGLE_MAPS_API_KEY"]
have = {e["name"] for e in c.get("env", [])}
print("-- expected runtime vars MISSING on service:", [x for x in expected if x not in have] or "none")
'

hr "Recent revisions"
$G run revisions list --service="$SERVICE" --region="$REGION" --limit=8 \
  --format='table(metadata.name,metadata.creationTimestamp.date("%Y-%m-%d %H:%M"),status.conditions[0].status)'

hr "Artifact Registry images (newest first)"
$G artifacts docker images list "$REGION-docker.pkg.dev/$PROJECT/business-ideas/nextjs" \
  --include-tags --sort-by=~UPDATE_TIME --limit=6 \
  --format='table(version.slice(0:19),tags,updateTime.date("%Y-%m-%d %H:%M"))' 2>&1 | head -12

hr "Secret Manager (names + latest-version state only)"
for s in $($G secrets list --format='value(name)' 2>/dev/null); do
  st=$($G secrets versions list "$s" --limit=1 --format='value(state,createTime.date("%Y-%m-%d"))' 2>/dev/null)
  echo "  $s  [$st]"
done

hr "Cloud Build triggers (is cloudbuild.yaml wired to a trigger?)"
$G builds triggers list --format='table(name,github.owner,github.name,github.push.branch,filename,disabled)' 2>&1 | head -10
$G builds triggers list --region="$REGION" --format='table(name,github.owner,github.name,github.push.branch,filename,disabled)' 2>/dev/null | head -10

hr "Recent Cloud Build builds"
$G builds list --limit=5 --format='table(id.slice(0:8),createTime.date("%Y-%m-%d %H:%M"),status,source.repoSource.branchName,substitutions.COMMIT_SHA.slice(0:7))' 2>&1 | head -8

hr "Workload Identity Federation (needed by deploy.yml)"
$G iam workload-identity-pools list --location=global --format='table(name.basename(),state,displayName)' 2>&1 | head -6
for p in $($G iam workload-identity-pools list --location=global --format='value(name.basename())' 2>/dev/null); do
  $G iam workload-identity-pools providers list --workload-identity-pool="$p" --location=global \
    --format='table(name.basename(),state,oidc.issuerUri,attributeCondition)' 2>&1 | head -6
done

hr "Service accounts"
$G iam service-accounts list --format='table(email,disabled)' 2>&1 | head -12

hr "Domain mapping / budgets"
$G run domain-mappings list --region="$REGION" 2>&1 | head -5
echo "(Custom domain is proxied by Cloudflare; check DNS target there.)"

echo; echo "Done. Paste this output back to Claude to finish the deploy-path decision."
