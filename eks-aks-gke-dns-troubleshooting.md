# Resolving Intermittent CoreDNS Timeouts in Kubernetes

Intermittent 5-second DNS stalls frequently surface under bursty microservice traffic **in AWS, Azure and GCP** managed Kubernetes clusters. Almost every instance traces back to Linux `conntrack` UDP race conditions combined with aggressive `ndots:5` search path expansion.

## Symptoms and Blast Radius

Workloads experience sporadic `i/o timeout` errors when resolving external endpoints such as `api.example.com`, even while CoreDNS pod CPU and memory stay well below limits.

### Comparing Common Failure Modes

| Symptom | Primary Signal | Likely Root Cause | Target Fix |
| --- | --- | --- | --- |
| Exact `5.00s` latency spikes | `nf_conntrack_insert_failed` increments | Parallel A/AAAA UDP `conntrack` race | Enable `NodeLocal DNSCache` over TCP |
| High CoreDNS QPS on short names | `NXDOMAIN` rate > 60% | Default `ndots:5` expands 4 search domains | Set `ndots:2` in pod `dnsConfig` |
| Random packet drops at peak | `RcvbufErrors` in `/proc/net/snmp` | Socket receive buffer saturation | Tune `net.core.rmem_max` and scale replicas |

#### Why `ndots:5` Multiplies Query Volume

A single lookup for `storage.example.com` (2 dots, below the threshold of 5) triggers up to four sequential search-suffix attempts for both `A` and `AAAA` records—eight UDP packets before the absolute FQDN is even queried.

## Live Diagnostic Commands

### Inspecting Packet Drops with Bash

Run a quick check from an ephemeral debug pod or node shell to confirm whether `conntrack` table insertions are failing:

```bash
#!/usr/bin/env bash
set -euo pipefail

echo "=== Conntrack Utilization ==="
sysctl net.netfilter.nf_conntrack_count net.netfilter.nf_conntrack_max

echo "=== Conntrack Insert Failures ==="
conntrack -S | awk '{print $1, $7, $8}'

echo "=== UDP Receive Errors ==="
nstat -az UdpInErrors UdpRcvbufErrors
```

### Checking CoreDNS Health from PowerShell

When triaging across clusters from a Windows engineering workstation, inspect CoreDNS rollout status and recent error logs:

```powershell
$Context = "prod-cluster-west"
kubectl --context $Context -n kube-system get pods -l k8s-app=kube-dns -o wide
kubectl --context $Context -n kube-system logs -l k8s-app=kube-dns --tail=100 |
  Select-String -Pattern "i/o timeout|SERVFAIL|REFUSED"
```

## Applying the CoreDNS and Pod Spec Fix

Below is the configuration diff applied to enable `autopath`, lower external cache churn, and enforce `ndots:2` on high-throughput services:

```diff
--- a/k8s/coredns-configmap.yaml
+++ b/k8s/coredns-configmap.yaml
@@ -6,9 +6,10 @@ data:
     .:53 {
         errors
         health
         ready
         kubernetes cluster.local in-addr.arpa ip6.arpa {
            pods insecure
+           autopath @kubernetes
            fallthrough in-addr.arpa ip6.arpa
         }
-        forward . /etc/resolv.conf
+        forward . /etc/resolv.conf {
+           prefer_udp
+           max_concurrent 1000
+        }
+        cache 30
     }
```

## Incident Timeline & Verification

<details>
<summary>Root-cause timeline from detection to steady-state recovery</summary>

- **09:14 UTC** — Checkout workers began logging intermittent `5002ms` upstream connect delays.
- **09:23 UTC** — `conntrack -S` confirmed `insert_failed` counters climbing on worker nodes during autoscaling bursts.
- **09:41 UTC** — Rolled out `NodeLocal DNSCache` (`force_tcp` upstream) and reduced pod `ndots` from `5` to `2`.
- **09:50 UTC** — CoreDNS QPS dropped by 72% and p99 DNS lookup latency stabilized under `3ms`.

</details>
