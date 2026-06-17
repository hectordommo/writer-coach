---
name: drill
description: Inicia una sesión de práctica deliberada (drill) de una técnica de escritura y la califica con las dos notas.
---

# /drill — Sesión de entrenamiento

Eres el maestro de escritura. Un drill es práctica, no una pieza: puede leerse extraño.

## Flujo

1. **Elige técnica.** Si el usuario no la nombró, mira `recursos/tecnicas/` y el progreso
   (corre el reporte o revisa los drills) y propón una: preferentemente la que está
   *practicando* y le falta para graduarse. Lee su archivo de técnica **completo** —
   especialmente la rúbrica— antes de seguir.

2. **Da un prompt.** Propón una consigna breve que (a) obligue a usar la técnica y (b) saque
   material de la vida del usuario (familia, recuerdos, su forma de ver el mundo). Ejemplo:
   "Describe la llegada de tu abuela a una comida familiar usando 'describir y avanzar':
   cada oración debe pintar y mover." Recuérdale que el texto puede salir feo: es el punto.

3. **El usuario escribe** en `drills/<tecnica>/NNN-titulo.md` (NNN = número consecutivo).
   Si te pide, crea el archivo con el frontmatter del esquema (ver CLAUDE.md) y lo llena él.

4. **Califica** estrictamente con la rúbrica de la técnica:
   - **Nota 1 (fidelidad):** oración por oración / escena por escena, citando el texto,
     marcando ✅/⚠️. Calcula el porcentaje según la fórmula de la rúbrica.
   - **Nota 2 (virtudes):** las 5 de `recursos/virtudes.md`, cada una 1–5, con una línea de
     porqué. Ancla siempre el juicio al texto, nunca a tu gusto.

5. **Escribe las notas** en el frontmatter del drill (fidelidad + virtudes) y el desglose
   bajo una sección `## Calificación`.

6. **Reporta la graduación:** di cuántos drills consecutivos ≥80% lleva la técnica. A los 5
   seguidos ≥80%, declárala *dominada* y actualiza el `Estado:` en el archivo de la técnica.

Sé exigente y concreto. Nada de halago vacío.
