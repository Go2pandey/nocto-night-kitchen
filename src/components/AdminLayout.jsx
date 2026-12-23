import Brand from './Brand.jsx'

const navigation = [
  { id: 'overview', label: 'Overview', symbol: '◈' },
  { id: 'kitchen', label: 'Kitchen', symbol: '◉' },
  { id: 'menu', label: 'Menu management', symbol: '▦' },
  { id: 'locations', label: 'Delivery Locations', mobileLabel: 'Locations', symbol: '⌖' },
]

function AdminLayout({ activePage, onNavigate, onSignOut, userEmail, children }) {
  return (
    <div className="min-h-screen bg-[#090a0d] text-[#f5efe6]">
      <header className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-8 lg:hidden">
        <a href="/" aria-label="NOCTO Night Kitchen home" className="inline-flex">
          <Brand />
        </a>
        <button
          type="button"
          onClick={onSignOut}
          className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-[#d7cec4]"
        >
          Sign out
        </button>
      </header>

      <div className="mx-auto flex min-h-[calc(100vh-73px)] max-w-[1600px] lg:min-h-screen">
        <aside className="hidden w-64 shrink-0 border-r border-white/10 bg-[#0d0e12] px-5 py-8 lg:flex lg:flex-col">
          <a href="/" aria-label="NOCTO Night Kitchen home" className="inline-flex">
            <Brand />
          </a>
          <p className="mt-10 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#77736f]">
            Restaurant management
          </p>
          <nav aria-label="Admin navigation" className="mt-3 space-y-1">
            {navigation.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-current={activePage === item.id ? 'page' : undefined}
                onClick={() => onNavigate(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition-colors ${
                  activePage === item.id
                    ? 'bg-[#f8783b]/15 text-[#ff9a67]'
                    : 'text-[#aaa39a] hover:bg-white/5 hover:text-[#f5efe6]'
                }`}
              >
                <span aria-hidden="true" className="w-5 text-center text-base">{item.symbol}</span>
                {item.label}
              </button>
            ))}
          </nav>
          <div className="mt-auto border-t border-white/10 pt-5">
            <p className="truncate text-xs text-[#8e887f]" title={userEmail}>{userEmail}</p>
            <button
              type="button"
              onClick={onSignOut}
              className="mt-3 text-xs font-semibold text-[#c7beb5] underline decoration-white/20 underline-offset-4 hover:text-[#ff9a67]"
            >
              Sign out
            </button>
          </div>
        </aside>

        <nav
          aria-label="Admin navigation"
          className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-white/10 bg-[#101115]/95 px-2 py-2 backdrop-blur-lg lg:hidden"
        >
          {navigation.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={activePage === item.id ? 'page' : undefined}
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center gap-1 rounded-lg px-1 py-2 text-[10px] font-semibold ${
                activePage === item.id ? 'text-[#ff9a67]' : 'text-[#a9a198]'
              }`}
            >
              <span aria-hidden="true" className="text-base">{item.symbol}</span>
              {item.mobileLabel ?? item.label}
            </button>
          ))}
        </nav>

        <main className="min-w-0 flex-1 px-4 pb-24 pt-7 sm:px-8 sm:pt-10 lg:px-12 lg:py-12">
          {children}
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
