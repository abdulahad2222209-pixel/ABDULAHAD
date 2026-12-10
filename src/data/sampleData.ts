import { OutfitSuggestion, SavedOutfit, UserPreferences, WardrobeItem } from '../types';

export const HERO_CAPSULE_IMAGE = '/src/assets/images/hero_editorial_capsule_1796931999076.jpg';

export const SAMPLE_WARDROBE_ITEMS: WardrobeItem[] = [
  {
    id: 'item_white_shirt',
    name: 'Crisp White Poplin Shirt',
    category: 'Tops',
    color: 'White',
    season: 'All-Season',
    imageUrl: '/src/assets/images/item_white_shirt_1796931996843.jpg',
    notes: 'Relaxed tailored fit in breathable organic cotton; easy to tuck or layer open.',
    createdAt: '2026-12-01T09:00:00.000Z',
  },
  {
    id: 'item_black_jeans',
    name: 'Straight-Leg Black Denim',
    category: 'Bottoms',
    color: 'Black',
    season: 'All-Season',
    imageUrl: '/src/assets/images/item_black_jeans_1796931997044.jpg',
    notes: 'Matte washed selvedge denim with clean straight cut.',
    createdAt: '2026-12-01T09:05:00.000Z',
  },
  {
    id: 'item_beige_jacket',
    name: 'Warm Sand Chore Jacket',
    category: 'Outerwear',
    color: 'Beige',
    season: 'Spring / Fall',
    imageUrl: '/src/assets/images/item_beige_jacket_1796931998020.jpg',
    notes: 'Structured cotton twill overshirt with utility patch pockets.',
    createdAt: '2026-12-01T09:10:00.000Z',
  },
  {
    id: 'item_white_sneakers',
    name: 'Minimalist White Court Sneakers',
    category: 'Footwear',
    color: 'White',
    season: 'All-Season',
    imageUrl: '/src/assets/images/item_white_sneakers_1796931998611.jpg',
    notes: 'Low-profile matte off-white leather sneakers for everyday walking.',
    createdAt: '2026-12-01T09:15:00.000Z',
  },
  {
    id: 'item_charcoal_knit',
    name: 'Charcoal Merino Crewneck',
    category: 'Tops',
    color: 'Gray',
    season: 'Winter',
    imageUrl: '/src/assets/images/item_charcoal_knit_1796931998750.jpg',
    notes: 'Fine-gauge heather merino wool sweater; layers smoothly under coats.',
    createdAt: '2026-12-01T09:20:00.000Z',
  },
  {
    id: 'item_olive_trousers',
    name: 'Pleated Olive Chino Trousers',
    category: 'Bottoms',
    color: 'Olive',
    season: 'Spring / Fall',
    imageUrl: 'svg:trousers:#5A6351',
    notes: 'Soft tapered cotton twill trousers in muted sage-olive.',
    createdAt: '2026-12-01T09:25:00.000Z',
  },
  {
    id: 'item_navy_blazer',
    name: 'Unstructured Navy Wool Blazer',
    category: 'Outerwear',
    color: 'Navy',
    season: 'All-Season',
    imageUrl: 'svg:blazer:#233046',
    notes: 'Soft-shouldered single-breasted blazer suited for smart casual days.',
    createdAt: '2026-12-01T09:30:00.000Z',
  },
  {
    id: 'item_black_loafers',
    name: 'Classic Black Penny Loafers',
    category: 'Footwear',
    color: 'Black',
    season: 'All-Season',
    imageUrl: 'svg:loafers:#1F1E1D',
    notes: 'Polished leather slip-on loafers that elevate jeans or chinos.',
    createdAt: '2026-12-01T09:35:00.000Z',
  },
  {
    id: 'item_canvas_tote',
    name: 'Heavy Canvas Everyday Tote',
    category: 'Accessories',
    color: 'Cream',
    season: 'All-Season',
    imageUrl: 'svg:tote:#DCD4C6',
    notes: 'Structured natural ecru cotton canvas tote fits a laptop and notebook.',
    createdAt: '2026-12-01T09:40:00.000Z',
  },
];

export const HOME_SAMPLE_LOOKS: Array<{
  outfit: OutfitSuggestion;
  occasion: string;
  stylePreference: string;
  season: string;
}> = [
  {
    occasion: 'University',
    stylePreference: 'Minimal',
    season: 'Mild Weather',
    outfit: {
      id: 'sample_look_1',
      title: 'Relaxed Studio Uniform',
      itemIds: ['item_white_shirt', 'item_black_jeans', 'item_beige_jacket', 'item_white_sneakers'],
      reason:
        'Warm sand cotton twill softens the contrast between a crisp white shirt and matte black denim, anchored by clean white leather sneakers.',
      stylingTips: [
        'Leave the chore jacket unbuttoned over an untucked or French-tucked shirt.',
        'Cuff the sleeves once at the wrist for an effortless proportion.',
      ],
    },
  },
  {
    occasion: 'Smart Casual Work',
    stylePreference: 'Classic',
    season: 'Cool / Autumn',
    outfit: {
      id: 'sample_look_2',
      title: 'Tonal Merino & Tailoring',
      itemIds: ['item_charcoal_knit', 'item_olive_trousers', 'item_navy_blazer', 'item_black_loafers'],
      reason:
        'Heather charcoal merino pairs smoothly with muted olive chinos and an unstructured navy blazer for grounded, low-contrast refinement.',
      stylingTips: [
        'Keep the knitwear collar neat beneath the blazer lapel.',
        'Pair with dark socks to create an unbroken line into the penny loafers.',
      ],
    },
  },
  {
    occasion: 'Weekend Gallery Walk',
    stylePreference: 'Relaxed Editorial',
    season: 'Spring / Fall',
    outfit: {
      id: 'sample_look_3',
      title: 'Neutral Layers & Canvas',
      itemIds: ['item_charcoal_knit', 'item_black_jeans', 'item_beige_jacket', 'item_canvas_tote'],
      reason:
        'Texture-rich merino wool and structured twill give monochrome black denim visual depth while the ecru canvas tote echoes the warm jacket tone.',
      stylingTips: [
        'Push sweater sleeves slightly below the jacket cuff.',
        'Swap sneakers for loafers if heading directly to dinner.',
      ],
    },
  },
];

export const INITIAL_SAVED_OUTFITS: SavedOutfit[] = [
  {
    id: 'saved_demo_1',
    title: 'Relaxed Studio Uniform',
    itemIds: ['item_white_shirt', 'item_black_jeans', 'item_beige_jacket', 'item_white_sneakers'],
    occasion: 'University',
    stylePreference: 'Minimal',
    season: 'Mild Weather',
    reason:
      'Warm sand cotton twill softens the contrast between a crisp white shirt and matte black denim, anchored by clean white leather sneakers.',
    stylingTips: [
      'Leave the chore jacket unbuttoned over a relaxed French-tuck.',
      'Cuff the jacket sleeves once for balanced proportions.',
    ],
    createdAt: '2026-12-08T14:30:00.000Z',
  },
];

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  displayName: 'Alex Mercer',
  preferredStyles: ['Minimal', 'Smart Casual'],
  excludedColors: [],
  defaultSeason: 'Mild Weather',
  theme: 'light',
};
