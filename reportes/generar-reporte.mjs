#!/usr/bin/env node
// Genera el reporte de progreso de WritingTeacher.
// Lee drills/**/*.md, parsea su frontmatter y produce:
//   - reportes/reporte-AAAA-MM-DD.md  (tabla por técnica + graduación)
//   - reportes/araña-AAAA-MM-DD.svg   (gráfico de araña de las 5 virtudes)
// Sin dependencias externas. Uso:
//   node reportes/generar-reporte.mjs [--tecnica <slug>]

import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIR_DRILLS = join(RAIZ, "drills");
const DIR_REPORTES = join(RAIZ, "reportes");
const UMBRAL = 80;          // % de fidelidad para "lograr" un drill
const RACHA_GRADUACION = 5; // drills consecutivos ≥ umbral para dominar
const VIRTUDES = [
  "concrecion",
  "mostrar-no-explicar",
  "ritmo",
  "honestidad-emocional",
  "economia",
];

// --- args ---
const args = process.argv.slice(2);
const idxTec = args.indexOf("--tecnica");
const filtroTecnica = idxTec >= 0 ? args[idxTec + 1] : null;

// --- recolectar archivos .md de drills (recursivo) ---
function listarMarkdown(dir) {
  let out = [];
  let entradas;
  try {
    entradas = readdirSync(dir);
  } catch {
    return out;
  }
  for (const e of entradas) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) out = out.concat(listarMarkdown(p));
    else if (e.endsWith(".md")) out.push(p);
  }
  return out;
}

// --- parser mínimo de frontmatter YAML (solo lo que usamos) ---
function parseFrontmatter(texto) {
  const m = texto.match(/^---\s*\n([\s\S]*?)\n---/);
  if (!m) return null;
  const lineas = m[1].split("\n");
  const data = {};
  let bloque = null; // nombre de la clave-objeto activa (ej. "virtudes")
  for (const linea of lineas) {
    if (!linea.trim()) continue;
    const indentado = /^\s+/.test(linea);
    const mm = linea.match(/^\s*([\w-]+):\s*(.*)$/);
    if (!mm) continue;
    const clave = mm[1];
    const valor = mm[2].trim();
    if (indentado && bloque) {
      data[bloque][clave] = isNaN(Number(valor)) ? valor : Number(valor);
    } else if (valor === "") {
      bloque = clave;
      data[clave] = {};
    } else {
      bloque = null;
      data[clave] = isNaN(Number(valor)) ? valor : Number(valor);
    }
  }
  return data;
}

const archivos = listarMarkdown(DIR_DRILLS);
const drills = [];
for (const ruta of archivos) {
  const fm = parseFrontmatter(readFileSync(ruta, "utf8"));
  if (!fm || fm.tipo !== "drill") continue;
  if (filtroTecnica && fm.tecnica !== filtroTecnica) continue;
  drills.push(fm);
}

if (drills.length === 0) {
  console.log(
    "No hay drills con frontmatter válido todavía" +
      (filtroTecnica ? ` para la técnica "${filtroTecnica}".` : ".")
  );
  console.log("Haz tu primer /drill y vuelve a correr el reporte.");
  process.exit(0);
}

// ordenar por fecha (luego por título) para calcular rachas
drills.sort((a, b) =>
  String(a.fecha).localeCompare(String(b.fecha)) ||
  String(a.titulo).localeCompare(String(b.titulo))
);

// --- agrupar por técnica ---
const porTecnica = new Map();
for (const d of drills) {
  if (!porTecnica.has(d.tecnica)) porTecnica.set(d.tecnica, []);
  porTecnica.get(d.tecnica).push(d);
}

function rachaFinal(lista) {
  let r = 0;
  for (let i = lista.length - 1; i >= 0; i--) {
    if (Number(lista[i].fidelidad) >= UMBRAL) r++;
    else break;
  }
  return r;
}

// --- tabla markdown ---
const hoy = new Date().toISOString().slice(0, 10);
let md = `# Reporte de progreso — ${hoy}\n\n`;
if (filtroTecnica) md += `> Filtrado a la técnica: \`${filtroTecnica}\`\n\n`;
md += `Total de drills: **${drills.length}**\n\n`;
md += `| Técnica | Drills | Fidelidad prom. | Racha ≥${UMBRAL}% | Estado |\n`;
md += `|---|---|---|---|---|\n`;
for (const [tec, lista] of porTecnica) {
  const prom = Math.round(
    lista.reduce((s, d) => s + Number(d.fidelidad || 0), 0) / lista.length
  );
  const racha = rachaFinal(lista);
  const estado =
    racha >= RACHA_GRADUACION
      ? "✅ dominada"
      : `practicando (${racha}/${RACHA_GRADUACION})`;
  md += `| ${tec} | ${lista.length} | ${prom}% | ${racha} | ${estado} |\n`;
}

// --- promedio de virtudes (sobre todos los drills del conjunto) ---
const promVirtudes = {};
for (const v of VIRTUDES) {
  const vals = drills
    .map((d) => Number(d.virtudes?.[v]))
    .filter((n) => !isNaN(n));
  promVirtudes[v] = vals.length
    ? vals.reduce((s, n) => s + n, 0) / vals.length
    : 0;
}

md += `\n## Virtudes (promedio, escala 1–5)\n\n`;
md += `| Virtud | Promedio |\n|---|---|\n`;
for (const v of VIRTUDES) md += `| ${v} | ${promVirtudes[v].toFixed(1)} |\n`;
md += `\nGráfico de araña: \`araña-${hoy}.svg\`\n`;

// --- SVG araña ---
function generarArania(valores) {
  const N = VIRTUDES.length;
  const cx = 250, cy = 250, R = 170, max = 5;
  const ang = (i) => (Math.PI * 2 * i) / N - Math.PI / 2;
  const punto = (i, r) => [cx + r * Math.cos(ang(i)), cy + r * Math.sin(ang(i))];

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="500" height="520" font-family="sans-serif">\n`;
  svg += `<rect width="500" height="520" fill="white"/>\n`;
  svg += `<text x="250" y="28" text-anchor="middle" font-size="18" font-weight="bold">Virtudes — promedio</text>\n`;

  // anillos
  for (let g = 1; g <= max; g++) {
    const pts = VIRTUDES.map((_, i) => punto(i, (R * g) / max).map((n) => n.toFixed(1)).join(",")).join(" ");
    svg += `<polygon points="${pts}" fill="none" stroke="#ddd"/>\n`;
  }
  // ejes + etiquetas
  VIRTUDES.forEach((v, i) => {
    const [x, y] = punto(i, R);
    svg += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#ccc"/>\n`;
    const [lx, ly] = punto(i, R + 24);
    const anchor = Math.abs(lx - cx) < 1 ? "middle" : lx > cx ? "start" : "end";
    svg += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}" font-size="11" dominant-baseline="middle">${v} (${valores[v].toFixed(1)})</text>\n`;
  });
  // polígono de datos
  const pts = VIRTUDES.map((v, i) => punto(i, (R * valores[v]) / max).map((n) => n.toFixed(1)).join(",")).join(" ");
  svg += `<polygon points="${pts}" fill="rgba(70,130,220,0.35)" stroke="rgb(70,130,220)" stroke-width="2"/>\n`;
  svg += `</svg>\n`;
  return svg;
}

const sufijo = filtroTecnica ? `-${filtroTecnica}` : "";
const rutaMd = join(DIR_REPORTES, `reporte-${hoy}${sufijo}.md`);
const rutaSvg = join(DIR_REPORTES, `araña-${hoy}${sufijo}.svg`);
writeFileSync(rutaMd, md);
writeFileSync(rutaSvg, generarArania(promVirtudes));

console.log(md);
console.log(`\nEscrito: ${rutaMd}`);
console.log(`Escrito: ${rutaSvg}`);
