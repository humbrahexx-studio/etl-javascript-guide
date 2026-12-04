/* =========================================================
   ETL — Extraer · Transformar · Cargar
   Práctica de Humbrahexx Studio (versión PRÁCTICA — complétala)
   ---------------------------------------------------------
   Este archivo contiene SOLO la lógica del proceso ETL.
   La animación vive en simulacion.js y usa estas funciones.
   ========================================================= */

const PASOS = ["Validar", "Limpiar", "Normalizar", "Deduplicar", "Enriquecer"];

const REGIONES = {
  norte: "Norte", nte: "Norte",
  sur: "Sur",
  centro: "Centro", ctr: "Centro",
  occidente: "Occidente", occ: "Occidente"
};

const MESES = { ene: 1, feb: 2, mar: 3, abr: 4, may: 5, jun: 6, jul: 7, ago: 8, sep: 9, oct: 10, nov: 11, dic: 12 };

/* ---------- utilidades ---------- */
function parseCSVLine(linea) {
  const campos = [];
  let actual = "", entreComillas = false;
  for (let i = 0; i < linea.length; i++) {
    const c = linea[i];
    if (c === '"' && actual === "" && !entreComillas) { entreComillas = true; continue; }
    if (c === '"' && entreComillas) { entreComillas = false; continue; }
    if (c === "," && !entreComillas) { campos.push(actual); actual = ""; continue; }
    actual += c;
  }
  campos.push(actual);
  return campos;
}

function tipoTitulo(texto) {
  return texto.toLowerCase().replace(/(^|\s)(\p{L})/gu, (m, esp, letra) => esp + letra.toUpperCase());
}

/* =========================================================
   1) EXTRAER: leer cada fuente y llevarla a un formato común
   ========================================================= */
function extraer(fuentes) {
  const registros = [];

  // Fuente 1: archivo CSV de la tienda física
  const lineas = fuentes.tiendaCSV.trim().split("\n");
  const cabecera = parseCSVLine(lineas.shift()).map(c => c.trim());
  for (const linea of lineas) {
    const valores = parseCSVLine(linea);
    const fila = {};
    cabecera.forEach((col, i) => (fila[col] = valores[i]));
    registros.push({ origen: "tienda", crudo: linea, datos: fila });
  }

  // Fuente 2: API JSON de la tienda en línea (otros nombres de campo)
  for (const o of fuentes.apiJSON) {
    registros.push({
      origen: "online",
      crudo: JSON.stringify(o),
      datos: {
        id: o.order_id,
        fecha: o.created_at,
        cliente: o.customer ? o.customer.name : "",
        producto: o.item,
        cantidad: o.qty,
        precio: o.unit_price,
        region: o.zone
      }
    });
  }

  // Fuente 3: log de texto de la app móvil
  for (const linea of fuentes.appLOG.trim().split("\n")) {
    const m = linea.match(/^\[(.+?)\]\s+VENTA\s+(.*)$/);
    if (!m) { registros.push({ origen: "app", crudo: linea, datos: { _ilegible: true } }); continue; }
    const campos = { fecha: m[1] };
    for (const par of m[2].match(/(\w+)=("[^"]*"|\S+)/g)) {
      const [clave, ...resto] = par.split("=");
      campos[clave] = resto.join("=").replace(/"/g, "");
    }
    registros.push({
      origen: "app",
      crudo: linea,
      datos: { id: campos.id, fecha: campos.fecha, cliente: campos.cliente, producto: campos.producto,
               cantidad: campos.cant, precio: campos.precio, region: campos.region }
    });
  }
  return registros;
}

/* =========================================================
   2) TRANSFORMAR: cada paso recibe el registro y devuelve
      { d: registro, detalle: "qué cambió" } o lanza un error
   ========================================================= */
function validar(d) {
  if (d._ilegible) throw new Error("línea ilegible");
  // TODO 1: rechaza el registro si NO tiene id  →  throw new Error("sin id")
  // TODO 2: convierte d.cantidad a número entero. Si no es un entero mayor a 0,
  //         lanza un error con el texto: `cantidad inválida: "${d.cantidad}"`
  //         Pista: Number("tres") devuelve NaN y Number.isInteger(NaN) es false.
  return { d, detalle: "sin validar" };
}

function limpiar(d) {
  // TODO 3: el precio llega como "$1,250.00", "1250 MXN" o 1250.
  //         Quita "$", comas, espacios y "MXN" y conviértelo a número.
  //         Si el resultado no es un número válido mayor a 0 lanza: `precio inválido: "${d.precio}"`
  //         Pista: String(d.precio).replace(/[$,\s]|MXN/g, "")
  // TODO 4: quita espacios al inicio y final del cliente (trim) y escríbelo en formato
  //         "Nombre Apellido" con tipoTitulo(). Si queda vacío usa "Cliente anónimo".
  return { d, detalle: "sin limpiar" };
}

function normalizarFecha(texto) {
  texto = String(texto).trim();
  let m;
  if ((m = texto.match(/^(\d{4})-(\d{2})-(\d{2})$/))) return `${m[1]}-${m[2]}-${m[3]}`;
  // TODO 5: soporta también el formato "dd/mm/aaaa"  (ej. 15/03/2026 → 2026-03-15)
  // TODO 6: soporta "Mmm d aaaa" (ej. "Mar 5 2026" → 2026-03-05) usando el objeto MESES
  return null;
}

function normalizar(d) {
  const fecha = normalizarFecha(d.fecha);
  if (!fecha) throw new Error(`fecha inválida: "${d.fecha}"`);
  // TODO 7: unifica la región usando el diccionario REGIONES
  //         (" NORTE ", "Nte" y "norte" deben terminar como "Norte").
  //         Si no existe en el diccionario lanza: `región desconocida: "${d.region}"`
  return { d: { ...d, fecha }, detalle: `${d.fecha} → ${fecha}` };
}

function deduplicar(d, contexto) {
  // TODO 8: si contexto.vistos ya tiene d.id lanza `duplicado: ${d.id}`;
  //         si no, agrégalo con contexto.vistos.add(d.id)
  return { d, detalle: "sin revisar duplicados" };
}

function enriquecer(d) {
  const total = Math.round(d.cantidad * d.precio * 100) / 100;
  const trimestre = "T" + Math.ceil(Number(d.fecha.slice(5, 7)) / 3);
  return { d: { ...d, total, trimestre }, detalle: `total = ${total}` };
}

const FUNCIONES_PASO = [validar, limpiar, normalizar, deduplicar, enriquecer];

function transformar(registro, contexto) {
  const traza = [];
  let d = registro.datos;
  for (let i = 0; i < FUNCIONES_PASO.length; i++) {
    try {
      const r = FUNCIONES_PASO[i](d, contexto);
      d = r.d;
      traza.push({ paso: PASOS[i], detalle: r.detalle });
    } catch (e) {
      return { ok: false, pasoFallo: i, motivo: e.message, traza };
    }
  }
  return { ok: true, final: { ...d, canal: registro.origen }, traza };
}

/* =========================================================
   3) CARGAR: guardar en el "almacén de datos" (data warehouse)
   ========================================================= */
function cargar(almacen, fila) {
  almacen.filas.push(fila);
  almacen.ventasTotales += fila.total;
  almacen.porRegion[fila.region] = (almacen.porRegion[fila.region] || 0) + fila.total;
  almacen.porCanal[fila.canal] = (almacen.porCanal[fila.canal] || 0) + fila.total;
}
