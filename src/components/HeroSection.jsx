import { heroImage } from '../data/menuImages.js'
import FoodImage from './FoodImage.jsx'
import KitchenAvailabilityBanner from './KitchenAvailabilityBanner.jsx'

function HeroSection() {
  return (
    <section className="relative isolate flex min-h-[650px] items-center overflow-hidden bg-[#090a0d] sm:min-h-[710px]">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_75%_48%,rgba(248,120,59,0.18),transparent_42%),radial-gradient(ellipse_at_18%_85%,rgba(94,117,67,0.10),transparent_36%)]" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#090a0d_0%,rgba(9,10,13,0.94)_43%,rgba(9,10,13,0.44)_100%)] max-md:bg-[linear-gradient(0deg,#090a0d_0%,rgba(9,10,13,0.88)_54%,rgba(9,10,13,0.28)_100%)]" />

      <div className="pointer-events-none absolute bottom-12 right-[-16%] z-0 w-[72%] max-w-[340px] opacity-35 sm:bottom-8 sm:right-[-5%] sm:w-[48%] lg:bottom-auto lg:right-[4%] lg:top-1/2 lg:w-[43%] lg:max-w-[560px] lg:-translate-y-1/2 lg:opacity-100">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-white/10 shadow-[0_30px_90px_rgba(0,0,0,0.45)]">
          <FoodImage
            src={heroImage.src}
            alt={heroImage.alt}
            loading="eager"
            fetchPriority="high"
            className="h-full w-full object-contain"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#090a0d]/70 via-transparent to-[#090a0d]/10" />
          <span className="absolute bottom-5 left-5 rounded-full border border-emerald-300/30 bg-[#090a0d]/75 px-4 py-2 text-[9px] font-bold uppercase tracking-[0.18em] text-emerald-200 backdrop-blur-md">
            Veggie made · always
          </span>
        </div>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-20 pt-24 sm:px-8 sm:pb-24 lg:px-12">
        <div className="max-w-2xl">
          <div className="mb-7 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-950/60 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-300 backdrop-blur-sm sm:text-xs">
              <span className="size-2 rounded-full bg-emerald-400" />
              100% PURE VEG
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#f8783b]/40 bg-[#2b1b15]/70 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#ffb48e] backdrop-blur-sm sm:text-xs">
              FREE DELIVERY
            </span>
          </div>
          <div className="mb-7">
            <KitchenAvailabilityBanner compact />
          </div>
          <h1 className="font-display text-[clamp(3.6rem,9vw,7.8rem)] font-semibold leading-[0.94] tracking-[-0.075em] text-[#fbf4eb]">
            Late Night.
            <span className="mt-2 block text-[#fa8650]">Fresh Bites.</span>
          </h1>
          <p className="mt-7 max-w-md text-base leading-7 text-[#cec4ba] sm:text-lg sm:leading-8">
            Big, fresh vegetarian flavour for the hours that deserve better food.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#menu"
              className="group inline-flex items-center gap-5 rounded-full bg-[#f8783b] px-6 py-4 text-sm font-bold text-[#17100d] shadow-[0_10px_40px_rgba(248,120,59,0.22)] transition-all hover:-translate-y-1 hover:bg-[#ff9867]"
            >
              Order now
              <span aria-hidden="true" className="grid size-7 place-items-center rounded-full bg-[#21130e]/10 transition-transform group-hover:translate-x-1">
                ↗
              </span>
            </a>
            <a
              href="#categories"
              className="rounded-full border border-white/20 px-6 py-4 text-sm font-semibold text-[#f4ece2] transition-colors hover:border-white/50 hover:bg-white/5"
            >
              Explore the menu
            </a>
          </div>
        </div>

        <div className="mt-16 flex items-center gap-4 text-xs text-[#c7bdb2] sm:mt-20">
          <span className="h-px w-10 bg-[#f8783b]" />
          <span className="font-semibold uppercase tracking-[0.18em]">Serving late</span>
          <span className="text-white/30">/</span>
          <span>10 PM — 4 AM</span>
        </div>
      </div>

      <div aria-hidden="true" className="absolute bottom-10 right-10 hidden size-32 rounded-full border border-white/15 lg:block">
        <div className="absolute inset-3 rounded-full border border-dashed border-white/20" />
        <span className="absolute inset-0 grid place-items-center font-display text-xs font-semibold uppercase tracking-[0.2em] text-[#f5efe6]">
          After dark
        </span>
        <span className="absolute -right-1 top-5 size-3 rounded-full bg-[#f8783b]" />
      </div>
    </section>
  )
}

export default HeroSection
