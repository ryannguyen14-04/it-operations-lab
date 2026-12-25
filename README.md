# IT operations lab

A React console for triaging simulated security alerts, tracking network health and checking equipment out to sample users. [Try the lightweight browser version](https://ryannguyen14-04.github.io/#lab) without installing anything.

## Live test results

[Integration run](https://github.com/ryannguyen14-04/it-operations-lab/actions/runs/51692578528) · [Workflow history](https://github.com/ryannguyen14-04/it-operations-lab/actions)

Two requests attempted to check out LT-02 simultaneously. One succeeded and the other returned HTTP 409. The test returned the device, then queried Prometheus through Grafana and confirmed two events at severity 10 or higher.

<details open>
<summary>Portal screenshot from the integration run</summary>

![React portal showing three alerts, simulated network performance and the equipment register](portal.png)

</details>

## Architecture

```mermaid
flowchart TD
  A[Wazuh-style JSON fixture] --> B[Node API]
  C[Simulated probes] --> B
  B --> D[React portal]
  B <--> E[PostgreSQL inventory]
  B --> F[Prometheus]
  F --> G[Grafana]
```

## Start a local sandbox

Install Docker with Compose. Set LAB_PASSWORD to a unique local demo value in an untracked .env file. Use the same value when restarting the database volume. Run `docker compose up --build -d`. All published ports bind to localhost. The demo has no end-user authentication. Use fictional data and keep it local.

1. Open [the portal](http://127.0.0.1:3000). Filter at severity 10 to see two high-priority events. The fixture uses Wazuh-style fields. No Wazuh installation or real endpoint is connected.
2. Try assigning an available laptop. A single conditional SQL update lets only one checkout succeed even when two users click simultaneously. Refresh the page to confirm persistence.
3. Query `lab_loss_ratio` in [Prometheus](http://127.0.0.1:9090). The offline device shows 100% loss and has no latency sample.
4. Open [Grafana](http://127.0.0.1:3001/d/operations), sign in as admin with your lab password and watch the simulated VPN series change. Allow a few scrape intervals.

Stop with `docker compose down`. PostgreSQL records persist in a named volume. There is no external scanning or collection of user data.

## Test

Run `node --test checks.test.js` with Node 24. On a fresh disposable lab only, run `node smoke.js` to test competing checkouts of LT-02. The test returns the device afterwards.

## Design tradeoffs

The fixture separates event parsing from deployment. Missing responses count toward loss and never count as zero-millisecond replies. The next improvement would be a read-only event import with schema version checks.
