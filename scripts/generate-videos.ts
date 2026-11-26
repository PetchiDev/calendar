import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

interface Scene {
  id: string;
  placement: string;
  prompt: string;
  seconds: number;
}

interface JobStatus {
  state: 'pending' | 'done' | 'failed';
  url?: string;
  error?: string;
}

interface IVideoProvider {
  name: string;
  generate(scene: Scene): Promise<string>;
  getStatus(jobId: string): Promise<JobStatus>;
  download(url: string, dest: string): Promise<void>;
}

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
if (existsSync(path.join(ROOT, '.env'))) process.loadEnvFile(path.join(ROOT, '.env'));
const env = (key: string, fallback = '') => process.env[key] ?? fallback;
const ffmpeg = (args: string[]) => execFileSync(env('FFMPEG_PATH', 'ffmpeg'), ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });
const dig = (value: unknown, dotted: string) => dotted.split('.').reduce<unknown>((acc, key) => (acc && typeof acc === 'object' ? (acc as Record<string, unknown>)[key] : undefined), value);

const mockProvider: IVideoProvider = {
  name: 'mock',
  generate: async (scene) => `${scene.id}:${scene.seconds}`,
  getStatus: async (jobId) => ({ state: 'done', url: `mock:${jobId}` }),
  download: async (url, dest) => {
    const seconds = url.split(':').at(-1) ?? '6';
    ffmpeg(['-f', 'lavfi', '-i', `gradients=s=1280x720:c0=0x3b0a0a:c1=0xe8751a:c2=0xd4af37:nb_colors=3:speed=0.02:d=${seconds}`, '-t', seconds, '-pix_fmt', 'yuv420p', dest]);
  },
};

const restProvider = (): IVideoProvider => {
  const base = env('VIDEO_API_BASE_URL').replace(/\/$/, '');
  const key = env('VIDEO_API_KEY');
  if (!base || !key) throw new Error('VIDEO_API_BASE_URL and VIDEO_API_KEY are required for VIDEO_PROVIDER=rest');
  const headers = { 'content-type': 'application/json', authorization: `${env('VIDEO_AUTH_SCHEME', 'Bearer')} ${key}` };
  const list = (name: string, fallback: string) => env(name, fallback).split(',').map((v) => v.trim().toLowerCase());
  const call = async (url: string, init?: RequestInit) => {
    const res = await fetch(url, { ...init, headers });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText} from ${url}: ${(await res.text()).slice(0, 300)}`);
    return res.json() as Promise<unknown>;
  };
  return {
    name: 'rest',
    generate: async (scene) => {
      const extra = JSON.parse(env('VIDEO_EXTRA_JSON', '{}')) as Record<string, unknown>;
      const body = { [env('VIDEO_PROMPT_FIELD', 'prompt')]: scene.prompt, [env('VIDEO_DURATION_FIELD', 'duration')]: scene.seconds, ...extra };
      const json = await call(base + env('VIDEO_CREATE_PATH', '/videos'), { method: 'POST', body: JSON.stringify(body) });
      const id = dig(json, env('VIDEO_ID_FIELD', 'id'));
      if (!id) throw new Error(`No job id in response: ${JSON.stringify(json).slice(0, 300)}`);
      return String(id);
    },
    getStatus: async (jobId) => {
      const json = await call(base + env('VIDEO_STATUS_PATH', '/videos/{id}').replace('{id}', encodeURIComponent(jobId)));
      const state = String(dig(json, env('VIDEO_STATE_FIELD', 'status')) ?? '').toLowerCase();
      if (list('VIDEO_DONE_VALUES', 'succeeded,completed,success,done').includes(state)) return { state: 'done', url: String(dig(json, env('VIDEO_URL_FIELD', 'output.url')) ?? '') };
      if (list('VIDEO_FAILED_VALUES', 'failed,error,canceled,cancelled').includes(state)) return { state: 'failed', error: JSON.stringify(json).slice(0, 300) };
      return { state: 'pending' };
    },
    download: async (url, dest) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Download failed: ${res.status}`);
      writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
    },
  };
};

const pickProvider = (name: string): IVideoProvider => {
  if (name === 'mock') return mockProvider;
  if (name === 'rest') return restProvider();
  throw new Error(`Unknown VIDEO_PROVIDER "${name}". Use "rest" or "mock".`);
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const kb = (file: string) => Math.round(statSync(file).size / 1024);

const run = async (provider: IVideoProvider, scene: Scene, outDir: string, publicBase: string) => {
  const dir = path.join(outDir, scene.id);
  mkdirSync(dir, { recursive: true });
  const raw = path.join(dir, 'raw.mp4');
  console.log(`[${scene.id}] requesting from ${provider.name}`);
  const jobId = await provider.generate(scene);
  const deadline = Date.now() + Number(env('VIDEO_TIMEOUT_MINUTES', '15')) * 60000;
  let status = await provider.getStatus(jobId);
  while (status.state === 'pending') {
    if (Date.now() > deadline) throw new Error(`[${scene.id}] timed out waiting for job ${jobId}`);
    await sleep(Number(env('VIDEO_POLL_SECONDS', '8')) * 1000);
    status = await provider.getStatus(jobId);
  }
  if (status.state === 'failed' || !status.url) throw new Error(`[${scene.id}] generation failed: ${status.error ?? 'no file url'}`);
  await provider.download(status.url, raw);

  const files = { mp4: path.join(dir, 'desktop.mp4'), webm: path.join(dir, 'desktop.webm'), mobile: path.join(dir, 'mobile.mp4'), poster: path.join(dir, 'poster.jpg') };
  ffmpeg(['-i', raw, '-an', '-vf', 'scale=-2:min(1080\\,ih)', '-c:v', 'libx264', '-crf', '27', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', files.mp4]);
  ffmpeg(['-i', raw, '-an', '-vf', 'scale=-2:min(1080\\,ih)', '-c:v', 'libvpx-vp9', '-crf', '36', '-b:v', '0', '-row-mt', '1', files.webm]);
  ffmpeg(['-i', raw, '-an', '-vf', 'scale=-2:720', '-c:v', 'libx264', '-crf', '29', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', files.mobile]);
  ffmpeg(['-i', raw, '-frames:v', '1', '-q:v', '4', files.poster]);

  const sizes = { mp4: kb(files.mp4), webm: kb(files.webm), mobile: kb(files.mobile) };
  if (Math.min(sizes.mp4, sizes.webm) > 2500) console.warn(`[${scene.id}] desktop file is over the 2.5 MB budget (${sizes.mp4} KB mp4, ${sizes.webm} KB webm)`);
  if (sizes.mobile > 1200) console.warn(`[${scene.id}] mobile file is over the 1.2 MB budget (${sizes.mobile} KB)`);
  const url = (name: string) => `${publicBase}/${scene.id}/${name}`;
  return { id: scene.id, placement: scene.placement, provider: provider.name, generatedAt: new Date().toISOString(), poster: url('poster.jpg'), webm: url('desktop.webm'), mp4: url('desktop.mp4'), mobile: url('mobile.mp4'), kb: sizes };
};

const main = async () => {
  const scenes = JSON.parse(readFileSync(path.join(ROOT, 'scripts', 'video-scenes.json'), 'utf8')) as Scene[];
  const wanted = process.argv.slice(2);
  const outDir = path.resolve(ROOT, env('VIDEO_OUT_DIR', 'public/media/videos'));
  const manifestPath = path.resolve(ROOT, env('VIDEO_MANIFEST', 'src/data/video-manifest.json'));
  const manifest = existsSync(manifestPath) ? (JSON.parse(readFileSync(manifestPath, 'utf8')) as { scenes: Record<string, unknown> }) : { scenes: {} };
  const providers = [env('VIDEO_PROVIDER', 'rest'), env('VIDEO_FALLBACK_PROVIDER')].filter(Boolean);
  for (const scene of scenes.filter((s) => wanted.length === 0 || wanted.includes(s.id))) {
    let done = false;
    for (const name of providers) {
      try {
        manifest.scenes[scene.id] = await run(pickProvider(name), scene, outDir, env('VIDEO_PUBLIC_BASE', '/media/videos'));
        done = true;
        break;
      } catch (error) {
        console.error(String(error));
      }
    }
    if (!done) console.error(`[${scene.id}] not generated; the site keeps its still background for this scene`);
    writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  }
  console.log(`manifest written: ${manifestPath}`);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
