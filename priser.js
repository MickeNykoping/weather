/* ============================================================
   ELPRISER - stapeldiagram per kvart (SVG) + kort i elbruk-stil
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
        const aktuell = aktuellIdx >= 0 ? rader[aktuellIdx] : null;

        const hh = d => d.toLocaleTimeString("sv-SE", { hour: "2-digit", minute: "2-digit" });

        // Staplar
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

        // Kort i elbruk-stil
        const idagStr = new Date().toDateString();
        const imorgonStr = new Date(Date.now() + 86400000).toDateString();
        const idag = rader.filter(x => x.t.toDateString() === idagStr);
        const imorgon = rader.filter(x => x.t.toDateString() === imorgonStr);
        const lagst = idag.length ? idag.reduce((a, b) => (b.v < a.v ? b : a)) : null;
        const hogst = idag.length ? idag.reduce((a, b) => (b.v > a.v ? b : a)) : null;
        const snitt = a => a.length ? (a.reduce((s, x) => s + x.v, 0) / a.length).toFixed(1) : "–";

        const kort = (etikett, varde, enhet, under, farg) => `
            <div style="flex:1;min-width:160px;background:#0f172a;border:1px solid #1e293b;border-radius:8px;padding:10px 14px;">
                <div style="font-size:12px;color:#94a3b8;letter-spacing:.05em;text-transform:uppercase;">${etikett}</div>
                <div style="font-size:24px;font-weight:700;color:${farg};">${varde} <span style="font-size:13px;color:#94a3b8;font-weight:400;">${enhet}</span></div>
                <div style="font-size:12px;color:#94a3b8;">${under}</div>
            </div>`;

        info.innerHTML = `<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;">` +
            kort("SE3 just nu", aktuell ? aktuell.v.toFixed(1) : "–", "öre/kWh",
                 aktuell ? `Kl ${hh(aktuell.t)}` : "Ingen aktuell kvart", "#a78bfa") +
            kort("Lägst idag", lagst ? lagst.v.toFixed(1) : "–", "öre/kWh",
                 lagst ? `Kl ${hh(lagst.t)}` : "", "#22c55e") +
            kort("Högst idag", hogst ? hogst.v.toFixed(1) : "–", "öre/kWh",
                 hogst ? `Kl ${hh(hogst.t)}` : "", "#ef4444") +
            kort("Imorgon", snitt(imorgon), "öre/kWh snitt",
                 imorgon.length ? "Medelvärde för dygnet" : "Ej publicerat ännu", "#e2e8f0") +
            `</div>`;
    } catch (err) {
        graf.textContent = "Kunde inte läsa priser.json";
        info.textContent = "";
    }
}
loadPriser();
setInterval(loadPriser, 300000);
