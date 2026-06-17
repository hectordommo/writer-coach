---
name: reporte
description: Genera el reporte de progreso (gráfico de araña de virtudes + drills por técnica y estado de graduación).
---

# /reporte — Registro de progreso

Genera el reporte a pedido leyendo los drills.

## Flujo

1. Corre el script:
   ```bash
   node reportes/generar-reporte.mjs
   ```
2. El script escanea `drills/**/*.md`, lee el frontmatter y produce en `reportes/`:
   - `reporte-AAAA-MM-DD.md` — tabla por técnica: nº de drills, promedio de fidelidad,
     estado (practicando/dominada) y racha de drills ≥80%.
   - `araña-AAAA-MM-DD.svg` — gráfico de araña con el promedio de las 5 virtudes.
3. Muestra al usuario la tabla y dile que abra el .svg para ver la gráfica.

Si el usuario quiere el araña de un solo drill o de una sola técnica, pásale el filtro:
```bash
node reportes/generar-reporte.mjs --tecnica describir-y-avanzar
```
