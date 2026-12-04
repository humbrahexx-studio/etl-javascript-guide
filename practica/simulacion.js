/* =========================================================
   Simulación visual del pipeline ETL — Humbrahexx Studio
   No necesitas modificar este archivo para la práctica:
   toda la lógica ETL está en etl.js
   ========================================================= */
(() => {
  const W = 1920, H = 1080;
  const cv = document.getElementById("escena");
  const ctx = cv.getContext("2d");
  const GRABAR = new URLSearchParams(location.search).has("grabar");

  const C = {
    fondo: "#05080a", verde: "#6cff48", verdeOsc: "#1f7a2a", cian: "#28ffd4",
    rojo: "#ff3b5c", ambar: "#ffc23d", texto: "#d8ffe0", tenue: "rgba(216,255,224,.45)",
    panel: "rgba(10,22,15,.82)", borde: "rgba(108,255,72,.35)"
  };
  const ORIGEN = {
    tienda: { nombre: "Tienda física", archivo: "ventas_tienda.csv", color: "#6cff48", y: 150 },
    online: { nombre: "Tienda en línea", archivo: "api/pedidos.json", color: "#28ffd4", y: 405 },
    app:    { nombre: "App móvil",      archivo: "app_ventas.log",   color: "#ffc23d", y: 660 }
  };
  const GATES_X = [700, 840, 980, 1120, 1260];
  const WH = { x: 1640, y: 285 };
  const BIN = { x: 1130, y: 975 };

  /* ---------------- sonido (Web Audio) ---------------- */
  let audio = null, sonidoActivo = true;
  window.eventos = [];
  function sfx(tipo) {
    window.eventos.push({ t: estado.t, tipo });
    if (GRABAR || !sonidoActivo) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const now = audio.currentTime;
      const tonos = {
        extraer: [[880, 0, .05, "square", .04]],
        rechazo: [[160, 0, .18, "sawtooth", .08], [110, .06, .2, "sawtooth", .06]],
        carga: [[1320, 0, .07, "sine", .07], [1760, .05, .1, "sine", .05]],
        fin: [[523, 0, .15, "triangle", .1], [659, .12, .15, "triangle", .1], [784, .24, .15, "triangle", .1], [1046, .36, .4, "triangle", .1]]
      }[tipo] || [];
      for (const [f, ini, dur, forma, vol] of tonos) {
        const o = audio.createOscillator(), g = audio.createGain();
        o.type = forma; o.frequency.value = f;
        g.gain.setValueAtTime(vol, now + ini);
        g.gain.exponentialRampToValueAtTime(.0001, now + ini + dur);
        o.connect(g).connect(audio.destination);
        o.start(now + ini); o.stop(now + ini + dur + .02);
      }
    } catch (e) { /* sin audio */ }
  }

  /* ---------------- estado ---------------- */
  let estado;
  function reiniciar() {
    const registros = extraer(FUENTES);
    const contexto = { vistos: new Set() };
    const almacen = { filas: [], ventasTotales: 0, porRegion: {}, porCanal: {} };
    // intercalar las tres fuentes para que la extracción sea simultánea
    const porOrigen = { tienda: [], online: [], app: [] };
    registros.forEach(r => porOrigen[r.origen].push(r));
    const orden = [];
    for (let k = 0; orden.length < registros.length; k++)
      for (const o of ["tienda", "online", "app"]) if (porOrigen[o][k]) orden.push(porOrigen[o][k]);
    const items = orden.map((r, i) => {
      const res = transformar(r, contexto);
      const lane = 250 + ((i * 97) % 520);
      return { r, res, i, lane, t0: 1.2 + i * 0.34, estado: "espera", x: 0, y: 0, cargado: false, vistoGate: -1 };
    });
    estado = {
      t: 0, corriendo: GRABAR, items, almacen, rechazados: [], log: [],
      pasoOK: [0, 0, 0, 0, 0], pasoFallo: [0, 0, 0, 0, 0], burbujas: [], particulas: [],
      terminado: false, extraidos: { tienda: 0, online: 0, app: 0 }
    };
    log("Pipeline listo · " + registros.length + " registros detectados en 3 fuentes", C.tenue);
  }
  function log(txt, color) {
    const s = Math.floor(estado.t);
    const ts = `00:${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
    estado.log.push({ txt: `[${ts}] ${txt}`, color: color || C.texto, t: estado.t });
    if (estado.log.length > 7) estado.log.shift();
  }

  /* ---------------- trayectoria ---------------- */
  const bez = (p0, p1, p2, p3, t) => {
    const u = 1 - t;
    return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
  };
  const ease = t => (t = Math.max(0, Math.min(1, t))) < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

  function posicion(it, t) {
    const o = ORIGEN[it.r.origen];
    const sx = 520, sy = o.y + 120;
    const dt = t - it.t0;
    if (dt < 0) return null;
    // tramo 1: de la fuente a la primera compuerta (0.8 s)
    if (dt < 0.8) {
      const k = ease(dt / 0.8);
      return { x: bez(sx, 600, 560, GATES_X[0] - 60, k), y: bez(sy, sy, it.lane, it.lane, k), fase: "viaje" };
    }
    const vel = 260; // px/s en el túnel
    const xT = GATES_X[0] - 60 + (dt - 0.8) * vel;
    const fallo = it.res.ok ? 99 : it.res.pasoFallo;
    if (fallo < 99 && xT >= GATES_X[fallo]) {
      // cae al contenedor de rechazados
      const tc = (xT - GATES_X[fallo]) / vel;
      const k = Math.min(1, tc / 1.1);
      return { x: bez(GATES_X[fallo], GATES_X[fallo] + 40, BIN.x - 80, BIN.x - 150 + (it.i % 12) * 26, k),
               y: bez(it.lane, it.lane + 60, BIN.y - 160, BIN.y - 10, k), fase: k >= 1 ? "rechazado" : "cayendo" };
    }
    if (xT < GATES_X[4] + 60) return { x: xT, y: it.lane, fase: "tunel", xT };
    // tramo final: al almacén
    const tf = (xT - GATES_X[4] - 60) / vel;
    const k = Math.min(1, ease(tf / 0.9));
    return { x: bez(GATES_X[4] + 60, 1400, 1480, WH.x, k), y: bez(it.lane, it.lane, WH.y + 60, WH.y + 40, k), fase: k >= 1 ? "cargado" : "carga" };
  }

  /* ---------------- actualización ---------------- */
  function avanzar(dt) {
    if (!estado.corriendo) return;
    estado.t += dt;
    const t = estado.t;
    for (const it of estado.items) {
      const p = posicion(it, t);
      if (!p) continue;
      if (it.estado === "espera") {
        it.estado = "activo";
        estado.extraidos[it.r.origen]++;
        sfx("extraer");
        if (it.i % 4 === 0) log(`EXTRAER  ${ORIGEN[it.r.origen].archivo} → registro ${it.r.datos.id || "?"}`, ORIGEN[it.r.origen].color);
      }
      it.x = p.x; it.y = p.y; it.fase = p.fase;
      if (p.fase === "tunel") {
        for (let g = 0; g < 5; g++) {
          if (p.xT >= GATES_X[g] && it.vistoGate < g) {
            it.vistoGate = g;
            estado.pasoOK[g]++;
            const tr = it.res.traza[g];
            if (tr && (g === 1 || g === 2) && it.i % 2 === 0 && /→/.test(tr.detalle) && tr.detalle.split(" → ")[0].trim() !== tr.detalle.split(" → ")[1].trim())
              estado.burbujas.push({ x: GATES_X[g], y: it.lane - 26, txt: tr.detalle, t0: t, color: g === 1 ? C.cian : C.ambar });
            if (tr && g === 4 && it.i % 3 === 1)
              estado.burbujas.push({ x: GATES_X[g], y: it.lane - 26, txt: tr.detalle, t0: t, color: C.verde });
          }
        }
      }
      if ((p.fase === "cayendo" || p.fase === "rechazado") && !it.marcadoFallo) {
        it.marcadoFallo = true;
        estado.pasoFallo[it.res.pasoFallo]++;
        estado.rechazados.push(it);
        sfx("rechazo");
        log(`RECHAZO  [${PASOS[it.res.pasoFallo]}] ${it.r.datos.id || "sin id"}: ${it.res.motivo}`, C.rojo);
        for (let k = 0; k < 14; k++) estado.particulas.push(chispa(it.x, it.y, C.rojo));
      }
      if (p.fase === "cargado" && !it.cargado) {
        it.cargado = true;
        cargar(estado.almacen, it.res.final);
        sfx("carga");
        if (it.i % 3 === 0) log(`CARGAR   ${it.res.final.id} · ${it.res.final.region} · $${fmt(it.res.final.total)}`, C.verde);
        for (let k = 0; k < 10; k++) estado.particulas.push(chispa(WH.x, WH.y + 40, C.verde));
      }
    }
    estado.particulas = estado.particulas.filter(pt => (pt.vida -= dt) > 0);
    for (const pt of estado.particulas) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 300 * dt; }
    estado.burbujas = estado.burbujas.filter(b => t - b.t0 < 1.6);
    const pendientes = estado.items.some(it => !(it.cargado || it.fase === "rechazado"));
    if (!pendientes && !estado.terminado) {
      estado.terminado = true; estado.tFin = t;
      sfx("fin");
      log(`ETL COMPLETADO · ${estado.almacen.filas.length} cargados · ${estado.rechazados.length} rechazados`, C.verde);
    }
  }
  function chispa(x, y, color) {
    const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 180;
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, vida: .6 + Math.random() * .4, color };
  }
  const fmt = n => n.toLocaleString("es-MX", { minimumFractionDigits: 0, maximumFractionDigits: 0 });

  /* ---------------- dibujo ---------------- */
  function panel(x, y, w, h, titulo, color) {
    ctx.save();
    ctx.fillStyle = C.panel; ctx.strokeStyle = color || C.borde; ctx.lineWidth = 1.5;
    roundRect(x, y, w, h, 14); ctx.fill();
    ctx.shadowColor = color || C.verde; ctx.shadowBlur = 14; ctx.stroke(); ctx.shadowBlur = 0;
    if (titulo) { ctx.fillStyle = color || C.verde; ctx.font = "600 18px 'Segoe UI', Montserrat, sans-serif"; ctx.fillText(titulo, x + 18, y + 30); }
    ctx.restore();
  }
  function roundRect(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function dibujar() {
    const t = estado.t;
    ctx.fillStyle = C.fondo; ctx.fillRect(0, 0, W, H);
    // cuadrícula
    ctx.strokeStyle = "rgba(108,255,72,.05)"; ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // encabezado
    ctx.fillStyle = C.verde; ctx.font = "800 40px Montserrat, 'Segoe UI', sans-serif";
    ctx.shadowColor = C.verde; ctx.shadowBlur = 20;
    ctx.fillText("ETL PIPELINE", 60, 78); ctx.shadowBlur = 0;
    ctx.fillStyle = C.tenue; ctx.font = "400 20px Montserrat, 'Segoe UI', sans-serif";
    ctx.fillText("Extraer  ·  Transformar  ·  Cargar   —   simulador de Humbrahexx Studio", 370, 76);
    if (GRABAR) { ctx.textAlign = "right"; ctx.fillStyle = C.texto; ctx.font = "600 20px Consolas, monospace";
    ctx.fillText(`t = ${t.toFixed(1)} s`, W - 60, 76); ctx.textAlign = "left"; }

    // fuentes
    ctx.fillStyle = C.tenue; ctx.font = "700 16px Montserrat, sans-serif"; ctx.fillText("1 · EXTRAER", 60, 132);
    for (const [k, o] of Object.entries(ORIGEN)) {
      const total = estado.items.filter(it => it.r.origen === k).length;
      panel(60, o.y, 460, 235, `${o.nombre}`, o.color);
      ctx.fillStyle = C.tenue; ctx.font = "15px Consolas, monospace";
      ctx.fillText(o.archivo, 60 + 18, o.y + 54);
      ctx.textAlign = "right"; ctx.fillStyle = o.color; ctx.font = "700 18px Consolas, monospace";
      ctx.fillText(`${estado.extraidos[k]}/${total}`, 60 + 442, o.y + 30); ctx.textAlign = "left";
      const filas = estado.items.filter(it => it.r.origen === k);
      const actual = Math.max(0, estado.extraidos[k] - 1);
      ctx.save(); ctx.beginPath(); ctx.rect(70, o.y + 64, 440, 162); ctx.clip();
      ctx.font = "14px Consolas, monospace";
      for (let j = 0; j < 7; j++) {
        const idx = actual - 3 + j;
        if (idx < 0 || idx >= filas.length) continue;
        const it = filas[idx];
        const yy = o.y + 84 + j * 22;
        const activo = idx === actual && estado.extraidos[k] > 0;
        if (activo) { ctx.fillStyle = "rgba(108,255,72,.14)"; ctx.fillRect(70, yy - 15, 440, 21); }
        ctx.fillStyle = idx < estado.extraidos[k] ? (activo ? "#fff" : C.tenue) : "rgba(216,255,224,.8)";
        let txt = it.r.crudo; if (txt.length > 52) txt = txt.slice(0, 51) + "…";
        ctx.fillText(txt, 78, yy);
      }
      ctx.restore();
    }

    // túnel de transformación
    ctx.fillStyle = C.tenue; ctx.font = "700 16px Montserrat, sans-serif"; ctx.fillText("2 · TRANSFORMAR", 600, 132);
    panel(600, 150, 760, 745, null, "rgba(40,255,212,.35)");
    for (let g = 0; g < 5; g++) {
      const x = GATES_X[g];
      const pulso = .5 + .5 * Math.sin(t * 4 + g);
      const grad = ctx.createLinearGradient(x - 18, 0, x + 18, 0);
      grad.addColorStop(0, "rgba(40,255,212,0)"); grad.addColorStop(.5, `rgba(40,255,212,${.18 + .12 * pulso})`); grad.addColorStop(1, "rgba(40,255,212,0)");
      ctx.fillStyle = grad; ctx.fillRect(x - 18, 205, 36, 600);
      ctx.strokeStyle = `rgba(40,255,212,${.5 + .3 * pulso})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, 205); ctx.lineTo(x, 805); ctx.stroke();
      ctx.textAlign = "center";
      ctx.fillStyle = C.cian; ctx.font = "700 17px Montserrat, sans-serif"; ctx.fillText(PASOS[g].toUpperCase(), x, 190);
      ctx.font = "600 15px Consolas, monospace";
      ctx.fillStyle = C.verde; ctx.fillText(`✓ ${estado.pasoOK[g]}`, x - 26, 835);
      ctx.fillStyle = C.rojo; ctx.fillText(`✕ ${estado.pasoFallo[g]}`, x + 28, 835);
      ctx.textAlign = "left";
    }
    ctx.fillStyle = C.tenue; ctx.font = "14px Montserrat, sans-serif";
    ctx.fillText("Cada registro cruza las 5 compuertas. Si una regla falla, el registro se rechaza.", 625, 875);

    // almacén
    ctx.fillStyle = C.tenue; ctx.font = "700 16px Montserrat, sans-serif"; ctx.fillText("3 · CARGAR", 1420, 132);
    panel(1420, 150, 440, 300, "Data Warehouse", C.verde);
    const cargados = estado.almacen.filas.length;
    const totalOK = estado.items.filter(it => it.res.ok).length;
    const nivel = totalOK ? cargados / totalOK : 0;
    const cx = WH.x, top = 215, alto = 190, rx = 110, ry = 26;
    ctx.save();
    ctx.fillStyle = "rgba(108,255,72,.08)"; ctx.strokeStyle = C.verde; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, top + alto, rx, ry, 0, 0, Math.PI); ctx.lineTo(cx - rx, top); ctx.ellipse(cx, top, rx, ry, 0, Math.PI, 0, true); ctx.closePath(); ctx.fill(); ctx.stroke();
    const yN = top + alto - alto * nivel;
    ctx.beginPath(); ctx.ellipse(cx, top + alto, rx - 4, ry - 3, 0, 0, Math.PI); ctx.lineTo(cx - rx + 4, yN); ctx.ellipse(cx, yN, rx - 4, ry - 3, 0, Math.PI, 0, true); ctx.closePath();
    const gl = ctx.createLinearGradient(0, yN, 0, top + alto); gl.addColorStop(0, "rgba(108,255,72,.75)"); gl.addColorStop(1, "rgba(31,122,42,.55)");
    ctx.fillStyle = gl; ctx.shadowColor = C.verde; ctx.shadowBlur = 25; ctx.fill(); ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.ellipse(cx, top, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.font = "800 30px Montserrat, sans-serif";
    ctx.shadowColor = "#000"; ctx.shadowBlur = 8; ctx.fillText(`${cargados}`, cx, top + alto / 2 + 18); ctx.font = "600 14px Montserrat, sans-serif"; ctx.fillStyle = "#e9ffe9";
    ctx.fillText("filas cargadas", cx, top + alto / 2 + 42); ctx.shadowBlur = 0; ctx.textAlign = "left";

    // KPIs
    panel(1420, 470, 440, 165, "Indicadores", C.cian);
    const procesados = cargados + estado.rechazados.length;
    const calidad = procesados ? Math.round(cargados / procesados * 100) : 0;
    const kpis = [["Ventas cargadas", "$" + fmt(estado.almacen.ventasTotales), C.verde], ["Rechazados", estado.rechazados.length, C.rojo], ["Calidad de datos", calidad + "%", C.ambar]];
    kpis.forEach(([n, v, col], i) => {
      const x = 1440 + i * 140;
      ctx.fillStyle = col; ctx.font = "800 26px Montserrat, sans-serif"; ctx.fillText(String(v), x, 560);
      ctx.fillStyle = C.tenue; ctx.font = "13px Montserrat, sans-serif"; ctx.fillText(n, x, 590);
    });

    // barras por región
    panel(1420, 655, 440, 240, "Ventas por región", C.ambar);
    const regiones = ["Norte", "Centro", "Sur", "Occidente"];
    const max = Math.max(1, ...regiones.map(r => estado.almacen.porRegion[r] || 0));
    regiones.forEach((r, i) => {
      const v = estado.almacen.porRegion[r] || 0;
      const y = 705 + i * 45, w = 250 * (v / max);
      ctx.fillStyle = C.texto; ctx.font = "15px Montserrat, sans-serif"; ctx.fillText(r, 1440, y + 18);
      ctx.fillStyle = "rgba(255,194,61,.15)"; ctx.fillRect(1540, y + 2, 250, 22);
      ctx.fillStyle = C.ambar; ctx.shadowColor = C.ambar; ctx.shadowBlur = 12; ctx.fillRect(1540, y + 2, w, 22); ctx.shadowBlur = 0;
      ctx.fillStyle = "#fff"; ctx.font = "600 13px Consolas, monospace"; ctx.fillText("$" + fmt(v), 1545 + Math.min(w, 160), y + 18);
    });

    // consola
    panel(60, 915, 1000, 145, "Consola ETL", C.borde);
    ctx.font = "14px Consolas, monospace";
    estado.log.slice(-5).forEach((l, i) => { ctx.fillStyle = l.color; ctx.fillText(l.txt.length > 115 ? l.txt.slice(0, 114) + "…" : l.txt, 78, 968 + i * 20); });

    // contenedor de rechazados
    panel(1080, 915, 780, 145, `Rechazados (${estado.rechazados.length})`, C.rojo);
    ctx.font = "13px Consolas, monospace";
    estado.rechazados.slice(-4).forEach((it, i) => {
      ctx.fillStyle = "rgba(255,59,92,.9)";
      ctx.fillText(`${(it.r.datos.id || "—").toString().padEnd(7)} ${PASOS[it.res.pasoFallo].padEnd(10)} ${it.res.motivo}`.slice(0, 100), 1098, 968 + i * 20);
    });

    // registros en movimiento
    for (const it of estado.items) {
      if (it.estado !== "activo" || it.fase === "rechazado" || it.fase === "cargado") continue;
      let color = ORIGEN[it.r.origen].color;
      if (it.fase === "cayendo") color = C.rojo;
      else if (it.fase === "carga" || (it.fase === "tunel" && it.vistoGate >= 4)) color = C.verde;
      ctx.save();
      ctx.shadowColor = color; ctx.shadowBlur = 16; ctx.fillStyle = color;
      roundRect(it.x - 22, it.y - 9, 44, 18, 9); ctx.fill();
      ctx.shadowBlur = 0; ctx.fillStyle = "#04130a"; ctx.font = "700 10px Consolas, monospace"; ctx.textAlign = "center";
      ctx.fillText(String(it.r.datos.id || "???").slice(0, 7), it.x, it.y + 4);
      ctx.restore();
    }
    // burbujas de transformación
    for (const b of estado.burbujas) {
      const k = (t - b.t0) / 1.6;
      ctx.globalAlpha = 1 - k; ctx.fillStyle = b.color; ctx.font = "600 14px Consolas, monospace"; ctx.textAlign = "center";
      ctx.fillText(b.txt.length > 34 ? b.txt.slice(0, 33) + "…" : b.txt, b.x, b.y - k * 30);
      ctx.textAlign = "left"; ctx.globalAlpha = 1;
    }
    for (const pt of estado.particulas) {
      ctx.globalAlpha = Math.max(0, pt.vida); ctx.fillStyle = pt.color; ctx.fillRect(pt.x - 2, pt.y - 2, 4, 4); ctx.globalAlpha = 1;
    }

    // mensaje final
    if (estado.terminado) {
      const k = Math.min(1, (t - estado.tFin) / .6);
      ctx.save(); ctx.globalAlpha = k;
      ctx.fillStyle = "rgba(3,8,5,.9)"; ctx.fillRect(600, 420, 760, 200);
      ctx.strokeStyle = C.verde; ctx.lineWidth = 2; ctx.strokeRect(600, 420, 760, 200);
      const bien = calidad >= 80 && Number.isFinite(estado.almacen.ventasTotales);
      const colF = bien ? C.verde : C.rojo;
      ctx.strokeStyle = colF; ctx.strokeRect(600, 420, 760, 200);
      ctx.textAlign = "center"; ctx.fillStyle = colF; ctx.shadowColor = colF; ctx.shadowBlur = 24;
      ctx.font = "800 44px Montserrat, sans-serif"; ctx.fillText(bien ? "ETL COMPLETADO" : "ETL CON ERRORES", 980, 495); ctx.shadowBlur = 0;
      ctx.fillStyle = C.texto; ctx.font = "20px Montserrat, sans-serif";
      ctx.fillText(`${cargados} filas limpias en el almacén  ·  ${estado.rechazados.length} rechazadas  ·  calidad ${calidad}%`, 980, 545);
      ctx.fillStyle = C.tenue; ctx.font = "16px Montserrat, sans-serif";
      ctx.fillText(bien ? "Datos listos para reportes, dashboards e inteligencia artificial" : "Los datos no están listos: revisa los TODO en etl.js y vuelve a ejecutar", 980, 585);
      ctx.restore();
    }
    if (!estado.corriendo && !GRABAR) {
      ctx.fillStyle = "rgba(0,0,0,.4)"; ctx.fillRect(600, 470, 760, 90);
      ctx.textAlign = "center"; ctx.fillStyle = C.verde; ctx.font = "700 28px Montserrat, sans-serif";
      ctx.fillText("Presiona ▶ INICIAR para ejecutar el ETL", 980, 525); ctx.textAlign = "left";
    }
  }

  /* ---------------- bucle y controles ---------------- */
  reiniciar();
  let velocidad = 1;
  if (GRABAR) {
    document.body.classList.add("grabando");
    window.avanzar = (dt) => { avanzar(dt); dibujar(); return estado.terminado ? estado.t - estado.tFin : -1; };
    dibujar();
  } else {
    let ultimo = performance.now();
    const bucle = (ahora) => {
      const dt = Math.min(.05, (ahora - ultimo) / 1000); ultimo = ahora;
      avanzar(dt * velocidad); dibujar(); requestAnimationFrame(bucle);
    };
    requestAnimationFrame(bucle);
    document.getElementById("btnIniciar").onclick = () => { estado.corriendo = !estado.corriendo; document.getElementById("btnIniciar").textContent = estado.corriendo ? "❚❚ PAUSA" : "▶ INICIAR"; };
    document.getElementById("btnReiniciar").onclick = () => { reiniciar(); document.getElementById("btnIniciar").textContent = "▶ INICIAR"; };
    document.getElementById("selVelocidad").onchange = e => (velocidad = Number(e.target.value));
    document.getElementById("btnSonido").onclick = e => { sonidoActivo = !sonidoActivo; e.target.textContent = sonidoActivo ? "🔊" : "🔇"; };
    document.getElementById("btnDescargar").onclick = () => {
      const filas = estado.almacen.filas;
      if (!filas.length) return alert("Primero ejecuta el ETL.");
      const cols = ["id", "fecha", "trimestre", "cliente", "producto", "cantidad", "precio", "total", "region", "canal"];
      const csv = [cols.join(",")].concat(filas.map(f => cols.map(c => `"${String(f[c]).replace(/"/g, '""')}"`).join(","))).join("\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "almacen_ventas_limpio.csv"; a.click();
    };
  }
})();
