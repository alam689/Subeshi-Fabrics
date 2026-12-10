import type { ColorFamily, Localized, Swatch } from '../types'

const s = (key: string, en: string, bn: string, hex: string, family: ColorFamily): Swatch => ({ key, name: { en, bn }, hex, family })

/** Every colour the shop stocks. Variants refer to these by key. */
export const COLORS: Record<string, Swatch> = Object.fromEntries(
  [
    s('maroon', 'Maroon', 'মেরুন', '#7a1f3d', 'red'),
    s('red', 'Red', 'লাল', '#c8102e', 'red'),
    s('pink', 'Pink', 'গোলাপি', '#e0679a', 'pink'),
    s('peach', 'Peach', 'পিচ', '#f2a58a', 'pink'),
    s('onion', 'Onion pink', 'পেঁয়াজ রঙ', '#c98f9c', 'pink'),
    s('orange', 'Orange', 'কমলা', '#e8742a', 'orange'),
    s('mustard', 'Mustard', 'সরিষা হলুদ', '#d4a017', 'yellow'),
    s('lemon', 'Lemon', 'লেবু হলুদ', '#efe27a', 'yellow'),
    s('olive', 'Olive', 'জলপাই', '#6b7b3a', 'green'),
    s('bottle', 'Bottle green', 'বোতল সবুজ', '#0b5d3b', 'green'),
    s('mint', 'Mint', 'মিন্ট', '#9fd8c0', 'green'),
    s('teal', 'Teal', 'টিল', '#0f7c80', 'blue'),
    s('sky', 'Sky blue', 'আকাশি', '#7fb8e0', 'blue'),
    s('royal', 'Royal blue', 'রয়্যাল ব্লু', '#2342a6', 'blue'),
    s('navy', 'Navy', 'নেভি', '#1b2a4a', 'blue'),
    s('purple', 'Purple', 'বেগুনি', '#5b2a86', 'purple'),
    s('lavender', 'Lavender', 'ল্যাভেন্ডার', '#b9a3d6', 'purple'),
    s('brown', 'Brown', 'বাদামি', '#6b4226', 'brown'),
    s('beige', 'Beige', 'বেইজ', '#d9c4a0', 'brown'),
    s('offwhite', 'Off-white', 'অফ-হোয়াইট', '#f3ecdc', 'white'),
    s('white', 'White', 'সাদা', '#ffffff', 'white'),
    s('black', 'Black', 'কালো', '#1a1a1a', 'black'),
    s('grey', 'Grey', 'ধূসর', '#8a8f98', 'grey'),
    s('gold', 'Gold', 'সোনালি', '#c9a227', 'gold'),
    s('silver', 'Silver', 'রুপালি', '#b8bcc4', 'grey'),
  ].map((c) => [c.key, c]),
)

export const COLOR_FAMILIES: { key: ColorFamily; name: Localized; hex: string }[] = [
  { key: 'red', name: { en: 'Red & maroon', bn: 'লাল ও মেরুন' }, hex: '#a3173a' },
  { key: 'pink', name: { en: 'Pink & peach', bn: 'গোলাপি ও পিচ' }, hex: '#e0679a' },
  { key: 'orange', name: { en: 'Orange', bn: 'কমলা' }, hex: '#e8742a' },
  { key: 'yellow', name: { en: 'Yellow', bn: 'হলুদ' }, hex: '#d4a017' },
  { key: 'green', name: { en: 'Green', bn: 'সবুজ' }, hex: '#0b7d4b' },
  { key: 'blue', name: { en: 'Blue & teal', bn: 'নীল ও টিল' }, hex: '#2342a6' },
  { key: 'purple', name: { en: 'Purple', bn: 'বেগুনি' }, hex: '#5b2a86' },
  { key: 'brown', name: { en: 'Brown & beige', bn: 'বাদামি ও বেইজ' }, hex: '#8b5e3c' },
  { key: 'white', name: { en: 'White', bn: 'সাদা' }, hex: '#f3ecdc' },
  { key: 'black', name: { en: 'Black', bn: 'কালো' }, hex: '#1a1a1a' },
  { key: 'grey', name: { en: 'Grey & silver', bn: 'ধূসর ও রুপালি' }, hex: '#8a8f98' },
  { key: 'gold', name: { en: 'Gold', bn: 'সোনালি' }, hex: '#c9a227' },
]

export const MATERIALS: Record<string, Localized> = {
  cotton: { en: 'Cotton', bn: 'সুতি' },
  lawn: { en: 'Lawn', bn: 'লন' },
  georgette: { en: 'Georgette', bn: 'জর্জেট' },
  chiffon: { en: 'Chiffon', bn: 'শিফন' },
  silk: { en: 'Silk', bn: 'সিল্ক' },
  katan: { en: 'Katan', bn: 'কাতান' },
  jamdani: { en: 'Jamdani', bn: 'জামদানি' },
  muslin: { en: 'Muslin', bn: 'মসলিন' },
  linen: { en: 'Linen', bn: 'লিনেন' },
  khadi: { en: 'Khadi', bn: 'খাদি' },
  net: { en: 'Net', bn: 'নেট' },
  velvet: { en: 'Velvet', bn: 'ভেলভেট' },
  viscose: { en: 'Viscose', bn: 'ভিসকস' },
  poplin: { en: 'Poplin', bn: 'পপলিন' },
  polyester: { en: 'Polyester', bn: 'পলিয়েস্টার' },
  mixed: { en: 'Mixed', bn: 'মিশ্র' },
  metal: { en: 'Metal', bn: 'ধাতু' },
  leather: { en: 'Synthetic leather', bn: 'সিনথেটিক লেদার' },
}

export const SIZES = ['S', 'M', 'L', 'XL', 'XXL']
