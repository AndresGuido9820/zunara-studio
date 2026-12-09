# Bitácora de producción · 8 y 9 de diciembre de 2026

Se produjeron cinco piezas originales y una revisión de *La primera señal*. Todos los cortes de
esta tanda están en revisión. La aprobación previa corresponde a los prototipos usados como
referencia en la [guía de producción](../guides/video-prototypes.md).

## Cortes

| Video | Duración | Técnica y decisiones |
| --- | --- | --- |
| 01 · La gravedad de las palabras | 16 s | Tipografía orbital en Canvas. El texto de lectura queda sobre un degradado para que las palabras en órbita no lo tapen. |
| 02 · La tinta aprendió a nadar | 16 s | Trazos SVG progresivos, mancha de tinta y transición a facetas. La mantarraya mantiene la silueta entre los cambios de técnica y empieza a nadar en el plano final. |
| 03 · El eco dibuja la noche | 16 s | Pixel art procedural con Pillow a 270 × 480. El pulso sale en naranja, el eco vuelve en verde y revela una roca. La salida conserva el borde del píxel. |
| 04 · El faro de papel | 20 s | Pop-up con bisagras y reloj fijo de Papercraft. El libro abre, se levantan la isla y el faro y el haz se orienta hacia el velero. Render WebGL en la RTX 2050. |
| 05 · La primera señal, v1 | 20 s | Sonda en un cráter, diafragma animado, cambios de material y haz final. Render WebGL en la RTX 2050. La revisión pidió más variedad visual, ilustraciones generadas y el efecto de escritura del original. |
| 05 · La primera señal, v2 ilustrada | 30 s | Cuatro imágenes de ImageGen, cortes alineados por el lente, tres trayectorias animadas y cierre con croquis, notas y subrayado sobre papel. |

## La primera señal, montaje ilustrado

- **0–5 s.** Acercamiento a la sonda en el cráter y encendido del lente.
- **5–10.4 s.** Bordado, cobre grabado, mosaico y regreso al fotograma del cráter. El encuadre
  se ajusta por imagen para que el lente sirva de referencia entre cortes.
- **10.4–20 s.** Tres rutas de luz. Dos fallan y la tercera sale por encima de la cresta.
- **20–30 s.** El croquis se dibuja sobre papel. Aparecen en orden las tres notas y el cierre
  reserva tiempo para leer «Recibida» y su subrayado. La mezcla incluye un roce de lápiz durante
  los trazos y el texto.

La referencia directa fue la edición local aprobada de *Harness²*, el cinemático de Google
Research, junto con sus bloques de montaje y su receta. El registro de esa producción identifica
ImageGen como generador de las imágenes. Las referencias originales de X influyeron a través
del prototipo anterior. La sesión no incluyó un análisis nuevo de los videos de X.

## Audio y revisión

Las seis exportaciones son H.264 a 1080 × 1920 y 30 fps, con AAC estéreo a 48 kHz. La voz
se generó con Kokoro 82M en la RTX 2050 y fonemas `es-419`. Se compusieron música y efectos
procedurales para cada pieza. Se revisaron fotogramas a tamaño de teléfono, se inspeccionaron
las pistas con FFprobe y se decodificó cada MP4 completo. La transcripción local de Whisper
recuperó las frases completas de la versión ilustrada.

El [ejemplo reproducible](../../examples/video-prototypes/README.md) contiene las escenas, la
mezcla, el guion por segundos, los originales de ImageGen y sus prompts. Los másteres de video
se conservaron en el espacio de producción local, fuera del control de versiones.
