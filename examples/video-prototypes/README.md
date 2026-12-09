# Reproducir los prototipos de diciembre

Estos ejemplos generan seis cortes verticales con voces locales y música sintetizada. La
[bitácora del 8 y 9 de diciembre](../../docs/production/2026-12-09-video-prototypes.md) explica
qué técnica se probó en cada uno y cómo se revisaron las exportaciones.

## Preparación en Windows

Necesitas Node.js, Chrome, FFmpeg junto a FFprobe, Python con Pillow y el entorno Kokoro del
proyecto hermano `zunara-genvid`. Los scripts usan ese proyecto desde el perfil de usuario por
defecto. Si está en otro sitio, ajusta `ZUNARA_GENVID`. El render del navegador usa Puppeteer
Core instalado en `pocs/palabras`. Kokoro usa la caché local del prototipo de avatar y los
fonemas de español latinoamericano de eSpeak NG. Una GPU CUDA es opcional para sintetizar la voz.

Solo para el faro y la primera edición de la sonda, copia estos recursos de
`zunara-genvid/pocs/papercraft` a `paper-and-3d/`, conservando sus subcarpetas:

- `vendor/three.module.js` y `vendor/three.core.js`
- `lib/paper-motion.js`

Las cuatro imágenes originales del montaje ilustrado están en `illustrated-signal/assets/`, con sus
[prompts](illustrated-signal/prompts.txt). Las fuentes incluyen sus licencias OFL en `fonts/`.

## Exportar

Ejecuta desde `examples/video-prototypes`. Cambia la ruta a FFmpeg por la de tu equipo.

```powershell
$env:ZUNARA_GENVID = Join-Path $env:USERPROFILE 'zunara-genvid'
$ffmpeg = 'C:\ruta\a\ffmpeg.exe'
$voicePython = Join-Path $env:ZUNARA_GENVID 'pocs\avatar-local\tools\kokoro\Scripts\python.exe'

# Tipografía, SVG y pixel art
$env:ZUNARA_STAGE_DIR = '.'
$env:ZUNARA_STAGE_SECONDS = '16'
& $voicePython -B audio_work.py . 16
node capture.mjs gravedad $ffmpeg
node capture.mjs manta $ffmpeg
python eco.py $ffmpeg
python finish.py $ffmpeg .

# Papercraft y cinemático WebGL
$env:ZUNARA_STAGE_DIR = 'paper-and-3d'
$env:ZUNARA_STAGE_SECONDS = '20'
& $voicePython -B audio_work.py paper-and-3d 20
node capture.mjs faro $ffmpeg
node capture.mjs senal $ffmpeg
python finish.py $ffmpeg paper-and-3d

# Montaje ilustrado
$env:ZUNARA_STAGE_DIR = 'illustrated-signal'
$env:ZUNARA_STAGE_SECONDS = '30'
& $voicePython -B audio_work.py illustrated-signal 30
node capture.mjs senal_ilustrada $ffmpeg
python finish.py $ffmpeg illustrated-signal
```

Pasa segundos después de `$ffmpeg` para obtener solo fotogramas de revisión, por ejemplo
`node capture.mjs senal_ilustrada $ffmpeg 5.74 7.10 22.32 28.70`. Los MP4 verificados quedan
en `exports/`. El script comprueba duración, resolución, cuadros y pistas y decodifica cada
exportación completa antes de moverla allí. Los tiempos de voz están en los respectivos
`beats.json` y las duraciones de exportación en [editions.json](editions.json).
