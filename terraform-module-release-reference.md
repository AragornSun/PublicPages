# Terraform Baseline Module Release & Reference

The `v2.4` baseline release standardizes remote state locking, tagging enforcement, and least-privilege IAM boundaries for landing zones managed **in AWS, Azure and GCP**.

## What Changed in v2.4.0

This release removes legacy inline provider blocks so root modules retain full control over provider aliases and multi-region deployments.

### Highlights

- Enforced uniform label/tag keys (`managed_by`, `cost_center`, `data_classification`) across all three clouds.
- Added native state-lock timeout configuration (`lock_timeout = "5m"`) to reduce CI pipeline contention.
- Deprecated legacy `enable_public_endpoint` boolean in favor of explicit `ingress_mode` enum (`private` or `restricted`).

### Module Layout

```text
terraform-cloud-baseline/
├── main.tf
├── variables.tf
├── outputs.tf
├── versions.tf
└── modules/
    ├── identity/
    ├── logging/
    └── network_guardrails/
```

## Input & Output Reference

### Required & Optional Inputs

| Variable | Type | Default | Description |
| --- | --- | --- | --- |
| `environment` | `string` | `n/a` | Target lifecycle tier (`dev`, `staging`, `prod`) |
| `cloud_provider` | `string` | `n/a` | Target platform (`aws`, `azure`, `gcp`) |
| `ingress_mode` | `string` | `"private"` | Controls control-plane endpoint exposure (`private` or `restricted`) |
| `retention_days` | `number` | `90` | Audit log retention window in days (minimum `30`) |
| `labels` | `map(string)` | `{}` | Additional key-value metadata merged onto supported resources |

#### Output Contract

All callers receive `audit_sink_id`, `kms_key_uri`, and `baseline_version` for downstream workload modules.

### Usage Example

```hcl
terraform {
  required_version = ">= 1.8.0"
}

module "baseline" {
  source  = "git::https://example.com/platform/cloud-baseline.git?ref=v2.4.0"

  environment    = "prod"
  cloud_provider = "gcp"
  ingress_mode   = "private"
  retention_days = 180

  labels = {
    cost_center         = "platform-core"
    data_classification = "internal"
  }
}
```

## Upgrading from v2.3.x

### Pre-flight State Validation

Run a non-destructive plan first to confirm no unexpected resource replacements are queued:

```bash
terraform init -upgrade
terraform plan -lock-timeout=5m -out=tfplan.binary
terraform show -no-color tfplan.binary | grep -E "^  # |Plan:"
```

<details>
<summary>Migration notes for moved state addresses in v2.4</summary>

If upgrading from `v2.3.x`, add a `moved` block before running `terraform apply` so existing audit buckets are not destroyed and recreated:

- `module.baseline.module.audit.aws_s3_bucket.logs` → `module.baseline.module.logging.aws_s3_bucket.logs`
- `module.baseline.module.audit.azurerm_log_analytics_workspace.main` → `module.baseline.module.logging.azurerm_log_analytics_workspace.main`
- `module.baseline.module.audit.google_logging_project_sink.main` → `module.baseline.module.logging.google_logging_project_sink.main`

</details>
