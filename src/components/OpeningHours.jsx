function OpeningHours() {
  return (
    <section id="hours" className="scroll-mt-24 px-5 pb-20 sm:px-8 sm:pb-24 lg:px-12">
      <div className="mx-auto grid max-w-7xl overflow-hidden rounded-3xl border border-white/[0.08] bg-[#111216] md:grid-cols-[1.1fr_0.9fr]">
        <div className="relative flex min-h-64 flex-col justify-center overflow-hidden p-7 sm:p-10 lg:p-14">
          <div aria-hidden="true" className="absolute -left-24 -top-28 size-72 rounded-full bg-[#f8783b]/[0.07] blur-3xl" />
          <p className="relative mb-3 text-[10px] font-bold uppercase tracking-[0.22em] text-[#f8783b] sm:text-xs">
            The after-hours table
          </p>
          <h2 className="relative max-w-lg font-display text-3xl font-semibold leading-tight tracking-[-0.05em] text-[#f5efe6] sm:text-4xl">
            When the city slows down, we’re just getting started.
          </h2>
          <p className="relative mt-4 max-w-md text-sm leading-6 text-[#a9a198]">
            Your favourite late-night bites, made fresh through the night.
          </p>
        </div>

        <div className="flex flex-col justify-center border-t border-white/[0.08] bg-[#17181d] p-7 sm:p-10 md:border-l md:border-t-0 lg:p-14">
          <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#b5ada4] sm:text-xs">
            <span className="size-2 rounded-full bg-[#f8783b]" />
            Operating hours
          </div>
          <p className="mt-5 font-display text-4xl font-semibold tracking-[-0.06em] text-[#fff6ed] sm:text-5xl">
            10 PM <span className="text-[#f8783b]">—</span> 4 AM
          </p>
          <p className="mt-3 text-sm text-[#a9a198]">Late-night service</p>
          <div className="mt-8 h-px w-full bg-white/10" />
          <a href="#menu" className="mt-6 inline-flex w-fit items-center gap-3 text-sm font-semibold text-[#ff9a67] transition-colors hover:text-[#ffc09d]">
            Browse the menu <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  )
}

export default OpeningHours
