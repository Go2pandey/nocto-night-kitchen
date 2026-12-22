import Brand from './Brand.jsx'

const footerLinks = [
  { label: 'Menu', href: '#menu' },
  { label: 'Categories', href: '#categories' },
  { label: 'Hours', href: '#hours' },
]

function SiteFooter() {
  return (
    <footer id="contact" className="border-t border-white/[0.08] bg-[#07080a] px-5 py-12 sm:px-8 sm:py-14 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1fr]">
          <div>
            <a href="#top" aria-label="NOCTO Night Kitchen home">
              <Brand />
            </a>
            <p className="mt-5 max-w-xs text-sm leading-6 text-[#a9a198]">
              Late Night. Fresh Bites. Made for the hours that make a night.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#f5efe6]">Explore</h2>
            <ul className="mt-4 space-y-3">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="text-sm text-[#a9a198] transition-colors hover:text-[#ff945e]">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#f5efe6]">Contact & socials</h2>
            <p className="mt-4 text-sm leading-6 text-[#a9a198]">
              Contact details and NOCTO social profiles coming soon.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram (NOCTO profile coming soon)"
                className="rounded-full border border-white/10 px-3.5 py-2 text-xs font-medium text-[#d3cbc2] transition-colors hover:border-[#f8783b]/60 hover:text-[#ff945e]"
              >
                Instagram ↗
              </a>
              <a
                href="https://www.tiktok.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="TikTok (NOCTO profile coming soon)"
                className="rounded-full border border-white/10 px-3.5 py-2 text-xs font-medium text-[#d3cbc2] transition-colors hover:border-[#f8783b]/60 hover:text-[#ff945e]"
              >
                TikTok ↗
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/[0.08] pt-6 text-xs text-[#77736e] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} NOCTO – Night Kitchen</p>
          <p>Late Night. Fresh Bites.</p>
        </div>
      </div>
    </footer>
  )
}

export default SiteFooter
