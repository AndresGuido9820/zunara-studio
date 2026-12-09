# Spec de producción de videos para agentes

Usa esta guía cuando te pidan recrear una técnica aprobada de Zunara con un tema nuevo. La producción vive en el workspace hermano `zunara-genvid`. En otro equipo, localiza su copia antes de ejecutar los comandos. Zunara Studio recibe el MP4 para revisión o exportación mediante su [CLI](agents.md).

La [bitácora de diciembre](../production/2026-12-09-video-prototypes.md) registra seis cortes nuevos. El [ejemplo reproducible](../../examples/video-prototypes/README.md) incluye sus escenas, voz, composición y exportación local.

## Selección de receta

El usuario aprobó los prototipos de ciencia en pixel-art, palabras animadas, colibrí en SVG, papercraft y el cinemático 3D silencioso de 46 s. Las versiones iniciales del avatar y el explicador con tarjetas quedaron descartados.

El loop de jaguar quedó rechazado por demasiado básico. La prueba de cámara de la mascota también quedó no aprobada.

Ejecuta los comandos desde la carpeta indicada, relativa a `zunara-genvid`. Los ejemplos usan Node, Chrome y FFmpeg disponibles localmente. Usa un destino nuevo al iterar para conservar la versión revisada.

| Técnica | Receta y entrada | Referencia local y estado |
| --- | --- | --- |
| Ciencia en pixel-art | `pocs/pixel-science/HOWTO.md`. En `cut/`, ajusta `plan.json` y `main.js`, usa Pixelcore con `PX_GPU=vulkan`, captura 270 × 480 con los scripts del HOWTO y compón el zoom con `make_video.sh`. | `pocs/pixel-science/out/pixel_science.mp4` (12 s, luz calculada). `pixel-herida/out/herida.mp4` (38 s, historia aprobada, render procedural con Pillow). Para el largo, lee `pixel-herida/BRIEF.md`, `loop.json` y `render.py` antes de trasladar las escenas a Pixelcore. |
| Palabras animadas | `pocs/palabras/`. Edita `scene.html`; instala con `npm ci` si faltan dependencias, extrae muestras con `node render.mjs stills 1.5 6 12` y exporta con `node render.mjs video out/palabras_revision.mp4`. | `pocs/palabras/out/palabras.mp4` (14,5 s). Conserva la lectura de las palabras durante el movimiento de cámara. |
| Colibrí en SVG | `pocs/pelican-style/HOWTO.md`. Trabaja en `scene.html`, prueba cuadros con `node render.mjs stills 4.9 8.2 13.6` y exporta con `node render.mjs video out/colibri_revision.mp4`. | `pocs/pelican-style/out/colibri.mp4` (14,5 s). Conserva el dibujo progresivo y la transición de estilo. |
| Papercraft pop-up | `pocs/papercraft/HOWTO.md`. Monta geometría plegable en `scene.js`; usa la skill Papercraft y su `capture.py` con `film:timeline=13,30 --size reel --audio --png-frames`. | `pocs/papercraft/out/papercraft_v2_procedural.mp4` (13 s). El HOWTO describe la escena y la captura. Comprueba el montaje de la variante si necesitas reproducir exactamente ese MP4. |
| Avatar local, experimental | `pocs/avatar-local/HOWTO.md` y `pocs/avatar-local/REFERENCIAS.md`. Las pruebas usaron Kokoro, MuseTalk y SadTalker. La siguiente prueba debe evaluar una actuación completa en plano medio. | **V1, v2 y v3 rechazadas por el usuario.** Antes de aprobar otra versión, revisa con sonido los gestos, la sincronía labial y la estabilidad del rostro y las manos. |
| Cinemático 3D | `cine/PROCEDURE.md`. Usa Blender EEVEE para escenas 3D y `scenes/finish.py` para placas ilustradas, rótulos y montaje. El procedimiento incluye los comandos y la verificación de la edición de 46 s. | `cine/out/cine_borrador.mp4` (46 s, 1080 × 1920, 30 fps, sin audio). Versión aprobada por el usuario. |
| Historias animadas de científicos | `pocs/cuento-cientifico/REVISION-ZELVA.md`. Parte de la dirección por plano y comprueba la actuación del personaje antes de montar. | **V1 y v2 rechazadas.** Queda por validar la nueva prueba de actuación. |
| Caricatura dibujada con código | `pocs/caroline-toon/PRUEBA.md`. Poses y expresiones en Canvas, captura determinista con Chrome y montaje con FFmpeg. Cambia de encuadre para mostrar acción, descubrimiento y reacción. | `pocs/caroline-toon/out/caroline-toon.mp4` (6,8 s, sin voz). **Aprobada.** |

### Cinemático 3D

1. Desde `cine/`, conserva el diseño del personaje entre planos y fija el eje del lente para que coincida al pasar de un material a otro. Consulta `out/SHOTLIST.md` como plan de 58 s y `work/stills/PROMPTS.md` para las placas originales.
2. Previsualiza los bloques 3D con `blender -b -t 4 --python scenes/orbit.py -- --preview` y repite con `scenes/loop.py`. Quita `--preview` para renderizar las secuencias. Si cambias la escena, guarda los nuevos fotogramas en una copia de trabajo limpia, porque el render omite PNG ya existentes.
3. Ejecuta `python scenes/finish.py <bloque>` por separado para `orbit`, `morph`, `loop`, `paper` y `end`. Para reconstruir la edición aprobada, concatena en ese orden los MP4 de `work/` con FFmpeg y exporta solo la pista de video. Los bloques duran 5, 8, 11, 14 y 8 s. La biblioteca, la vagoneta y el montaje con audio pertenecen al plan más largo.
4. Comprueba consecutivamente el lente al pasar de órbita a placas, la lectura de los carriles y los rótulos de papel. Verifica 46 s, 30 fps, 1080 × 1920 y la ausencia de audio si buscas la misma edición.

### Cuento 2.5D en desarrollo

El [tutorial de Tryahd](https://x.com/tryahdd/status/2129662960574296278) muestra el contraste entre versiones mediante fotogramas y comprobaciones por plano. Para `pocs/cuento-25d`, revisa que el personaje correcto siga en cuadro, que la cabeza quede entera, que el subtítulo no tape la boca y que el set conserve escala y continuidad. Corrige esos problemas en vistas previas antes de exportar.

## Loop de producción

Para un corto narrativo animado de aproximadamente un minuto, usa `pocs/ultima-senal/LOOP-MINUTO.md` en `zunara-genvid`. Define entregas por agente y pruebas separadas de historia con voz, actuación muda y montaje final.

1. Define tema, formato, duración, acción por plano y criterios verificables. Para una prueba de estilo, usa primero 10–15 s y una sola idea visual.
2. Conserva un brief y un plan de planos. Elige una receta de la tabla y exporta una prueba con escenas y recursos propios.
3. Verifica con FFprobe la resolución, fps, duración y pistas. Decodifica el archivo completo con FFmpeg. Revisa una hoja de contacto y los momentos clave a tamaño de teléfono. Para voz o música, revisa también la reproducción con sonido.
4. Registra el estado y el problema concreto por segundo. Desde la raíz de `zunara-genvid`, `python loop/check_video.py <proyecto>` genera medidas y una hoja para proyectos con `loop.json`. El loop también requiere revisión visual independiente antes de marcar el objetivo como cumplido.
5. Itera sobre el defecto detectado. Entrega el MP4, la hoja de contacto y la receta con dependencias, comandos, decisiones y límites observados.

## Duración observada

| Referencia | Duración |
| --- | ---: |
| 8bit Sciences, copia local `cine/refs/vynq.mp4` | 26 s |
| [Webtoon de Rez](https://x.com/RezAIT00/status/2125625555328405599) | 22 s |
| [Explicador Vox](https://x.com/Bruceisrich/status/2129928851094388986) | 44 s |
| [Corto ilustrado](https://x.com/chetaslua/status/2122095074968469720) y [Words / Matrix](https://x.com/chetaslua/status/2129901556812435675) | 52 y 64 s |
| [Tryahd](https://x.com/tryahdd/status/2129701479476810057), [Caesar](https://x.com/caesarscales/status/2125632809008250970) y [Bruce](https://x.com/Bruceisrich/status/2129173796607209872) | 61, 61 y 78 s |
| [Tutorial de Zelva](https://x.com/youhatefive/status/2129963676463456568) | 16:17, duración del tutorial |

Son muestras concretas. Como punto de partida para Zunara, usa 25–40 s en un explicador visual sin narración y 45–75 s en una historia narrada si el guion lo necesita.
