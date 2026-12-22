const placeholderPath = '/images/menu/photo-coming-soon.svg'

function awaitingProductPhoto(productName) {
  return {
    src: placeholderPath,
    alt: `NOCTO photo placeholder for ${productName}; an accurate vegetarian product photo is not available yet.`,
    isPlaceholder: true,
  }
}

function stockPhoto(filename, alt, photoId, sourceUrl) {
  return {
    src: `/images/menu/${filename}`,
    alt,
    isPlaceholder: false,
    source: `Pexels photo ${photoId}`,
    sourceUrl,
  }
}

export const menuImageMap = {
  'aloo-tikki-burger': stockPhoto(
    'aloo-tikki-burger.jpg',
    'Golden potato and vegetable tikki patty with fresh tomato and cucumber.',
    13365029,
    'https://www.pexels.com/photo/close-up-of-a-burger-patty-13365029/',
  ),
  'veg-burger': stockPhoto(
    'veg-burger.jpg',
    'Vegetarian burger with a crisp vegetable patty, lettuce, and cheese.',
    28636771,
    'https://www.pexels.com/photo/gourmet-veggie-burger-with-cheese-and-lettuce-28636771/',
  ),
  'veg-kurkure': awaitingProductPhoto('Veg Kurkure'),
  'double-aloo-tikki-burger': awaitingProductPhoto('Double Aloo Tikki Burger'),
  'paneer-burger': stockPhoto(
    'paneer-burger.jpg',
    'Paneer burger topped with fresh vegetables.',
    31109615,
    'https://www.pexels.com/photo/delicious-paneer-burger-with-fresh-veggies-31109615/',
  ),
  'paneer-kurkure': awaitingProductPhoto('Paneer Kurkure'),
  'salted-fries': stockPhoto(
    'salted-fries.jpg',
    'Golden french fries seasoned with salt.',
    9502103,
    'https://www.pexels.com/photo/close-up-shot-of-french-fries-with-salt-9502103/',
  ),
  'cheese-fries': stockPhoto(
    'cheese-fries.jpg',
    'Golden fries topped with grated cheese.',
    39799203,
    'https://www.pexels.com/photo/close-up-of-crispy-french-fries-with-cheese-39799203/',
  ),
  'white-sauce-pasta': stockPhoto(
    'white-sauce-pasta.jpg',
    'Creamy pasta in white sauce with herbs.',
    2703468,
    'https://www.pexels.com/photo/close-up-photography-of-pasta-with-white-sauce-2703468/',
  ),
  'red-sauce-pasta': stockPhoto(
    'red-sauce-pasta.jpg',
    'Pasta tossed in a rich tomato red sauce.',
    36430171,
    'https://www.pexels.com/photo/delicious-spaghetti-with-tomato-sauce-in-white-plate-36430171/',
  ),
  'veg-grilled': stockPhoto(
    'veg-grilled-sandwich.jpg',
    'Grilled vegetable sandwich with fresh lettuce and tomato.',
    37853683,
    'https://www.pexels.com/photo/delicious-grilled-vegetable-sandwich-on-plate-37853683/',
  ),
  'veg-corn': stockPhoto(
    'veg-corn-sandwich.jpg',
    'Grilled vegetable sandwich with visible sweet corn.',
    36268518,
    'https://www.pexels.com/photo/stacked-grilled-veggie-sandwich-on-plate-36268518/',
  ),
  'veg-cheese': stockPhoto(
    'veg-cheese-sandwich.jpg',
    'Grilled cheese sandwich with fresh vegetables.',
    40135584,
    'https://www.pexels.com/photo/grilled-cheese-sandwich-with-fresh-vegetables-40135584/',
  ),
  'veg-paneer': stockPhoto(
    'veg-paneer-sandwich.jpg',
    'Grilled paneer and vegetable sandwich.',
    36268517,
    'https://www.pexels.com/photo/grilled-paneer-corn-sandwich-with-sauces-36268517/',
  ),
  'masala-maggi': stockPhoto(
    'masala-maggi.jpg',
    'Indian-style masala noodles tossed with vegetables.',
    4635600,
    'https://www.pexels.com/photo/close-up-photo-of-noodles-4635600/',
  ),
  'gravy-maggi': stockPhoto(
    'gravy-maggi.jpg',
    'Saucy noodles with vegetables, representing gravy-style Maggi.',
    27238149,
    'https://www.pexels.com/photo/a-bowl-of-noodles-with-vegetables-and-sauce-27238149/',
  ),
  'onion-pizza': stockPhoto(
    'onion-pizza.jpg',
    'Cheese pizza topped with onion slices.',
    11485254,
    'https://www.pexels.com/photo/pizza-on-round-wooden-board-11485254/',
  ),
  'capsicum-pizza': stockPhoto(
    'capsicum-pizza.jpg',
    'Vegetarian pizza topped with green and red bell peppers.',
    16077410,
    'https://www.pexels.com/photo/a-pizza-with-peppers-16077410/',
  ),
  'corn-pizza': stockPhoto(
    'corn-pizza.jpg',
    'Sweet corn pizza with melted cheese.',
    31450861,
    'https://www.pexels.com/photo/delicious-sweet-corn-pizza-on-rustic-table-31450861/',
  ),
  'onion-paneer-pizza': stockPhoto(
    'onion-paneer-pizza.jpg',
    'Pizza topped with paneer cubes, onion, and green pepper.',
    35123976,
    'https://www.pexels.com/photo/delicious-paneer-pizza-slice-on-black-tray-35123976/',
  ),
  'corn-cheese-pizza': stockPhoto(
    'corn-cheese-pizza.jpg',
    'Pizza topped with sweet corn and cheese.',
    31450844,
    'https://www.pexels.com/photo/delicious-corn-and-cheese-pizza-on-rustic-surface-31450844/',
  ),
  'customized-combo-pizza': awaitingProductPhoto('Customized Combo Pizza'),
  'cold-coffee': {
    src: '/images/menu/cold-coffee.jpg',
    alt: 'Iced cold coffee with milk served in a clear glass.',
    isPlaceholder: false,
    source: 'Pexels photo 11100423',
    fit: 'contain',
  },
  'oreo-shake': {
    src: '/images/menu/oreo-shake.jpg',
    alt: 'Oreo-style milkshake topped with an Oreo cookie.',
    isPlaceholder: false,
    source: 'Pexels photo 40135525',
    fit: 'contain',
  },
  'kitkat-shake': awaitingProductPhoto('KitKat Shake'),
  nutella: stockPhoto(
    'nutella-shake.jpg',
    'Chocolate hazelnut milkshake topped with cream and chocolate shavings.',
    1562465,
    'https://www.pexels.com/photo/cup-of-drink-1562465/',
  ),
  'cold-drink': stockPhoto(
    'cold-drink.jpg',
    'Unbranded glass bottles of chilled soft drinks.',
    26791692,
    'https://www.pexels.com/photo/bottles-of-soda-26791692/',
  ),
}

export const heroImage = stockPhoto(
  'hero-paneer-pizza.jpg',
  'Vegetarian paneer pizza with herbs and cheese.',
  19081127,
  'https://www.pexels.com/photo/pizza-19081127/',
)
