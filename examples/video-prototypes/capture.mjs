import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { homedir } from 'node:os';

const here = resolve(dirname(fileURLToPath(import.meta.url)),process.env.ZUNARA_STAGE_DIR || '.');
const companion = process.env.ZUNARA_GENVID || resolve(homedir(), 'zunara-genvid');
const require = createRequire(resolve(companion, 'pocs/palabras/package.json'));
const puppeteer = require('puppeteer-core');
const [scene, ffmpeg, ...sampleTimes] = process.argv.slice(2);
const frameCount = 30 * Number(process.env.ZUNARA_STAGE_SECONDS || 16);
if (!scene || !ffmpeg || !Number.isSafeInteger(frameCount) || frameCount < 1) {
  throw new Error('Usage: node capture.mjs <scene> <ffmpeg> [preview seconds]');
}
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  userDataDir: resolve(here, `chrome-profile-${process.pid}`),
  headless: true,
  args: ['--allow-file-access-from-files', '--disable-background-networking', '--no-first-run', '--ignore-gpu-blocklist', '--enable-gpu-rasterization'],
  defaultViewport: {width:720,height:1280},
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(pathToFileURL(resolve(here, 'stage.html')).href + `?scene=${scene}`);
  await page.evaluate(() => window.ready);
  if (errors.length) throw new Error(errors.join('\n'));
  const graphics = await page.evaluate(() => window.graphics?.());
  if (graphics) console.log(`${scene}: ${graphics}`);
  async function frame(time, mime) {
    if (errors.length) throw new Error(errors.join('\n'));
    const encoded = await page.evaluate((t, type) => {
      window.renderFrame(t);
      return document.querySelector('canvas').toDataURL(type, .96).split(',')[1];
    }, time, mime);
    return Buffer.from(encoded,'base64');
  }
  if (sampleTimes.length) {
    for (const time of sampleTimes) {
      await writeFile(resolve(here, `${scene}-${time}.png`), await frame(+time,'image/png'));
    }
  } else {
    const video = spawn(ffmpeg, ['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-',
      '-vf','scale=1080:1920:flags=lanczos','-an','-c:v','libx264','-threads','3','-preset','fast','-crf','18',
      '-pix_fmt','yuv420p','-movflags','+faststart',resolve(here,`${scene}-picture.mp4`)], {stdio:['pipe','ignore','inherit']});
    const close = once(video,'close');
    for (let i=0;i<frameCount;i++) {
      if (!video.stdin.write(await frame(i/30,'image/jpeg'))) await once(video.stdin,'drain');
      if (i%120===0) console.log(scene,i);
    }
    video.stdin.end();
    if ((await close)[0]!==0) throw new Error('Falló FFmpeg');
  }
} finally {
  await browser.close();
}
