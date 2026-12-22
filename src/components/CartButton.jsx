function CartButton({ itemCount, onClick }) {
  const itemLabel = itemCount === 1 ? 'item' : 'items'

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Open cart, ${itemCount} ${itemLabel}`}
      className="relative inline-flex h-11 items-center gap-2 rounded-full border border-white/15 px-3 text-sm font-semibold text-[#f5efe6] transition-colors hover:border-[#f8783b]/60 hover:text-[#ff9a67] sm:px-4"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-[1.7]">
        <path d="M5 8h14l-1 12H6L5 8Z" />
        <path d="M9 9V6a3 3 0 0 1 6 0v3" />
      </svg>
      <span className="hidden sm:inline">Cart</span>
      <span
        aria-live="polite"
        aria-atomic="true"
        className="grid min-w-5 place-items-center rounded-full bg-[#f8783b] px-1.5 py-0.5 text-[10px] font-bold text-[#17100d]"
      >
        {itemCount}
      </span>
    </button>
  )
}

export default CartButton
