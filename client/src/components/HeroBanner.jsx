import { Link } from 'react-router-dom';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1400&q=80';

function ArrowRightIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

export default function HeroBanner() {
  return (
    <section className="w-full px-3 pt-4 sm:px-4 sm:pt-5">
      <div className="relative overflow-hidden rounded-2xl border border-[#E7E5E4] bg-white">
        <div className="grid items-center lg:grid-cols-12">
          <div className="flex flex-col justify-center p-5 sm:p-7 lg:col-span-6 lg:p-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C2410C]">
              Autumn / Studio Edit
            </p>

            <h1 className="font-editorial mt-2 text-3xl leading-tight text-[#18181B] sm:text-4xl lg:text-5xl">
              Quiet objects crafted for calm daily rituals.
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#57534E] sm:text-base">
              Small-batch stoneware, warm table lighting, and tactile workspace essentials
              designed to age with character.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-lg bg-[#C2410C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#9A3412]"
              >
                <span>Shop catalog</span>
                <ArrowRightIcon className="h-4 w-4" />
              </Link>

              <Link
                to="/shop?featured=true"
                className="inline-flex items-center justify-center rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-4 py-2.5 text-sm font-semibold text-[#18181B] transition hover:border-[#D6D3D1] hover:bg-[#F5F5F4]"
              >
                Featured pieces
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-5 border-t border-[#E7E5E4] pt-4 text-xs text-[#78716C]">
              <span>Small-batch makers</span>
              <span>•</span>
              <span>Complimentary dispatch</span>
              <span>•</span>
              <span>Studio-verified stock</span>
            </div>
          </div>

          <div className="relative h-64 w-full bg-[#F5F5F4] sm:h-80 lg:col-span-6 lg:h-[420px]">
            <img
              src={HERO_IMAGE}
              alt="Warm sunlit interior with ceramic vessels and everyday objects"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}