export interface Product {
  id: string;
  name: string;
  family: string;
  flavor: string;
  accentColor: string;
  backgroundColor: string;
  description: string;
  environment: {
    fogColor: string;
    fogDensity: number;
    particleColor: string;
    ambientLight: string;
    directionalLight: string;
  };
  particles: {
    count: number;
    size: number;
    speed: number;
  };
  lighting: {
    intensity: number;
    color: string;
  };
  model: {
    texture: string;
    bodyColor: string;
    topColor: string;
  };
}

export const products: Product[] = [
  {
    id: 'original-green',
    name: 'Monster Energy Original',
    family: 'ORIGINAL',
    flavor: 'Green',
    accentColor: '#A8D036',
    backgroundColor: '#0A0A0A',
    description: 'The beast that started it all. Unleash the original energy.',
    environment: {
      fogColor: '#0A0A0A',
      fogDensity: 0.02,
      particleColor: '#A8D036',
      ambientLight: '#1A1A1A',
      directionalLight: '#A8D036',
    },
    particles: { count: 800, size: 0.02, speed: 0.5 },
    lighting: { intensity: 1.5, color: '#A8D036' },
    model: { texture: '/imgmonster.jpg', bodyColor: '#1A1A1A', topColor: '#A8D036' },
  },
  {
    id: 'ultra-zero',
    name: 'Ultra Zero',
    family: 'ULTRA',
    flavor: 'Zero Sugar',
    accentColor: '#FFFFFF',
    backgroundColor: '#0A0A0A',
    description: 'Zero sugar. Zero compromise. Pure energy.',
    environment: {
      fogColor: '#0D0D0D',
      fogDensity: 0.015,
      particleColor: '#FFFFFF',
      ambientLight: '#1A1A1A',
      directionalLight: '#FFFFFF',
    },
    particles: { count: 600, size: 0.015, speed: 0.3 },
    lighting: { intensity: 1.2, color: '#FFFFFF' },
    model: { texture: '/imgmonster.jpg', bodyColor: '#FFFFFF', topColor: '#CCCCCC' },
  },
  {
    id: 'ultra-paradise',
    name: 'Ultra Paradise',
    family: 'ULTRA',
    flavor: 'Kiwi Lime Cucumber',
    accentColor: '#4ECDC4',
    backgroundColor: '#0A0A0A',
    description: 'Paradise found. Tropical energy unleashed.',
    environment: {
      fogColor: '#0A1A1A',
      fogDensity: 0.02,
      particleColor: '#4ECDC4',
      ambientLight: '#0A1A1A',
      directionalLight: '#4ECDC4',
    },
    particles: { count: 700, size: 0.018, speed: 0.4 },
    lighting: { intensity: 1.3, color: '#4ECDC4' },
    model: { texture: '/imgmonster.jpg', bodyColor: '#0D2A2A', topColor: '#4ECDC4' },
  },
  {
    id: 'ultra-blue',
    name: 'Ultra Blue',
    family: 'ULTRA',
    flavor: 'Blue Raspberry',
    accentColor: '#007BFF',
    backgroundColor: '#0A0A0A',
    description: 'Electric blue energy. Ride the lightning.',
    environment: {
      fogColor: '#0A0A1A',
      fogDensity: 0.02,
      particleColor: '#007BFF',
      ambientLight: '#0A0A1A',
      directionalLight: '#007BFF',
    },
    particles: { count: 750, size: 0.02, speed: 0.6 },
    lighting: { intensity: 1.4, color: '#007BFF' },
    model: { texture: '/imgmonster.jpg', bodyColor: '#0D0D2A', topColor: '#007BFF' },
  },
  {
    id: 'ultra-violet',
    name: 'Ultra Violet',
    family: 'ULTRA',
    flavor: 'Citrus Grape',
    accentColor: '#8B5CF6',
    backgroundColor: '#0A0A0A',
    description: 'Violet velocity. Energy in ultra spectrum.',
    environment: {
      fogColor: '#1A0A1A',
      fogDensity: 0.02,
      particleColor: '#8B5CF6',
      ambientLight: '#1A0A1A',
      directionalLight: '#8B5CF6',
    },
    particles: { count: 700, size: 0.018, speed: 0.4 },
    lighting: { intensity: 1.3, color: '#8B5CF6' },
    model: { texture: '/imgmonster.jpg', bodyColor: '#2A0D2A', topColor: '#8B5CF6' },
  },
  {
    id: 'mango-loco',
    name: 'Mango Loco',
    family: 'JUICE MONSTER',
    flavor: 'Mango',
    accentColor: '#FF6B00',
    backgroundColor: '#0A0A0A',
    description: 'Tropical chaos. Mango madness unleashed.',
    environment: {
      fogColor: '#1A0D0A',
      fogDensity: 0.025,
      particleColor: '#FF6B00',
      ambientLight: '#1A0D0A',
      directionalLight: '#FF6B00',
    },
    particles: { count: 900, size: 0.025, speed: 0.7 },
    lighting: { intensity: 1.6, color: '#FF6B00' },
    model: { texture: '/imgmonster.jpg', bodyColor: '#2A1A0A', topColor: '#FF6B00' },
  },
  {
    id: 'pipeline-punch',
    name: 'Pipeline Punch',
    family: 'JUICE MONSTER',
    flavor: 'Fruit Punch',
    accentColor: '#FF1A5A',
    backgroundColor: '#0A0A0A',
    description: 'Punch through limits. Fruit fury.',
    environment: {
      fogColor: '#1A0A0D',
      fogDensity: 0.02,
      particleColor: '#FF1A5A',
      ambientLight: '#1A0A0D',
      directionalLight: '#FF1A5A',
    },
    particles: { count: 800, size: 0.02, speed: 0.5 },
    lighting: { intensity: 1.5, color: '#FF1A5A' },
    model: { texture: '/imgmonster.jpg', bodyColor: '#2A0A0D', topColor: '#FF1A5A' },
  },
  {
    id: 'pacific-punch',
    name: 'Pacific Punch',
    family: 'JUICE MONSTER',
    flavor: 'Tropical Punch',
    accentColor: '#FF8C00',
    backgroundColor: '#0A0A0A',
    description: 'Ride the wave. Pacific power.',
    environment: {
      fogColor: '#1A100A',
      fogDensity: 0.02,
      particleColor: '#FF8C00',
      ambientLight: '#1A100A',
      directionalLight: '#FF8C00',
    },
    particles: { count: 850, size: 0.022, speed: 0.55 },
    lighting: { intensity: 1.4, color: '#FF8C00' },
    model: { texture: '/imgmonster.jpg', bodyColor: '#2A1A0A', topColor: '#FF8C00' },
  },
];

export const getProductById = (id: string): Product | undefined => {
  return products.find(p => p.id === id);
};

export const productFamilies = [...new Set(products.map(p => p.family))];