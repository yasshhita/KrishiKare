// Fixed lists used in more than one place, so a typo can't creep in.
export const ROLES = ['farmer', 'buyer', 'admin'];

export const PRODUCT_CATEGORIES = ['vegetables', 'fruits', 'grains', 'pulses', 'spices', 'dairy'];

export const PRODUCT_IMAGES = [
  'apple', 'banana', 'beans', 'brinjal', 'broccoli', 'capsicum', 'carrot', 'chilli', 'coconut',
  'corn', 'cucumber', 'egg', 'garlic', 'ginger', 'grapes', 'greens', 'groundnut', 'honey',
  'lemon', 'mango', 'milk', 'onion', 'peas', 'potato', 'rice', 'tomato', 'watermelon',
];

export const EQUIPMENT_TYPES = ['tractor', 'harvester', 'rotavator', 'drone', 'pump', 'trolley'];

// Which status an order may move to next. Anything not listed is refused.
export const ORDER_FLOW = {
  placed: ['confirmed', 'cancelled'],
  confirmed: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

export const RENTAL_FLOW = {
  requested: ['approved', 'declined', 'cancelled'],
  approved: ['returned', 'cancelled'],
  declined: [],
  cancelled: [],
  returned: [],
};

// Insurance plans. The premium rates follow the farmer's share under India's
// PMFBY scheme: 2% for kharif crops, 1.5% for rabi and 5% for horticulture.
export const INSURANCE_PLANS = [
  {
    id: 'kharif',
    name: 'Kharif cover',
    season: 'June to October',
    rate: 0.02,
    sumPerAcre: 32000,
    crops: ['Paddy', 'Maize', 'Cotton', 'Soybean', 'Groundnut'],
    covers: ['Drought and dry spells', 'Flood and waterlogging', 'Pests and disease'],
  },
  {
    id: 'rabi',
    name: 'Rabi cover',
    season: 'November to April',
    rate: 0.015,
    sumPerAcre: 36000,
    crops: ['Wheat', 'Mustard', 'Gram', 'Barley', 'Peas'],
    covers: ['Hailstorm', 'Unseasonal rain', 'Frost and cold wave'],
  },
  {
    id: 'horticulture',
    name: 'Horticulture cover',
    season: 'All year',
    rate: 0.05,
    sumPerAcre: 60000,
    crops: ['Tomato', 'Onion', 'Potato', 'Mango', 'Banana', 'Chilli'],
    covers: ['Storm and wind damage', 'Pests and disease', 'Loss after harvest, up to 14 days'],
  },
];
