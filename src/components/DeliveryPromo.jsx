function DeliveryPromo() {
  return (
    <section className="px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
      <div className="relative isolate mx-auto flex max-w-7xl flex-col overflow-hidden rounded-[1.75rem] bg-[#f8783b] px-6 py-10 sm:px-10 sm:py-12 lg:flex-row lg:items-center lg:justify-between lg:px-14 lg:py-14">
        <div aria-hidden="true" className="absolute -right-20 -top-32 -z-10 size-96 rounded-full border border-[#20120d]/15" />
        <div aria-hidden="true" className="absolute -right-10 -top-20 -z-10 size-72 rounded-full border border-[#20120d]/15" />
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#20120d]/20 bg-white/10 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-[#28150d]">
            <svg aria-hidden="true" viewBox="0 0 20 20" className="size-3.5 fill-current">
              <path d="M11.2 1 4.7 10h4l-.8 9 7.4-10h-4.1L11.2 1Z" />
            </svg>
            HOME DELIVERY
          </span>
          <h2 className="mt-5 max-w-xl font-display text-3xl font-semibold leading-tight tracking-[-0.055em] text-[#21140f] sm:text-4xl lg:text-5xl">
            Your late-night craving, at your door.
          </h2>
          <p className="mt-4 max-w-lg text-sm leading-6 text-[#382016]/80 sm:text-base">
            Fresh from our kitchen and on its way to your door. Delivery pricing is based on your selected location.
          </p>
        </div>
        <a
          href="#menu"
          className="group mt-8 inline-flex w-fit shrink-0 items-center gap-5 rounded-full bg-[#17100d] px-6 py-4 text-sm font-bold text-[#fff4e9] transition-all hover:-translate-y-1 hover:bg-[#2b1b15] lg:ml-8 lg:mt-0"
        >
          Find your favourite
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">↗</span>
        </a>
      </div>
    </section>
  )
}

export default DeliveryPromo
