---
layout: home
title: Elessar
eyebrow: "Aragorn's field notes from the cloud frontier"
hero_title: "Elessar"
typewriter_prefix: "The home of "
typewriter_words: "design notes|troubleshooting guides|root-cause write-ups|knowledge articles|release notes|runbooks"
lead: "Architecture patterns, production postmortems, and reusable engineering notes built across workloads in AWS, Azure and GCP."
cta_label: "Explore the library →"
search_placeholder: "Search notes, topics, clouds..."
clouds:
  - AWS
  - Azure
  - GCP
---

## Architecture & Design

Blueprint decisions, transit topologies, and platform guardrails tested in AWS, Azure and GCP.

- [Multi-Cloud Transit Networking Design](multi-cloud-network-design.md): hub-and-spoke routing, CIDR allocation, and inspection boundaries across workloads in AWS, Azure and GCP.

## Troubleshooting & Root-Cause Notes

Field investigations, latency diagnostics, and verified fixes from live incidents.

- [Resolving Intermittent CoreDNS Timeouts in Kubernetes](eks-aks-gke-dns-troubleshooting.md): diagnosing conntrack exhaustion, ndots amplification, and UDP socket drops in AWS, Azure and GCP clusters.

## Release Notes & Module Reference

Versioned infrastructure baselines, Terraform module contracts, and upgrade paths.

- [Terraform Baseline Module Release & Reference](terraform-module-release-reference.md): v2.4 release summary, input contracts, and state migration patterns for environments in AWS, Azure and GCP.
