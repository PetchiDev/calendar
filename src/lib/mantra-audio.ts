export const MANTRA_SRC = '/media/audio/om-namo-venkatesaya-namaha.mp3';
export const MANTRA_VOLUME = 0.3;

type AudioContextCtor = typeof AudioContext;

let context: AudioContext | null = null;
let gain: GainNode | null = null;
let source: AudioBufferSourceNode | null = null;
let decoded: Promise<AudioBuffer> | null = null;

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

const getContext = () => {
  if (context) return context;
  const Ctor: AudioContextCtor | undefined = window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext;
  if (!Ctor) throw new Error('Web Audio is not available');
  context = new Ctor();
  gain = context.createGain();
  gain.gain.value = MANTRA_VOLUME;
  gain.connect(context.destination);
  return context;
};

const load = (ctx: AudioContext) => {
  decoded ??= fetch(MANTRA_SRC)
    .then((response) => {
      if (!response.ok) throw new Error(`Audio request failed: ${response.status}`);
      return response.arrayBuffer();
    })
    .then((data) => ctx.decodeAudioData(data))
    .catch((error: unknown) => {
      decoded = null;
      throw error;
    });
  return decoded;
};

export const playMantra = async (): Promise<boolean> => {
  try {
    const ctx = getContext();
    if (ctx.state !== 'running') await Promise.race([ctx.resume(), wait(400)]);
    if (ctx.state !== 'running') return false;
    if (!source) {
      const buffer = await load(ctx);
      if (!source && gain) {
        source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        source.connect(gain);
        source.start();
      }
    }
    return ctx.state === 'running';
  } catch (error) {
    console.error('Mantra audio could not start', error instanceof Error ? error.message : error);
    return false;
  }
};

export const pauseMantra = () => {
  if (context && context.state === 'running') void context.suspend();
};
