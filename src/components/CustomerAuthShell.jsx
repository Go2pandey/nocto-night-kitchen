import Brand from './Brand.jsx'

function CustomerAuthShell({ eyebrow, title, description, children }) {
  return (
    <main className="grid min-h-screen place-items-center bg-[#090a0d] px-5 py-10 text-[#f5efe6]">
      <section className="w-full max-w-md rounded-3xl border border-white/10 bg-[#111216] p-6 shadow-2xl shadow-black/30 sm:p-9">
        <a href="/" aria-label="NOCTO Night Kitchen home" className="inline-flex">
          <Brand />
        </a>
        <p className="mt-9 text-xs font-bold uppercase tracking-[0.2em] text-[#f8783b]">{eyebrow}</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-[#aaa39a]">{description}</p>
        {children}
        <a
          href="/"
          className="mt-7 inline-flex text-sm font-medium text-[#c1b9b0] transition-colors hover:text-[#ff945e]"
        >
          ← Back to menu
        </a>
      </section>
    </main>
  )
}

export default CustomerAuthShell
