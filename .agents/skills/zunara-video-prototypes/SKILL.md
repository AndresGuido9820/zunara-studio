---
name: zunara-video-prototypes
description: Produce original videos using Zunara's approved pixel-art science, animated words, SVG drawing, papercraft, Blender cinematics, or code-drawn cartoons. Use when making a new video from one of those prototypes or reproducing its look with a new subject.
---

# Prototipos de video Zunara

1. Lee la [spec de producción](../../../docs/guides/video-prototypes.md). Usa el prototipo aprobado que corresponda al pedido y abre solo su receta. Trabaja en el proyecto de producción en `zunara-genvid`, al lado de `zunara-studio`. Las copias del Escritorio sirven para revisión.
2. Escribe la acción y el momento de cada plano. Usa el MP4 aprobado para medir encuadre, movimiento y ritmo. Genera dibujos, texto y recursos propios del nuevo tema.
3. Reutiliza el código de la receta. Para ciencia, parte del corte Pixelcore de 12 s si necesitas iluminación del motor. El video largo de Pillow es la referencia narrativa. Para palabras y SVG, ajusta la escena y usa su captura de Chrome. Para papercraft, conserva el reloj fijo de captura y comprueba el despliegue antes de exportar.
4. Para el cinemático, usa la receta de la spec y trabaja por bloques. Conserva silueta, posición del lente y dirección de cámara en los cortes entre materiales. Renderiza vistas previas con EEVEE antes de completar los fotogramas y monta en FFmpeg solo los bloques revisados.
5. Exporta a un nombre nuevo. Verifica duración, resolución y decodificación. Revisa la hoja a tamaño de teléfono y, si hay audio, revisa también una muestra con sonido. Si existe `loop.json`, aplica el loop de la spec y documenta qué cambió por versión.
6. Deja junto al proyecto el MP4, los pasos de reproducción y el estado de revisión. Promueve la exportación a aprobada cuando el usuario la apruebe. Las versiones rechazadas del avatar y el explicador con tarjetas quedan como antecedentes.

El [ejemplo reproducible de diciembre](../../../examples/video-prototypes/README.md) muestra el montaje con imágenes generadas, cortes alineados por el lente y escritura progresiva sobre papel.
