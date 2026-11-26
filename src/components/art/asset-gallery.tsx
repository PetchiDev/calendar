import { BellIcon, ChakraEmblem, GarudazhwarIcon, GopuramCrest, Kuthuvilakku, Lotus, MoonPhase, Shanku, Thiruman, ThirumanMark, Thiruvadi } from '@/components/emblems/emblems';
import { GarudaVahanam } from './garuda-vahanam';
import { Garudazhwar } from './garudazhwar';

const Tile = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <figure className="silk flex flex-col items-center gap-3 p-5">
    <div className="grid min-h-28 place-items-center">{children}</div>
    <figcaption className="text-center text-xs text-muted">{label}</figcaption>
  </figure>
);

const AssetGallery = () => (
  <main className="mx-auto max-w-6xl px-4 py-10">
    <h1 className="text-gold-sheen font-display text-4xl font-bold">Sri Vaishnava asset set</h1>
    <p className="mt-2 max-w-2xl text-sm text-muted">Every emblem on the site is an inline SVG drawn in code. Open this page with ?assets in the address.</p>

    <section className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="grid gap-4 sm:grid-cols-2">
        <figure className="silk p-4">
          <GarudaVahanam eager alt="Sri Maha Vishnu on Garudazhwar" className="mx-auto w-full max-w-[300px]" />
          <figcaption className="mt-2 text-center text-xs text-muted">Garuda Vahanam picture used on the site</figcaption>
        </figure>
        <figure className="silk p-4">
          <Garudazhwar title="Garudazhwar in Anjali Hastam" className="mx-auto h-auto w-full max-w-[300px]" />
          <figcaption className="mt-2 text-center text-xs text-muted">Garudazhwar painted in code (not used on the site)</figcaption>
        </figure>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Tile label="Thiruman (U-shaped)">
          <Thiruman grain className="h-24" />
        </Tile>
        <Tile label="Shanku">
          <Shanku className="h-24" />
        </Tile>
        <Tile label="Sudarshana Chakra">
          <ChakraEmblem spin className="h-24" />
        </Tile>
        <Tile label="Kuthuvilakku">
          <Kuthuvilakku className="h-32" />
        </Tile>
        <Tile label="Lotus">
          <Lotus className="w-24" />
        </Tile>
        <Tile label="Thiruvadi">
          <Thiruvadi className="h-20" />
        </Tile>
        <Tile label="Gopuram crest">
          <GopuramCrest className="w-full" />
        </Tile>
        <Tile label="Garudazhwar line art">
          <GarudazhwarIcon className="h-20 text-gold-light" />
        </Tile>
        <Tile label="Markers">
          <div className="flex items-center gap-3">
            <ThirumanMark size={16} />
            <ThirumanMark size={28} pulse />
            <BellIcon className="h-7" />
            <MoonPhase phase={4} size={18} />
            <MoonPhase phase={11} size={18} />
            <MoonPhase phase={15} size={18} />
            <MoonPhase phase={22} size={18} />
            <MoonPhase phase={0} size={18} />
          </div>
        </Tile>
      </div>
    </section>

    <section className="mt-10">
      <h2 className="font-display text-2xl font-bold text-gold-light">Chakra date badge at 40, 80 and 160 pixel cells</h2>
      <div className="mt-4 flex flex-wrap items-end gap-6" data-live>
        {[40, 80, 160].map((width) => (
          <div key={width} className="cell-box" style={{ width, height: width === 160 ? 104 : width * 1.2 }}>
            <button type="button" className="cell cell--today" data-chakra-test={width}>
              <span className="cell__badge">
                <span className="cell__chakra" data-level="today" data-spin />
                <span className="cell__num">26</span>
              </span>
            </button>
          </div>
        ))}
        <div className="cell-box" style={{ width: 150, height: 300 }}>
          <button type="button" className="cell cell--week" data-chakra-test="week">
            <span className="cell__badge">
              <span className="cell__chakra" data-level="festival" data-spin />
              <span className="cell__num">26</span>
            </span>
          </button>
        </div>
      </div>
    </section>
  </main>
);

export default AssetGallery;
