// Only simulated measurements are used. No live devices are contacted.
export function summarize(samples) {
  if (!samples.length) throw Error("At least one sample required")
  const valid = samples.filter(v => Number.isFinite(v) && v >= 0)
  return {
    loss: (samples.length - valid.length) / samples.length,
    mean: valid.length ? valid.reduce((a,b) => a+b,0) / valid.length : null
  }
}

export function alerts(events) {
  return events.filter(e => typeof e?.agent?.name === "string" &&
    typeof e?.rule?.description === "string" && Number.isInteger(e.rule.level) &&
    e.rule.level >= 0 && e.rule.level <= 15)
    .map(e => ({host:e.agent.name, severity:e.rule.level, detail:e.rule.description}))
    .sort((a,b) => b.severity-a.severity)
}

export function probes(tick) {
  return Object.entries({
    gateway:[10,12,9,13,11],
    wifi:[26,32,null,34,25],
    vpn:[85,113,94,110,93].map(x => x + 28*Math.sin(tick/4)),
    lab:[null,null,null,null,null]
  }).map(([device,samples])=>({device, ...summarize(samples)}))
}

export function exposition(rows, events) {
  const lines = ["# TYPE lab_loss_ratio gauge", ...rows.map(r =>
    `lab_loss_ratio{device="${r.device}"} ${r.loss}`),
    "# TYPE lab_latency_ms gauge", ...rows.filter(r=>r.mean!==null).map(r =>
    `lab_latency_ms{device="${r.device}"} ${r.mean}`),
    "# TYPE lab_high_alerts gauge",
    "lab_high_alerts "+events.filter(e=>e.severity>=10).length]
  return lines.join("\n")+"\n"
}
