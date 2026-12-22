import { menuCategories } from '../data/menu.js'

function CategorySection() {
  return (
    <nav
      id="categories"
      aria-label="Browse menu categories"
      className="sticky top-0 z-20 border-y border-white/[0.08] bg-[#0b0c10]/95 px-4 py-3 backdrop-blur-xl sm:px-8 lg:px-12"
    >
      <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {menuCategories.map((category) => (
          <a
            key={category.id}
            href={`#menu-${category.id}`}
            className="shrink-0 rounded-full border border-white/10 px-4 py-2.5 text-xs font-semibold text-[#c7beb5] transition-colors hover:border-[#f8783b]/50 hover:bg-[#f8783b]/10 hover:text-[#ff9a67] sm:px-5 sm:text-sm"
          >
            {category.name}
          </a>
        ))}
      </div>
    </nav>
  )
}

export default CategorySection
