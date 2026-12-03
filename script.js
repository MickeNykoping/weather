/* ============================================================
   KONFIG
============================================================ */

const LAT = 58.767454;
const LON = 16.982295;

/* ============================================================
   DEBUG
============================================================ */
document.getElementById("debug_toggle").onclick = () => {
    const panel = document.getElementById("debug_panel");
    const toggle = document.getElementById("debug_toggle");
    const open = panel.style.display === "block";
    panel.style.display = open ? "none" : "block";
    toggle.textContent = open ? "Debug ▾" : "Debug ▴";
};

function debug(msg, obj = null) {
    const box = document.getElementById("debug_box");
    const time = new Date().toLocaleTimeString("sv-SE");
    box.innerHTML += `<div><b>[${time}]</b> ${msg}</div>`;
    if (obj) box.innerHTML += `<pre>${JSON.stringify(obj, null, 2)}</pre>`;
    box.scrollTop = box.scrollHeight;
}

/* ============================================================
   HJÄLPFUNKTIONER
============================================================ */
function safe(obj, path) {
    return path.split(".").reduce((o, k) => (o && o[k] !== undefined ? o[k] : null), obj);
}

function trendArrow(v) {
    if (v > 0) return "↑";
    if (v < 0) return "↓";
    return "→";
}
function trendClass(v) {
    if (v > 0) return "trend-up";
    if (v < 0) return "trend-down";
    return "trend-flat";
}

function setBadge(el, cls) {
    el.className = "badge " + cls;
}
function classifyWind(speed) {
    if (speed < 2) return "wind-calm";
    if (speed < 6) return "wind-breezy";
    if (speed < 12) return "wind-windy";
    return "wind-storm";
}
function classifyTemp(t) {
    if (t < 0) return "temp-cold";
    if (t < 10) return "temp-cool";
    if (t < 20) return "temp-warm";
    return "temp-hot";
}
function classifyUvi(u) {
    if (u < 3) return "uvi-low";
    if (u
