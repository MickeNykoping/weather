/* ============================================================
   ELPRISER - stapeldiagram per kvart (SVG, inga externa bibliotek)
============================================================ */
async function loadPriser() {
    const graf = document.getElementById("priser_graf");
    const info = document.getElementById("priser_info");
    try {
        const r = await fetch(`priser.json?t=${Date.now()}`, { cache: "no-store" });
        const p = await r.json();
        const rader = p.priser
            .map(x => ({ t: new Date(x.tid), v: Number(x.ore_kwh) }))
            .filter(x => !isNaN(x.t) && !isNaN(x.v));
        if (rader.length === 0) throw new Error("inga priser");

        const W = 1000, H = 230, PV = 14, PH = 40, PB = 34;
        const plotH = H - PV - PB;
        const plotW = W - PH - 10;
        const n = rader.length;
        const bredd = plotW / n;
        const maxV = Math.max(0, ...rader.map(x => x.v));
        const minV = Math.min(0, ...rader.map(x => x.v));
        const span = (maxV - minV) || 1;
        const y = v => PV + (maxV - v) / span * plotH;

        const sorterade = rader.map(x => x.v).sort((a, b) => a - b);
        const lagGrans = sorterade[Math.floor(n * 0.25)];
        const hogGrans = sorterade[Math.floor(n * 0.75)];

        const nu = Date.now();
        const KVART = 15 * 60000;
        const aktuellIdx = rader.findIndex(x => nu >= x.t.getTime() && nu < x.t.getTime() + KVART);
        const hh = d => d.toLocaleTimeString("sv-SE", { hour: "2-digit", minute: "2-digit" });

        let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="none">`;

        [minV, (minV + maxV) / 2, maxV].forEach(v => {
            svg += `<line x1="${PH}" x2="${W - 10}" y1="${y(v)}" y2="${y(v)}" stroke="#1e293b" stroke-width="1"/>`;
            svg += `<text x="${PH - 6}" y="${y(v) + 4}" fill="#64748b" font-size="13" text-anchor="end">${Math.round(v)}</text>`;
        });
        svg += `<line x1="${PH}" x2="${W - 10}" y1="${y(0)}" y2="${y(0)}" stroke="#334155" stroke-width="1"/>`;

        rader.forEach((x, i) => {
            const bx = PH + i * bredd + bredd * 0.1;
            const bw = bredd * 0.8;
            const y1 = y(Math.max(x.v, 0));
            const y2 = y(Math.min(x.v, 0));
            const farg = x.v <= lagGrans ? "#22c55e" : x.v >= hogGrans ? "#ef4444" : "#64748b";
            const kant = i === aktuellIdx ? ` stroke="#f8fafc" stroke-width="2"` : "";
            svg += `<rect x="${bx}" y="${y1}" width="${bw}" height="${Math.max(y2 - y1, 1)}" fill="${farg}"${kant}><title>${hh(x.t)} · ${x.v.toFixed(1)} öre/kWh</title></rect>`;
        });

        rader.forEach((x, i) => {
            if (x.t.getMinutes() === 0 && x.t.getHours() % 3 === 0) {
                const cx = PH + i * bredd + bredd / 2;
                svg += `<text x="${cx}" y="${H - 10}" fill="#64748b" font-size="13" text-anchor="middle">${String(x.t.getHours()).padStart(2, "0")}</text>`;
            }
        });
        svg += `</svg>`;
        graf.innerHTML = svg;

        const min = rader.reduce((a, b) => (b.v < a.v ? b : a));
        const max = rader.reduce((a, b) => (b.v > a.v ? b : a));
        const aktuell = aktuellIdx >= 0 ? rader[aktuellIdx] : null;
        info.textContent =
            (aktuell ? `Just nu: ${aktuell.v.toFixed(1)} öre/kWh` : "Just nu: –") +
            ` · Billigast kl ${hh(min.t)} (${min.v.toFixed(1)}) · Dyrast kl ${hh(max.t)} (${max.v.toFixed(1)})`;
    } catch (err) {
        graf.textContent = "Kunde inte läsa priser.json";
        info.textContent = "";
    }
}
loadPriser();
setInterval(loadPriser, 300000);
