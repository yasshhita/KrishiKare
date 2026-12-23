export const CATEGORIES = [
  { id: 'vegetables', name: 'Vegetables', image: 'brinjal' },
  { id: 'fruits', name: 'Fruits', image: 'mango' },
  { id: 'grains', name: 'Grains', image: 'rice' },
  { id: 'pulses', name: 'Pulses and nuts', image: 'groundnut' },
  { id: 'spices', name: 'Spices', image: 'chilli' },
  { id: 'dairy', name: 'Dairy, eggs, honey', image: 'milk' },
];

export const PICTURES = [
  'apple', 'banana', 'beans', 'brinjal', 'broccoli', 'capsicum', 'carrot', 'chilli', 'coconut',
  'corn', 'cucumber', 'egg', 'garlic', 'ginger', 'grapes', 'greens', 'groundnut', 'honey',
  'lemon', 'mango', 'milk', 'onion', 'peas', 'potato', 'rice', 'tomato', 'watermelon',
];

export const MACHINE_TYPES = [
  { id: 'tractor', name: 'Tractors' },
  { id: 'harvester', name: 'Harvesters' },
  { id: 'rotavator', name: 'Tillers' },
  { id: 'drone', name: 'Drones' },
  { id: 'pump', name: 'Pumps' },
  { id: 'trolley', name: 'Trolleys' },
];

export const homeFor = (user) => ({ farmer: '/farm/overview', admin: '/admin/overview' })[user.role] ?? '/market';
