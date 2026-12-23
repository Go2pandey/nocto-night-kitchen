import { useState } from 'react'
import Brand from './Brand.jsx'
import CartButton from './CartButton.jsx'
import { useCustomerAuth } from '../context/useCustomerAuth.js'

const links = [
  { label: 'Menu', href: '#menu' },
  { label: 'Our picks', href: '#categories' },
  { label: 'Hours', href: '#hours' },
]

function SiteHeader({ cartItemCount, onCartOpen }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [authError, setAuthError] = useState('')
  const { user, signOut } = useCustomerAuth()

  function closeMenu() {
    setMenuOpen(false)
  }

  async function handleSignOut() {
    setAuthError('')
    try {
      await signOut()
      setAccountOpen(false)
      closeMenu()
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Could not sign out. Please try again.')
    }
  }

  return (
    <header className="relative z-30 border-b border-white/[0.07] bg-[#090a0d]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        <a href="#top" aria-label="NOCTO Night Kitchen home" onClick={closeMenu}>
          <Brand />
        </a>

        <nav aria-label="Main navigation" className="hidden items-center gap-9 md:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#c1b9b0] transition-colors hover:text-[#ff945e]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <CartButton itemCount={cartItemCount} onClick={onCartOpen} />
          {user ? (
            <div className="relative">
              <button
                type="button"
                aria-expanded={accountOpen}
                aria-controls="customer-account-menu"
                onClick={() => {
                  setAuthError('')
                  setAccountOpen((open) => !open)
                }}
                className="rounded-full border border-white/10 px-3 py-2.5 text-xs font-bold text-[#f5efe6] transition-colors hover:border-[#f8783b] hover:text-[#ff945e] sm:px-4 sm:text-sm"
              >
                Account
              </button>
              {accountOpen && (
                <div
                  id="customer-account-menu"
                  className="absolute right-0 top-[calc(100%+0.75rem)] z-40 w-64 rounded-2xl border border-white/10 bg-[#15161b] p-4 shadow-2xl"
                >
                  <p className="break-all text-xs leading-5 text-[#b8b0a7]">{user.email}</p>
                  <a
                    href="/addresses"
                    onClick={() => setAccountOpen(false)}
                    className="mt-3 block rounded-lg px-2 py-2 text-sm font-semibold text-[#f5efe6] transition-colors hover:bg-white/5 hover:text-[#ff945e]"
                  >
                    Delivery addresses
                  </a>
                  {authError && <p role="alert" className="mt-3 text-xs leading-5 text-rose-200">{authError}</p>}
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="mt-4 w-full rounded-xl border border-white/10 px-3 py-2.5 text-left text-sm font-semibold text-[#f5efe6] transition-colors hover:border-[#f8783b] hover:text-[#ff945e]"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <a
              href="/login"
              className="rounded-full border border-white/10 px-3 py-2.5 text-xs font-bold text-[#f5efe6] transition-colors hover:border-[#f8783b] hover:text-[#ff945e] sm:px-4 sm:text-sm"
            >
              Sign in
            </a>
          )}
          <a
            href="#menu"
            className="hidden rounded-full bg-[#f8783b] px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#17100d] transition-all hover:-translate-y-0.5 hover:bg-[#ff9461] sm:inline-flex"
          >
            Order now <span aria-hidden="true" className="ml-2">↗</span>
          </a>
          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
            className="grid size-11 place-items-center rounded-full border border-white/10 text-[#f5efe6] transition-colors hover:border-[#f8783b] hover:text-[#ff945e] md:hidden"
          >
            {menuOpen ? (
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            ) : (
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="absolute inset-x-0 top-full border-b border-white/10 bg-[#101115] px-5 py-5 shadow-2xl md:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className="rounded-xl px-4 py-3 text-sm font-medium text-[#e2d9cf] transition-colors hover:bg-white/5 hover:text-[#ff945e]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#menu"
              onClick={closeMenu}
              className="mt-2 rounded-xl bg-[#f8783b] px-4 py-3 text-center text-sm font-bold text-[#17100d]"
            >
              Order now
            </a>
          </div>
        </nav>
      )}
    </header>
  )
}

export default SiteHeader
