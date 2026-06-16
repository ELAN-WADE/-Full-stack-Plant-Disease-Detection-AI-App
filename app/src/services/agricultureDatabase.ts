/**
 * Agriculture Database
 * Provides detailed cultivation and care information for identified plants
 * This database supplements the backend API predictions
 */

export const agricultureDatabase = {
  'Tomato': {
    commonName: 'Tomato',
    scientificName: 'Solanum lycopersicum',
    family: 'Solanaceae',
    climate: ['Subtropical', 'Temperate', 'Tropical'],
    soilType: ['Well-draining loam', 'Sandy loam', 'Fertile soil'],
    waterNeeds: 'Moderate to High (1-2 inches per week)',
    sunlight: 'Full sun (6-8 hours daily)',
    growingSeasons: ['Spring', 'Summer'],
    temperature: { min: 15, max: 35 },
    daysToMaturity: 60,
    spacing: '24-36 inches apart',
    fertilizer: 'Balanced NPK, high in potassium',
    pests: ['Hornworms', 'Spider mites', 'Whiteflies', 'Aphids', 'Flea beetles'],
    diseases: ['Late blight', 'Early blight', 'Septoria leaf spot', 'Leaf mold', 'Fusarium wilt'],
    harvestMonths: ['June', 'July', 'August', 'September', 'October'],
    uses: ['Culinary', 'Canning', 'Fresh consumption', 'Sauce production', 'Juice']
  },
  'Potato': {
    commonName: 'Potato',
    scientificName: 'Solanum tuberosum',
    family: 'Solanaceae',
    climate: ['Cool climate', 'Temperate', 'Subtropical'],
    soilType: ['Slightly acidic loam', 'Sandy soil', 'Well-draining soil'],
    waterNeeds: 'High (1.5-2 inches per week)',
    sunlight: 'Full sun (6+ hours daily)',
    growingSeasons: ['Spring', 'Fall'],
    temperature: { min: 10, max: 25 },
    daysToMaturity: 70,
    spacing: '12-15 inches apart, rows 30 inches',
    fertilizer: 'High in potassium, balanced NPK',
    pests: ['Colorado potato beetle', 'Aphids', 'Flea beetles', 'Wireworms'],
    diseases: ['Late blight', 'Early blight', 'Verticillium wilt', 'Bacterial wilt'],
    harvestMonths: ['July', 'August', 'September', 'October'],
    uses: ['Culinary', 'Starch production', 'Animal feed', 'Industrial use', 'Seed potatoes']
  },
  'Apple': {
    commonName: 'Apple',
    scientificName: 'Malus domestica',
    family: 'Rosaceae',
    climate: ['Temperate', 'Cool climate'],
    soilType: ['Well-draining loam', 'Slightly acidic soil'],
    waterNeeds: 'Moderate (1-1.5 inches per week)',
    sunlight: 'Full sun (6-8 hours daily)',
    growingSeasons: ['Spring blooming', 'Fall harvest'],
    temperature: { min: -20, max: 30 },
    daysToMaturity: null,
    spacing: '15-25 feet apart',
    fertilizer: 'Balanced NPK with zinc and boron',
    pests: ['Codling moth', 'Aphids', 'Spider mites', 'Japanese beetles', 'Leaf miners'],
    diseases: ['Apple scab', 'Powdery mildew', 'Cedar apple rust', 'Sooty blotch'],
    harvestMonths: ['September', 'October', 'November'],
    uses: ['Fresh consumption', 'Juice production', 'Cider', 'Baking', 'Applesauce']
  },
  'Pepper': {
    commonName: 'Pepper (Bell)',
    scientificName: 'Capsicum annuum',
    family: 'Solanaceae',
    climate: ['Tropical', 'Subtropical', 'Temperate'],
    soilType: ['Well-draining loam', 'Rich organic soil'],
    waterNeeds: 'Moderate (1-1.5 inches per week)',
    sunlight: 'Full sun (6-8 hours daily)',
    growingSeasons: ['Spring', 'Summer'],
    temperature: { min: 18, max: 30 },
    daysToMaturity: 60,
    spacing: '18-24 inches apart',
    fertilizer: 'Balanced NPK with phosphorus',
    pests: ['Spider mites', 'Aphids', 'Thrips', 'Flea beetles'],
    diseases: ['Bacterial spot', 'Anthracnose', 'Fusarium wilt', 'Phytophthora'],
    harvestMonths: ['July', 'August', 'September', 'October'],
    uses: ['Fresh consumption', 'Cooking', 'Preservation', 'Spice production', 'Salads']
  },
  'Corn': {
    commonName: 'Corn (Maize)',
    scientificName: 'Zea mays',
    family: 'Poaceae',
    climate: ['Temperate', 'Subtropical', 'Tropical'],
    soilType: ['Well-draining loam', 'Clay loam', 'Fertile soil'],
    waterNeeds: 'High (1-1.5 inches per week)',
    sunlight: 'Full sun (6-8 hours daily)',
    growingSeasons: ['Spring', 'Summer'],
    temperature: { min: 10, max: 35 },
    daysToMaturity: 80,
    spacing: '8-12 inches apart, rows 30 inches',
    fertilizer: 'High nitrogen, balanced NPK',
    pests: ['Corn borers', 'Fall armyworm', 'Aphids', 'Grasshoppers'],
    diseases: ['Northern leaf blight', 'Gray leaf spot', 'Rust', 'Smut'],
    harvestMonths: ['August', 'September', 'October'],
    uses: ['Food grain', 'Animal feed', 'Biofuel', 'Industrial use', 'Cornmeal']
  },
  'Grape': {
    commonName: 'Grape',
    scientificName: 'Vitis sp.',
    family: 'Vitaceae',
    climate: ['Temperate', 'Mediterranean', 'Subtropical'],
    soilType: ['Well-draining loam', 'Sandy soil', 'Slightly acidic'],
    waterNeeds: 'Moderate (1 inch per week)',
    sunlight: 'Full sun (6-8 hours daily)',
    growingSeasons: ['Spring growth', 'Summer ripening'],
    temperature: { min: -15, max: 35 },
    daysToMaturity: null,
    spacing: '6-8 feet apart on trellis',
    fertilizer: 'Balanced NPK with potassium',
    pests: ['Spider mites', 'Japanese beetles', 'Wasps', 'Leaf hoppers'],
    diseases: ['Black rot', 'Powdery mildew', 'Downy mildew', 'Anthracnose'],
    harvestMonths: ['August', 'September', 'October'],
    uses: ['Wine production', 'Table grapes', 'Raisins', 'Juice', 'Jam']
  },
  'Strawberry': {
    commonName: 'Strawberry',
    scientificName: 'Fragaria ananassa',
    family: 'Rosaceae',
    climate: ['Temperate', 'Subtropical'],
    soilType: ['Well-draining loam', 'Organic rich soil', 'Sandy loam'],
    waterNeeds: 'Moderate (1-1.5 inches per week)',
    sunlight: 'Full sun (6-8 hours daily)',
    growingSeasons: ['Spring blooming', 'Summer fruiting'],
    temperature: { min: -5, max: 30 },
    daysToMaturity: 30,
    spacing: '12-18 inches apart',
    fertilizer: 'Balanced NPK, high in potassium',
    pests: ['Spider mites', 'Slugs', 'Japanese beetles', 'Aphids'],
    diseases: ['Leaf scorch', 'Powdery mildew', 'Red stele', 'Gray mold'],
    harvestMonths: ['May', 'June', 'July', 'August'],
    uses: ['Fresh consumption', 'Jam production', 'Frozen fruit', 'Desserts', 'Juice']
  },
  'Blueberry': {
    commonName: 'Blueberry',
    scientificName: 'Vaccinium corymbosum',
    family: 'Ericaceae',
    climate: ['Temperate', 'Cool climate'],
    soilType: ['Acidic loam', 'Sandy soil', 'Peat moss'],
    waterNeeds: 'Moderate to High (1.5-2 inches per week)',
    sunlight: 'Full sun (6+ hours daily)',
    growingSeasons: ['Spring blooming', 'Summer fruiting'],
    temperature: { min: -20, max: 28 },
    daysToMaturity: null,
    spacing: '4-6 feet apart',
    fertilizer: 'Acid-forming fertilizer, high in sulfur',
    pests: ['Birds', 'Spider mites', 'Sawflies'],
    diseases: ['Mummy berry', 'Anthracnose', 'Canker'],
    harvestMonths: ['June', 'July', 'August', 'September'],
    uses: ['Fresh consumption', 'Frozen fruit', 'Baking', 'Juice', 'Jam']
  },
  'Peach': {
    commonName: 'Peach',
    scientificName: 'Prunus persica',
    family: 'Rosaceae',
    climate: ['Temperate', 'Subtropical'],
    soilType: ['Well-draining loam', 'Sandy soil'],
    waterNeeds: 'Moderate (1.5 inches per week)',
    sunlight: 'Full sun (6+ hours daily)',
    growingSeasons: ['Spring blooming', 'Summer fruiting'],
    temperature: { min: -20, max: 35 },
    daysToMaturity: null,
    spacing: '15-25 feet apart',
    fertilizer: 'Balanced NPK with calcium',
    pests: ['Plum curculio', 'Japanese beetles', 'Spider mites'],
    diseases: ['Bacterial spot', 'Brown rot', 'Leaf curl', 'Canker'],
    harvestMonths: ['June', 'July', 'August', 'September'],
    uses: ['Fresh consumption', 'Canning', 'Baking', 'Juice', 'Preserves']
  }
};

export type PlantName = keyof typeof agricultureDatabase;

export function getPlantInfo(plantName: string): typeof agricultureDatabase[PlantName] | null {
  const normalized = plantName.split('(')[0].trim() as PlantName;
  return agricultureDatabase[normalized] || agricultureDatabase['Tomato'];
}

export function getAllPlantNames(): string[] {
  return Object.keys(agricultureDatabase);
}
