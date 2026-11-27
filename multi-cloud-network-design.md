# Multi-Cloud Transit Networking Design

Building a predictable network backbone across workloads running **in AWS, Azure and GCP** requires consistent CIDR governance, deterministic routing, and minimal hair-pinning between shared services and spoke environments.

## Hub-and-Spoke Topology Principles

Centralizing egress and cross-environment inspection inside a transit hub simplifies firewall auditing while keeping workload spokes isolated by default.

### Address Space Allocation

Reserve contiguous `/16` supernets per cloud provider and carve `/22` or `/24` blocks per spoke so summary routes remain compact in BGP tables:

| Cloud Provider | Hub Construct | Routing Protocol | Recommended Spoke Prefix | Max Routes per Table | Inspection Pattern |
| --- | --- | --- | --- | --- | --- |
| AWS | Transit Gateway | Static + BGP over VPN/DX | `/22` VPC CIDR | 10,000 | Gateway Load Balancer appliance VPC |
| Azure | Virtual WAN Hub | BGP with Route Intent | `/22` VNet address space | 20,000 | Secured Hub with Azure Firewall |
| GCP | Network Connectivity Center | Dynamic Cloud Router BGP | `/22` VPC subnet aggregate | 10,000 | NVA hub VPC with peering isolation |

#### Summary Route Guardrails

Never advertise overlapping RFC 1918 blocks (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`) across inter-cloud tunnels without explicit route filters.

| | |
| --- | --- |
| **Primary RFC 1918 Pool** | `10.64.0.0/10` partitioned per region and environment tier |
| **Pod & Service Overlay** | `100.64.0.0/10` (CGNAT space, non-routable across transit hubs) |
| **Transit Link Subnets** | `169.254.64.0/20` carved into `/30` point-to-point tunnel pairs |

## Reference IaC Configuration

Below is a sanitized HCL hub definition demonstrating route propagation controls without embedding account identifiers or credentials.

```hcl
module "transit_hub" {
  source  = "git::https://example.com/platform/transit-hub.git?ref=v2.4.0"
  region  = var.primary_region
  asn     = 64512

  enable_auto_accept_shared_attachments = true
  default_route_table_association       = false
  default_route_table_propagation       = false

  spoke_cidrs = [
    "10.64.0.0/22",
    "10.64.4.0/22",
  ]

  tags = {
    managed_by  = "terraform"
    environment = "shared-network"
  }
}
```

### Route Policy Schema

Network automation validates spoke attachment requests against a declarative JSON policy before applying hub route updates:

```json
{
  "policyVersion": "2026-01",
  "allowedSpokePrefixes": ["10.64.0.0/14"],
  "denyDefaultRouteInjection": true,
  "inspection": {
    "eastWest": "enabled",
    "egress": "centralized"
  }
}
```

## Operational Review Checklist

<details>
<summary>Pre-cutover validation steps for new spoke attachments</summary>

1. Confirm the requested CIDR block does not overlap any active or reserved entry in the IPAM registry.
2. Verify BGP hold timers (`30s`) and keepalive intervals (`10s`) match across both tunnel endpoints.
3. Validate that asymmetric routing is prevented by associating both ingress and egress route tables with the firewall appliance attachment.
4. Run synthetic TCP and DNS probes from a staging spoke before promoting production traffic.

</details>

> Keep transit control planes boring: explicit route tables with deny-by-default propagation catch misconfigured spokes before they reach production.
