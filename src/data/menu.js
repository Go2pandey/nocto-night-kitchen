import { menuImageMap } from './menuImages.js'

const cheeseSlice = { id: 'cheese-slice', name: 'Cheese Slice', price: 20 }
const amulButter = { id: 'amul-butter', name: 'Amul Butter', price: 20 }
const extraCheese = { id: 'extra-cheese', name: 'Extra Cheese', price: 30 }

function product({
  id,
  name,
  price,
  priceLabel,
  description,
  addOns = [],
}) {
  const image = menuImageMap[id]
  if (!image) throw new Error(`Missing menu image mapping for ${id}`)

  return {
    id,
    name,
    price,
    priceLabel,
    image,
    description,
    isVeg: true,
    addOns,
  }
}

export const menuCategories = [
  {
    id: 'burgers',
    name: 'Burgers',
    products: [
      product({
        id: 'aloo-tikki-burger',
        name: 'Aloo Tikki Burger',
        price: 59,
        description: 'A golden aloo tikki in a soft toasted bun.',
        addOns: [cheeseSlice],
      }),
      product({
        id: 'veg-burger',
        name: 'Veg Burger',
        price: 69,
        description: 'A classic veggie patty with crisp fresh toppings.',
        addOns: [cheeseSlice],
      }),
      product({
        id: 'veg-kurkure',
        name: 'Veg Kurkure',
        price: 79,
        description: 'A crunchy veggie patty with a satisfying bite.',
        addOns: [cheeseSlice],
      }),
      product({
        id: 'double-aloo-tikki-burger',
        name: 'Double Aloo Tikki Burger',
        price: 89,
        description: 'Two golden aloo tikkis, stacked for bigger cravings.',
        addOns: [cheeseSlice],
      }),
      product({
        id: 'paneer-burger',
        name: 'Paneer Burger',
        price: 109,
        description: 'A satisfying paneer burger with fresh toppings.',
        addOns: [cheeseSlice],
      }),
      product({
        id: 'paneer-kurkure',
        name: 'Paneer Kurkure',
        price: 119,
        description: 'Crispy paneer with a fresh, crunchy finish.',
        addOns: [cheeseSlice],
      }),
    ],
  },
  {
    id: 'fries',
    name: 'Fries',
    products: [
      product({
        id: 'salted-fries',
        name: 'Salted Fries',
        price: 69,
        description: 'Golden-cut fries with a simple salt finish.',
      }),
      product({
        id: 'cheese-fries',
        name: 'Cheese Fries',
        price: 89,
        description: 'Crispy fries topped with rich cheese.',
      }),
    ],
  },
  {
    id: 'pasta',
    name: 'Pasta',
    products: [
      product({
        id: 'white-sauce-pasta',
        name: 'White Sauce Pasta',
        price: 109,
        description: 'Comforting pasta in a creamy white sauce.',
      }),
      product({
        id: 'red-sauce-pasta',
        name: 'Red Sauce Pasta',
        price: 109,
        description: 'Pasta tossed in a rich tomato red sauce.',
      }),
    ],
  },
  {
    id: 'sandwich',
    name: 'Sandwich',
    products: [
      product({
        id: 'veg-grilled',
        name: 'Veg Grilled',
        price: 89,
        description: 'A warm, crisp grilled vegetable sandwich.',
        addOns: [amulButter],
      }),
      product({
        id: 'veg-corn',
        name: 'Veg Corn',
        price: 99,
        description: 'Sweet corn in a toasted vegetarian sandwich.',
        addOns: [amulButter],
      }),
      product({
        id: 'veg-cheese',
        name: 'Veg Cheese',
        price: 109,
        description: 'Grilled vegetables with a generous cheesy finish.',
        addOns: [amulButter],
      }),
      product({
        id: 'veg-paneer',
        name: 'Veg Paneer',
        price: 129,
        description: 'A hearty paneer and vegetable sandwich.',
        addOns: [amulButter],
      }),
    ],
  },
  {
    id: 'maggi',
    name: 'Maggi',
    products: [
      product({
        id: 'masala-maggi',
        name: 'Masala Maggi',
        price: 59,
        description: 'A comforting bowl of masala noodles.',
      }),
      product({
        id: 'gravy-maggi',
        name: 'Gravy Maggi',
        price: 59,
        description: 'Noodles served with a warm, savoury gravy.',
      }),
    ],
  },
  {
    id: 'pizza',
    name: 'Pizza',
    products: [
      product({
        id: 'onion-pizza',
        name: 'Onion Pizza',
        price: 79,
        description: 'A crisp pizza topped with onion.',
        addOns: [extraCheese],
      }),
      product({
        id: 'capsicum-pizza',
        name: 'Capsicum Pizza',
        price: 79,
        description: 'A crisp pizza topped with green capsicum.',
        addOns: [extraCheese],
      }),
      product({
        id: 'corn-pizza',
        name: 'Corn Pizza',
        price: 89,
        description: 'Sweet corn on a crisp, cheesy pizza base.',
        addOns: [extraCheese],
      }),
      product({
        id: 'onion-paneer-pizza',
        name: 'Onion & Paneer',
        price: 99,
        description: 'Onion and paneer on a freshly baked pizza.',
        addOns: [extraCheese],
      }),
      product({
        id: 'corn-cheese-pizza',
        name: 'Corn & Cheese',
        price: 99,
        description: 'A cheesy pizza with sweet corn in every bite.',
        addOns: [extraCheese],
      }),
      product({
        id: 'customized-combo-pizza',
        name: 'Customized Combo',
        price: 119,
        description: 'A combination of vegetarian pizza toppings.',
        addOns: [extraCheese],
      }),
    ],
  },
  {
    id: 'drinks',
    name: 'Drinks',
    products: [
      product({
        id: 'cold-coffee',
        name: 'Cold Coffee',
        price: 69,
        description: 'A chilled coffee to go with your late-night bite.',
      }),
      product({
        id: 'oreo-shake',
        name: 'Oreo Shake',
        price: 99,
        description: 'A cool, creamy cookie shake.',
      }),
      product({
        id: 'kitkat-shake',
        name: 'KitKat Shake',
        price: 109,
        description: 'A rich chocolate shake with a crunchy finish.',
      }),
      product({
        id: 'nutella',
        name: 'Nutella',
        price: 129,
        description: 'A thick, chocolate-hazelnut treat.',
      }),
      product({
        id: 'cold-drink',
        name: 'Cold Drink',
        price: null,
        priceLabel: 'MRP',
        description: 'Price to be confirmed before ordering.',
      }),
    ],
  },
]
