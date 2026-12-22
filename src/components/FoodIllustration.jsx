function getFoodType(variant) {
  if (variant.includes('burger') || variant.includes('kurkure')) return 'burger'
  if (variant.includes('fries')) return 'fries'
  if (variant.includes('pasta')) return 'pasta'
  if (variant.includes('maggi')) return 'noodles'
  if (variant.includes('pizza')) return 'pizza'
  if (/veg-(grilled|corn|cheese|paneer)/.test(variant)) return 'sandwich'
  return 'drink'
}

function BurgerArt({ variant }) {
  const isDouble = variant.includes('double')
  const isPaneer = variant.includes('paneer')

  return (
    <g>
      <ellipse cx="180" cy="177" rx="122" ry="28" fill="#060708" opacity=".42" />
      <ellipse cx="180" cy="166" rx="124" ry="31" fill="#e7dfd1" />
      <ellipse cx="180" cy="162" rx="111" ry="22" fill="#cfc5b4" />
      <path d="M73 144q0-13 18-14h178q18 1 18 14v12q-2 10-18 10H91q-17 0-18-10Z" fill="#e9a850" />
      <path d="M82 132q7-11 20-9h156q14-2 20 9l8 9q-3 10-19 10H92q-16 0-19-10Z" fill="#72a343" />
      <path d="m88 136 15-8 12 10 16-9 13 10 18-9 16 11 15-10 15 10 16-9 16 10 16-8 15 7-5 8H91Z" fill="#a9c45e" />
      {isDouble && (
        <path d="M87 119q5-10 17-10h152q14 0 18 10l-6 10H91Z" fill="#efb84c" />
      )}
      <path d={isPaneer ? 'M87 111q4-12 18-12h149q15 0 19 12l-5 9H91Z' : 'M84 112q6-12 19-12h154q13 0 19 12l-6 9H90Z'} fill="#e8b34e" />
      {isPaneer ? (
        <g fill="#fff1ce">
          <rect x="112" y="103" width="17" height="13" rx="3" transform="rotate(-8 112 103)" />
          <rect x="151" y="101" width="18" height="14" rx="3" transform="rotate(7 151 101)" />
          <rect x="196" y="103" width="16" height="13" rx="3" transform="rotate(-5 196 103)" />
          <rect x="231" y="101" width="17" height="13" rx="3" transform="rotate(9 231 101)" />
        </g>
      ) : (
        <g fill="#83a84c">
          <circle cx="119" cy="107" r="2.5" />
          <circle cx="151" cy="112" r="2" />
          <circle cx="188" cy="106" r="2.5" />
          <circle cx="223" cy="111" r="2" />
          <circle cx="246" cy="105" r="2.3" />
        </g>
      )}
      <path d="M91 100c2-29 37-48 89-48s86 19 89 48c-1 9-17 15-37 15H128c-20 0-36-6-37-15Z" fill="#dc9141" />
      <path d="M98 97c6-25 37-39 82-39s75 14 82 39c-9 6-21 8-34 8h-96c-13 0-25-2-34-8Z" fill="#f3bd6a" />
      <g fill="#fff0c8" opacity=".9">
        <ellipse cx="132" cy="77" rx="4" ry="2" transform="rotate(-25 132 77)" />
        <ellipse cx="163" cy="67" rx="4" ry="2" transform="rotate(15 163 67)" />
        <ellipse cx="196" cy="72" rx="4" ry="2" transform="rotate(-18 196 72)" />
        <ellipse cx="226" cy="83" rx="4" ry="2" transform="rotate(20 226 83)" />
      </g>
      <g fill="#a86731">
        <circle cx="108" cy="126" r="2" />
        <circle cx="138" cy="128" r="2" />
        <circle cx="171" cy="124" r="2" />
        <circle cx="204" cy="128" r="2" />
        <circle cx="238" cy="124" r="2" />
      </g>
      <text x="180" y="194" fill="#837b70" fontSize="8" fontWeight="700" letterSpacing="2" textAnchor="middle">
        VEGGIE MADE
      </text>
    </g>
  )
}

function FriesArt({ variant }) {
  const cheese = variant.includes('cheese')

  return (
    <g>
      <ellipse cx="180" cy="179" rx="126" ry="28" fill="#050607" opacity=".4" />
      <ellipse cx="180" cy="166" rx="126" ry="31" fill="#e9e1d3" />
      <ellipse cx="180" cy="160" rx="108" ry="22" fill="#d3c8b7" />
      <g stroke="#c57a32" strokeWidth="2">
        <rect x="91" y="90" width="22" height="76" rx="8" fill="#f3bc55" transform="rotate(-18 91 90)" />
        <rect x="123" y="75" width="22" height="91" rx="8" fill="#edaa40" transform="rotate(-9 123 75)" />
        <rect x="157" y="67" width="22" height="99" rx="8" fill="#f5c35f" transform="rotate(1 157 67)" />
        <rect x="190" y="72" width="22" height="94" rx="8" fill="#eaa23e" transform="rotate(8 190 72)" />
        <rect x="225" y="83" width="22" height="82" rx="8" fill="#f1b34a" transform="rotate(17 225 83)" />
        <rect x="254" y="105" width="19" height="61" rx="8" fill="#f3bc55" transform="rotate(23 254 105)" />
      </g>
      {cheese && (
        <path d="M87 132q24-18 45 0t45 0 45 0 46 0 26 3l-5 20q-26-10-47 1t-44-1-45 0-45 0-28-3Z" fill="#f6d26a" opacity=".94" />
      )}
      <g fill="#668b43">
        <circle cx="109" cy="145" r="2" />
        <circle cx="145" cy="153" r="2" />
        <circle cx="213" cy="146" r="2" />
        <circle cx="245" cy="151" r="2" />
      </g>
    </g>
  )
}

function PastaArt({ variant }) {
  const redSauce = variant.includes('red')
  const noodleColor = redSauce ? '#f0d7a1' : '#f7d88e'

  return (
    <g>
      <ellipse cx="180" cy="178" rx="125" ry="27" fill="#050607" opacity=".4" />
      <ellipse cx="180" cy="151" rx="128" ry="76" fill="#eee7da" />
      <ellipse cx="180" cy="149" rx="105" ry="59" fill={redSauce ? '#bd5d3d' : '#eadfc9'} />
      <ellipse cx="180" cy="148" rx="86" ry="45" fill={redSauce ? '#d9794a' : '#f1eadb'} />
      <g fill="none" stroke={noodleColor} strokeLinecap="round" strokeWidth="9">
        <path d="M111 140q23-34 47-5t46-4q22-27 44 2" />
        <path d="M105 153q28-29 52 2t47-1q23-27 52 1" />
        <path d="M122 121q20 25 40 1t43 5q20 25 38-1" />
        <path d="M125 169q23-27 43-2t40-1q20-25 34 1" />
      </g>
      <g fill="#6f9146">
        <path d="M139 119q13-19 24-7-2 16-24 7Z" />
        <path d="M206 165q14-21 26-8-4 17-26 8Z" />
        <path d="M181 126q11-17 22-7-3 15-22 7Z" />
      </g>
      {redSauce && (
        <g fill="#e98a55">
          <circle cx="151" cy="150" r="6" />
          <circle cx="212" cy="141" r="5" />
          <circle cx="178" cy="169" r="5" />
        </g>
      )}
    </g>
  )
}

function SandwichArt({ variant }) {
  const hasCorn = variant.includes('corn')
  const hasPaneer = variant.includes('paneer')

  return (
    <g>
      <ellipse cx="180" cy="183" rx="128" ry="25" fill="#050607" opacity=".4" />
      <ellipse cx="180" cy="168" rx="128" ry="29" fill="#e9e1d3" />
      <path d="m83 149 77-80q12-12 24 0l82 80q8 9 0 17H91q-16-5-8-17Z" fill="#cc8749" />
      <path d="m98 149 65-66q10-10 20 0l67 66Z" fill="#f0c27a" />
      <path d="m97 150 151 0 13 13H88Z" fill="#72a24d" />
      <path d="m105 151 34-4 18 11-43 2Z" fill="#e9674d" />
      <path d="m157 151 37-6 18 14-50 1Z" fill="#f3d366" />
      <path d="m207 149 28-4 21 15-40 0Z" fill="#77a34c" />
      {hasCorn && (
        <g fill="#f5d166">
          <circle cx="137" cy="146" r="3" />
          <circle cx="148" cy="151" r="3" />
          <circle cx="159" cy="146" r="3" />
          <circle cx="194" cy="150" r="3" />
        </g>
      )}
      {hasPaneer && (
        <g fill="#fff0c8">
          <rect x="127" y="132" width="12" height="10" rx="2" />
          <rect x="181" y="136" width="13" height="10" rx="2" />
          <rect x="217" y="132" width="12" height="10" rx="2" />
        </g>
      )}
      <path d="m92 162 163 0q-4 10-14 10H104q-8-2-12-10Z" fill="#b96f3d" />
      <g fill="#fff0c8" opacity=".75">
        <circle cx="142" cy="98" r="2" />
        <circle cx="177" cy="86" r="2" />
        <circle cx="210" cy="105" r="2" />
      </g>
    </g>
  )
}

function NoodlesArt() {
  return (
    <g>
      <ellipse cx="180" cy="179" rx="121" ry="26" fill="#050607" opacity=".4" />
      <path d="M67 121q113 24 226 0l-19 65q-4 14-20 14h-148q-16 0-20-14Z" fill="#e1dfd5" />
      <ellipse cx="180" cy="122" rx="113" ry="47" fill="#f0c76f" />
      <ellipse cx="180" cy="119" rx="98" ry="36" fill="#c96e3e" />
      <g fill="none" stroke="#f4d786" strokeLinecap="round" strokeWidth="6">
        <path d="M99 117q20-27 39 1t39 0 38-2 43 2" />
        <path d="M110 128q18-20 35 0t37 1 38-2 40 1" />
        <path d="M119 104q18 19 36 0t36 1 35 0 37-1" />
      </g>
      <g fill="#6f984c">
        <path d="M130 94q13-17 23-6-3 14-23 6Z" />
        <path d="M207 132q13-17 23-6-3 14-23 6Z" />
      </g>
      <g fill="#f28a50">
        <rect x="157" y="98" width="11" height="7" rx="2" transform="rotate(22 157 98)" />
        <rect x="185" y="126" width="12" height="7" rx="2" transform="rotate(-18 185 126)" />
        <rect x="237" y="104" width="11" height="7" rx="2" transform="rotate(18 237 104)" />
      </g>
      <g fill="#f5d166">
        <circle cx="145" cy="123" r="3" />
        <circle cx="220" cy="112" r="3" />
      </g>
    </g>
  )
}

function PizzaArt({ variant }) {
  const hasCorn = variant.includes('corn')
  const hasPaneer = variant.includes('paneer')
  const hasCapsicum = variant.includes('capsicum')

  return (
    <g>
      <ellipse cx="180" cy="181" rx="130" ry="26" fill="#050607" opacity=".4" />
      <circle cx="180" cy="128" r="104" fill="#dfa15b" />
      <circle cx="180" cy="128" r="88" fill="#f2d795" />
      <circle cx="180" cy="128" r="79" fill="#d95f42" />
      <circle cx="180" cy="128" r="70" fill="#f1d884" />
      <g fill="#e96647">
        <circle cx="144" cy="96" r="10" />
        <circle cx="203" cy="95" r="9" />
        <circle cx="220" cy="145" r="10" />
        <circle cx="156" cy="157" r="9" />
      </g>
      <g fill="#76a14b">
        <path d="M174 81q13-14 20-4-7 14-20 4Z" />
        <path d="M118 131q12-15 19-5-6 14-19 5Z" />
        <path d="M184 156q13-14 20-4-7 14-20 4Z" />
        <path d="M210 117q13-14 20-4-7 14-20 4Z" />
      </g>
      {hasCorn && (
        <g fill="#f7cf62">
          <circle cx="169" cy="108" r="4" />
          <circle cx="181" cy="112" r="4" />
          <circle cx="168" cy="122" r="4" />
          <circle cx="181" cy="127" r="4" />
          <circle cx="194" cy="121" r="4" />
        </g>
      )}
      {hasPaneer && (
        <g fill="#fff1cf">
          <rect x="130" y="116" width="16" height="13" rx="3" />
          <rect x="193" y="133" width="16" height="13" rx="3" />
          <rect x="166" y="142" width="15" height="12" rx="3" />
        </g>
      )}
      {hasCapsicum && (
        <g fill="none" stroke="#4d793e" strokeLinecap="round" strokeWidth="7">
          <path d="m137 136 18 7" />
          <path d="m193 104 18-7" />
          <path d="m205 158 15-9" />
        </g>
      )}
      {variant.includes('onion') && (
        <g fill="none" stroke="#f6e8d2" strokeWidth="4">
          <circle cx="154" cy="124" r="8" />
          <circle cx="201" cy="113" r="7" />
        </g>
      )}
      <g fill="#427842">
        <path d="M177 106q10-19 19-9-5 17-19 9Z" />
        <path d="M145 145q10-17 20-8-4 16-20 8Z" />
      </g>
    </g>
  )
}

function DrinkArt({ variant }) {
  const isColdDrink = variant === 'cold-drink'
  const isCoffee = variant === 'cold-coffee'

  return (
    <g>
      <ellipse cx="180" cy="183" rx="92" ry="22" fill="#050607" opacity=".38" />
      <ellipse cx="180" cy="176" rx="99" ry="24" fill="#e8e0d2" />
      {isColdDrink ? (
        <g>
          <path d="M143 72h74l-7 96q-2 14-16 14h-29q-14 0-16-14Z" fill="#4a8f69" stroke="#a8d7a6" strokeWidth="4" />
          <path d="M150 91h60l-6 70q-1 8-10 8h-27q-9 0-10-8Z" fill="#67aa78" />
          <path d="M157 92h46v16h-46Z" fill="#b5d77f" />
          <path d="m169 75 13-27" stroke="#eee0bf" strokeLinecap="round" strokeWidth="5" />
          <g fill="#d5efcc" opacity=".8">
            <circle cx="170" cy="123" r="3" />
            <circle cx="191" cy="140" r="3" />
            <circle cx="176" cy="156" r="2" />
          </g>
        </g>
      ) : (
        <g>
          <path d="M124 92h112l-10 78q-2 15-17 15h-58q-15 0-17-15Z" fill={isCoffee ? '#d8b27f' : '#f0e2c9'} stroke="#fff1d2" strokeWidth="4" />
          <path d="M131 106h98l-8 61q-1 8-11 8h-59q-10 0-11-8Z" fill={isCoffee ? '#7a4934' : '#c67c4e'} />
          <path d="m169 91 24-42" stroke="#f7eee0" strokeLinecap="round" strokeWidth="6" />
          <path d="M143 105q7-18 15 0 7 11 14 0 7-17 14 0 7 11 14 0 7-15 14 0" fill="none" stroke="#f8ead2" strokeLinecap="round" strokeWidth="5" />
          <g fill="#f5d9a7" opacity=".85">
            <circle cx="151" cy="136" r="5" />
            <circle cx="181" cy="153" r="4" />
            <circle cx="207" cy="130" r="5" />
          </g>
        </g>
      )}
      <g fill="#f1c15f">
        <circle cx="105" cy="134" r="4" />
        <circle cx="250" cy="124" r="4" />
      </g>
    </g>
  )
}

function FoodIllustration({ variant, label, hero = false }) {
  const type = getFoodType(variant)
  const background = {
    burger: 'bg-[radial-gradient(ellipse_at_50%_80%,#46301e_0%,#1d1917_54%,#121317_100%)]',
    fries: 'bg-[radial-gradient(ellipse_at_50%_80%,#46351d_0%,#1d1a16_54%,#121317_100%)]',
    pasta: 'bg-[radial-gradient(ellipse_at_50%_80%,#45301f_0%,#1d1917_54%,#121317_100%)]',
    sandwich: 'bg-[radial-gradient(ellipse_at_50%_80%,#3e3521_0%,#1d1a16_54%,#121317_100%)]',
    noodles: 'bg-[radial-gradient(ellipse_at_50%_80%,#43281c_0%,#1d1917_54%,#121317_100%)]',
    pizza: 'bg-[radial-gradient(ellipse_at_50%_80%,#4a2d1d_0%,#1d1917_54%,#121317_100%)]',
    drink: 'bg-[radial-gradient(ellipse_at_50%_80%,#29362a_0%,#1b1b19_54%,#121317_100%)]',
  }[type]

  return (
    <div
      role="img"
      aria-label={label}
      className={`relative isolate ${hero ? 'aspect-square rounded-full border border-[#f8783b]/30 p-3 shadow-[0_0_100px_rgba(248,120,59,0.12)]' : 'aspect-[1.55]'} w-full overflow-hidden ${background}`}
    >
      <div aria-hidden="true" className="absolute inset-0 opacity-60">
        <span className="absolute left-[12%] top-[15%] size-2 rounded-full bg-[#f7c66e]/40" />
        <span className="absolute right-[18%] top-[30%] size-1.5 rounded-full bg-[#f8783b]/60" />
        <span className="absolute bottom-[18%] left-[28%] size-1 rounded-full bg-[#f4eee5]/50" />
        <span className="absolute bottom-[27%] right-[22%] size-2 rounded-full bg-emerald-300/30" />
      </div>
      <svg
        aria-hidden="true"
        viewBox="0 0 360 240"
        preserveAspectRatio="xMidYMid meet"
        className={`relative z-10 h-full w-full ${hero ? 'scale-[1.12]' : ''}`}
      >
        {type === 'burger' && <BurgerArt variant={variant} />}
        {type === 'fries' && <FriesArt variant={variant} />}
        {type === 'pasta' && <PastaArt variant={variant} />}
        {type === 'sandwich' && <SandwichArt variant={variant} />}
        {type === 'noodles' && <NoodlesArt />}
        {type === 'pizza' && <PizzaArt variant={variant} />}
        {type === 'drink' && <DrinkArt variant={variant} />}
      </svg>
      {hero && (
        <span className="absolute bottom-4 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/15 bg-[#090a0d]/75 px-4 py-2 text-[9px] font-bold uppercase tracking-[0.18em] text-[#f5efe6] backdrop-blur-md">
          Veggie made • always
        </span>
      )}
    </div>
  )
}

export default FoodIllustration
