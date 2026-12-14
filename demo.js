// BahaWatch — simulated river sensor for the pitch demo.
// The model is simple on purpose: rain pushes the river up, and the river
// drains back toward its normal level over time.

const LEVELS = [
  { name: "NORMAL",   cls: "normal",   min: 0,   text: "River level is safe." },
  { name: "WATCH",    cls: "watch",    min: 2.5, text: "Water is rising. Monitor updates." },
  { name: "WARNING",  cls: "warning",  min: 3.5, text: "Prepare go-bags. Move valuables up." },
  { name: "EVACUATE", cls: "evacuate", min: 4.5, text: "Go to the evacuation center now." },
];
const DANGER = 4.5;       // meters — evacuate line
const BASE = 1.2;         // normal river level in meters
const SIM_MIN_PER_TICK = 5; // each tick = 5 simulated minutes

const $ = id => document.getElementById(id);
const canvas = $("chart");
const ctx = canvas.getContext("2d");

let rain = 8;
let level = BASE;
const history = [];       // last N water levels
const MAX_POINTS = 96;    // 96 × 5 min = 8 simulated hours
for (let i = 0; i < MAX_POINTS; i++) history.push(BASE);

function step() {
  const inflow = rain * 0.00072 * SIM_MIN_PER_TICK;            // rain raises the river
  const drain = (level - BASE) * 0.012 * SIM_MIN_PER_TICK;    // river flows away
  const noise = (Math.random() - 0.5) * 0.01;
  level = Math.max(0.5, level + inflow - drain + noise);
  history.push(level);
  if (history.length > MAX_POINTS) history.shift();
  render();
}

function riseRatePerHour() {
  const n = 12; // last hour = 12 ticks
  const a = history[history.length - 1 - n];
  return history[history.length - 1] - a;
}

function render() {
  const lvl = [...LEVELS].reverse().find(l => level >= l.min);
  const rate = riseRatePerHour();

  $("level").textContent = level.toFixed(2) + " m";
  $("rate").textContent = (rate >= 0 ? "+" : "") + rate.toFixed(2) + " m/hr";
  if (level >= DANGER) $("eta").textContent = "REACHED";
  else if (rate > 0.02) {
    const mins = Math.round((DANGER - level) / rate * 60);
    $("eta").textContent = mins > 600 ? "10+ hrs" : mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins} min`;
  } else $("eta").textContent = "—";

  const status = $("status");
  status.className = "status " + lvl.cls;
  $("statusTitle").textContent = lvl.name;
  $("statusText").textContent = lvl.text;

  const sms = $("sms");
  if (lvl.cls === "normal") sms.hidden = true;
  else {
    sms.hidden = false;
    $("smsText").textContent =
      `[BahaWatch] ${lvl.name}: Brgy. Balulang river at ${level.toFixed(1)}m. ${lvl.text}` +
      (lvl.cls === "evacuate" ? " Adto sa pinakaduol nga evacuation center." : "");
  }
  drawChart();
}

function drawChart() {
  const W = canvas.width, H = canvas.height, pad = 44, maxY = 6;
  ctx.clearRect(0, 0, W, H);
  const y = v => H - pad - (v / maxY) * (H - pad * 1.6);
  const x = i => pad + (i / (MAX_POINTS - 1)) * (W - pad * 1.5);

  // threshold bands
  const bands = [["#2ed3c6", 0, 2.5], ["#ffcc4d", 2.5, 3.5], ["#ff8a3d", 3.5, 4.5], ["#ff4d5e", 4.5, maxY]];
  bands.forEach(([c, a, b]) => {
    ctx.fillStyle = c + "14";
    ctx.fillRect(pad, y(b), W - pad * 1.5, y(a) - y(b));
  });

  // grid + labels
  ctx.strokeStyle = "#12394a"; ctx.fillStyle = "#8fb0bd"; ctx.font = "12px system-ui";
  for (let v = 0; v <= maxY; v++) {
    ctx.beginPath(); ctx.moveTo(pad, y(v)); ctx.lineTo(W - pad / 2, y(v)); ctx.stroke();
    ctx.fillText(v + " m", 8, y(v) + 4);
  }
  ctx.fillText("8 hours ago", pad, H - 12);
  ctx.fillText("now", W - pad - 10, H - 12);

  // danger line
  ctx.setLineDash([6, 6]); ctx.strokeStyle = "#ff4d5e";
  ctx.beginPath(); ctx.moveTo(pad, y(DANGER)); ctx.lineTo(W - pad / 2, y(DANGER)); ctx.stroke();
  ctx.setLineDash([]); ctx.fillStyle = "#ff4d5e"; ctx.fillText("Evacuate line", W - pad * 3.2, y(DANGER) - 6);

  // water area
  ctx.beginPath(); ctx.moveTo(x(0), y(0));
  history.forEach((v, i) => ctx.lineTo(x(i), y(v)));
  ctx.lineTo(x(history.length - 1), y(0)); ctx.closePath();
  const g = ctx.createLinearGradient(0, y(maxY), 0, y(0));
  g.addColorStop(0, "rgba(46,211,198,.55)"); g.addColorStop(1, "rgba(46,211,198,.05)");
  ctx.fillStyle = g; ctx.fill();

  // water line
  ctx.beginPath(); history.forEach((v, i) => i ? ctx.lineTo(x(i), y(v)) : ctx.moveTo(x(i), y(v)));
  ctx.strokeStyle = "#2ed3c6"; ctx.lineWidth = 2.5; ctx.stroke(); ctx.lineWidth = 1;

  // current dot
  const lx = x(history.length - 1), ly = y(level);
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(lx, ly, 5, 0, Math.PI * 2); ctx.fill();
}

function setRain(v) {
  rain = +v;
  $("rain").value = rain;
  $("rainLabel").textContent = rain;
}
$("rain").addEventListener("input", e => setRain(e.target.value));
document.querySelectorAll("[data-rain]").forEach(b => b.addEventListener("click", () => setRain(b.dataset.rain)));

// cost table
const COSTS = [
  ["ESP32 board + LoRa module", 950], ["Waterproof ultrasonic sensor", 1100], ["Tipping-bucket rain gauge", 900],
  ["10W solar panel + charge controller", 850], ["18650 battery pack", 450], ["IP65 box, mounts, wiring", 550],
];
$("costBody").innerHTML = COSTS.map(([p, c]) => `<tr><td>${p}</td><td>₱${c.toLocaleString()}</td></tr>`).join("");
$("costTotal").textContent = "₱" + COSTS.reduce((s, [, c]) => s + c, 0).toLocaleString();

render();
setInterval(step, 400);
