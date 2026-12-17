import type { CSSProperties } from "react";
import { getImageProps } from "next/image";
import { MaskedText } from "@/components/animations/MaskedText";
import { ParcelDraw, type ParcelPoint } from "@/components/survey/ParcelDraw";
import { Button } from "@/components/ui/Button";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { photos } from "@/lib/data/photos";

const portrait = photos["tim-ukur-menghadap-lahan"];
const landscape = photos["gnss-di-atas-premark-lebar"];

/**
 * Sudut bidang dalam piksel foto aslinya. Lebar ParcelDraw di bawah dibuat
 * 640 piksel foto, sehingga satu satuan kanvasnya sama dengan satu piksel foto.
 */
const portraitParcel: readonly ParcelPoint[] = [
  [330, 800],
  [128, 668],
  [345, 642],
  [618, 640],
  [624, 735],
];
const landscapeParcel: readonly ParcelPoint[] = [
  [826, 770],
  [742, 516],
  [905, 466],
  [1185, 478],
  [1218, 660],
];

/** Siluet juru ukur: garis bidang lewat di belakangnya, bukan di atasnya. */
const portraitPeople: ParcelPoint[][] = [
  [
    [205, 600],
    [235, 588],
    [268, 600],
    [272, 640],
    [258, 690],
    [275, 715],
    [305, 700],
    [312, 712],
    [290, 740],
    [275, 790],
    [262, 820],
    [262, 890],
    [248, 960],
    [225, 1010],
    [258, 1078],
    [255, 1095],
    [180, 1105],
    [165, 1000],
    [165, 850],
    [125, 830],
    [112, 770],
    [130, 700],
    [170, 665],
    [210, 645],
  ],
  [
    [443, 475],
    [468, 468],
    [492, 475],
    [490, 493],
    [473, 497],
    [473, 635],
    [482, 650],
    [505, 635],
    [497, 585],
    [470, 580],
    [492, 545],
    [520, 530],
    [555, 535],
    [570, 570],
    [568, 600],
    [555, 625],
    [575, 648],
    [605, 680],
    [610, 720],
    [632, 790],
    [625, 860],
    [590, 895],
    [590, 1050],
    [565, 1210],
    [480, 1180],
    [530, 1060],
    [515, 980],
    [450, 1080],
    [430, 1240],
    [385, 1230],
    [405, 1060],
    [440, 960],
    [418, 930],
    [430, 880],
    [445, 700],
    [465, 665],
    [460, 640],
    [463, 497],
    [445, 493],
  ],
];
const landscapePeople: ParcelPoint[][] = [
  [
    [988, 385],
    [1010, 373],
    [1045, 380],
    [1050, 395],
    [1040, 420],
    [1075, 430],
    [1088, 455],
    [1085, 505],
    [1068, 515],
    [1068, 565],
    [1062, 640],
    [1064, 665],
    [1062, 725],
    [1050, 752],
    [1025, 750],
    [1036, 700],
    [1036, 650],
    [1030, 600],
    [1012, 597],
    [985, 655],
    [985, 690],
    [955, 690],
    [948, 650],
    [955, 610],
    [985, 565],
    [990, 515],
    [982, 495],
    [985, 450],
    [1000, 430],
    [1005, 405],
  ],
];

/** Kebalikan siluet: seluruh foto kecuali bagian dalam tiap poligon. */
function behind(
  people: ParcelPoint[][],
  { width, height }: { width: number; height: number },
): CSSProperties {
  const corner: ParcelPoint = [0, 0];
  const frame: ParcelPoint[] = [
    corner,
    [width, 0],
    [width, height],
    [0, height],
    corner,
  ];
  const path = [
    ...frame,
    ...people.flatMap((outline) => [...outline, outline[0], corner]),
  ]
    .map(
      ([x, y]) =>
        `${((x / width) * 100).toFixed(2)}% ${((y / height) * 100).toFixed(2)}%`,
    )
    .join(",");
  return { clipPath: `polygon(evenodd,${path})` };
}

function HeroPicture() {
  const common = { alt: portrait.alt, sizes: "100vw" };
  const wide = getImageProps({
    ...common,
    src: landscape.src,
    width: landscape.width,
    height: landscape.height,
  }).props;
  const tall = getImageProps({
    ...common,
    src: portrait.src,
    width: portrait.width,
    height: portrait.height,
    loading: "eager",
    fetchPriority: "high",
  }).props;

  return (
    <picture>
      <source
        media="(orientation: landscape)"
        srcSet={wide.srcSet}
        sizes={wide.sizes}
      />
      <img {...tall} className="h-full w-full" />
    </picture>
  );
}

/** Pelat berasio foto yang selalu menutup layar; dipakai foto dan bidangnya. */
const plate =
  "absolute left-[60%] top-0 aspect-[720/1280] w-[max(100cqw,56.25cqh)] -translate-x-[60%] md:portrait:-top-[14cqh] landscape:bottom-0 landscape:left-[35%] landscape:top-auto landscape:aspect-[1600/806] landscape:w-[max(100cqw,198.52cqh)] landscape:-translate-x-[35%] landscape:max-xl:left-1/2 landscape:max-xl:-translate-x-1/2";

/**
 * Hero beranda. Foto dan gambar bidang berbagi satu "pelat" yang selalu menutup
 * layar dengan rasio asli fotonya, jadi titik ukur tetap menempel pada lahan di
 * ukuran layar mana pun. Layar tegak memakai foto potret, layar mendatar foto
 * lebar. Seluruhnya HTML dan CSS: tampil penuh tanpa JavaScript.
 */
export function HomeHeroSection() {
  return (
    <section
      data-tone="forest"
      className="relative isolate overflow-hidden bg-forest-950 text-white"
    >
      <div className="absolute inset-0 -z-10 [container-type:size]">
        <div className={plate}>
          <HeroPicture />
        </div>
        {/* Gelap di balik masthead dan teks; lahannya dibiarkan terang. */}
        <div className="absolute inset-x-0 top-0 h-[45%] bg-gradient-to-b from-forest-950/85 via-forest-950/45 to-transparent landscape:h-48 landscape:via-forest-950/30" />
        <div className="absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-forest-950 via-forest-950/85 to-transparent landscape:hidden" />
        <div className="absolute inset-y-0 left-0 w-[68%] bg-gradient-to-r from-forest-950 via-forest-950/80 to-transparent portrait:hidden" />
        <div className={plate}>
          <div
            className="absolute inset-0 landscape:hidden"
            style={behind(portraitPeople, portrait)}
          >
            <div className="w-[88.889%]">
              <ParcelDraw
                trigger="load"
                tone="forest"
                detail={false}
                points={portraitParcel}
              />
            </div>
          </div>
          <div
            className="absolute inset-0 portrait:hidden"
            style={behind(landscapePeople, landscape)}
          >
            <div className="w-[40%]">
              <ParcelDraw
                trigger="load"
                tone="forest"
                detail={false}
                points={landscapeParcel}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto flex min-h-svh w-full max-w-[1200px] flex-col justify-between gap-64 px-6 pb-8 pt-28 md:px-10 landscape:justify-center landscape:gap-8 landscape:pb-16 short:gap-3 short:pb-6 short:pt-22">
        <div>
          <p className="eyebrow enter text-white">
            Legalitas &amp; pemetaan tanah
          </p>
          <MaskedText
            as="h1"
            text="Urusan tanah butuh presisi."
            trigger="mount"
            delay={0.08}
            className="font-display text-display mt-5 max-w-[12ch] short:mt-2 short:text-[2.25rem]!"
          />
        </div>
        <div className="max-w-[30rem] landscape:max-w-[27rem]">
          <p
            className="enter text-pretty text-base leading-7 text-white/90 md:text-lg md:leading-8 short:max-w-[38vw] short:text-sm short:leading-6"
            style={{ "--delay": "250ms", "--rise": "16px" } as CSSProperties}
          >
            Kami mengukur bidangnya di lapangan, memeriksa dokumennya, dan
            mendampingi pengurusan sertipikatnya.
          </p>
          <div
            className="enter mt-6 flex flex-wrap items-center gap-x-8 gap-y-4 md:mt-8 short:mt-4"
            style={{ "--delay": "350ms", "--rise": "16px" } as CSSProperties}
          >
            <WhatsAppButton variant="light" />
            <Button href="/layanan" variant="link" tone="light">
              Lihat layanan
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
