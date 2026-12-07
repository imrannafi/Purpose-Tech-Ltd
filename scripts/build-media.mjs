// Hero swirl: animated GIF (8.8 MB) -> slow, smooth looping WebM (VP9) + MP4 (H.264) + poster.
// The source is slowed to ~55 % speed and motion-interpolated back up to 30 fps,
// so the slower movement stays fluid instead of stepping frame to frame.
// Uses the ffmpeg binary from the `ffmpeg-static` dev dependency.
import sharp from 'sharp';
import ffmpeg from 'ffmpeg-static';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const src = 'assets-src/swirl-source.gif';
const out = 'public/media';
const SLOW = 1.8; // playback length multiplier (1.8 = 55 % speed)
fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync(out)) fs.rmSync(`${out}/${f}`);

const run = (args) => execFileSync(ffmpeg, ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });

// 1. One slowed + motion-interpolated master (lossless intermediate).
const master = 'assets-src/.swirl-master.mkv';
run([
  '-i', src, '-vf',
  `fps=30,scale=1280:-2:flags=lanczos,setpts=${SLOW}*PTS,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1`,
  '-c:v', 'ffv1', '-an', master,
]);

// 2. Web encodes at two sizes.
for (const [w, tag] of [[1280, ''], [720, '-sm']]) {
  const vf = `scale=${w}:-2:flags=lanczos,format=yuv420p`;
  run(['-i', master, '-vf', vf, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '33', '-row-mt', '1', '-an', `${out}/hero-swirl${tag}.webm`]);
  run(['-i', master, '-vf', vf, '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-profile:v', 'high', '-movflags', '+faststart', '-an', `${out}/hero-swirl${tag}.mp4`]);
}
fs.rmSync(master);
await sharp(src, { page: 0 }).resize({ width: 1280 }).webp({ quality: 82 }).toFile(`${out}/hero-swirl-poster.webp`);
for (const f of fs.readdirSync(out)) console.log(f, (fs.statSync(`${out}/${f}`).size / 1024).toFixed(0) + ' KB');
