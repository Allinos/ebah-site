'use strict';
const p = (f) => `/images/projects/${f}.webp`;
const a = (f) => `/images/art/${f}.webp`;

const residential = [
  ['Contemporary Family Residence', 'আধুনিক পৰিয়ালৰ বাসগৃহ', 'Puranigudam, Nagaon', 'residence-puranigudam-contemporary', 'Two-storey contemporary home with stone cladding, wooden louvres and a generous balcony.'],
  ['Three-Storey Residence', 'তিনিমহলীয়া বাসগৃহ', 'Bongaigaon', 'residence-bongaigaon', 'A classic three-storey family home with arched windows, balconies on every floor and a landscaped front yard.'],
  ['Modern Apartment Building', 'আধুনিক Apartment', 'Nagaon', 'apartment-nagaon', 'Multi-storey residential apartment with a bold vertical facade and covered parking.'],
  ['Urban Townhouse', 'চহৰীয়া Townhouse', 'Amlapatty, Nagaon', 'residence-amlapatty-nagaon', 'Compact multi-level townhouse designed for a narrow urban plot, with a rooftop terrace.'],
  ['Heritage-Style Villa', 'Heritage-শৈলীৰ Villa', 'Lawkhua Road, Nagaon', 'residence-lawkhua-road-nagaon', 'Colonial-inspired villa with pitched red roofs, columns and decorative balconies.'],
  ['A-Frame House', 'A-Frame ঘৰ', 'Hojai', 'a-frame-house-hojai', 'A striking A-frame home with steep roofs that shed heavy monsoon rain and a double-height living space.'],
  ['Mixed-Use Residence', 'Mixed-use বাসগৃহ', 'Haibargaon, Nagaon', 'residence-haibargaon-nagaon', 'Residence with ground-floor commercial space, glass balconies and a side staircase tower.'],
  ['Classic Two-Storey Villa', 'দুমহলীয়া Villa', 'Sivasagar', 'villa-sivasagar', 'Elegant white villa with a sloping tiled roof, large windows and a wide front porch.'],
  ['Colonial Bungalow', 'Colonial Bungalow', 'Digaru, Kamrup', 'residence-digaru-kamrup', 'Symmetrical bungalow with tall arched windows and a contrasting hipped roof.'],
  ['Corner Plot Residence', 'Corner Plot ৰ বাসগৃহ', 'Fauzzaipatty, Nagaon', 'residence-fauzzaipatty-nagaon', 'Multi-storey home designed to make the most of a corner plot, with balconies on both road frontages.'],
  ['Courtyard Family Home', 'চোতাল থকা ঘৰ', 'Puranigudam, Nagaon', 'residence-puranigudam-nagaon', 'Low-rise home with a planted courtyard, pergola and private parking.'],
  ['Gabled Modern Home', 'আধুনিক ঘৰ', 'Dodora, Kamrup', 'residence-dodora-kamrup', 'Contemporary gabled home with grey cladding, white walls and an open first-floor terrace.'],
  ['Statement Corner House', 'আকৰ্ষণীয় Corner ঘৰ', 'Nagaon', 'residence-nagaon-modern', 'Bold contemporary residence with feature walls in wood texture and blue glass.'],
  ['Hill-Town Residence', 'পাহাৰীয়া চহৰৰ বাসগৃহ', 'Bokolia, Karbi Anglong', 'residence-bokolia-karbi-anglong', 'Layered modern home with wooden accents, planters and a rooftop pergola.'],
  ['Tropical Modern Home', 'Tropical আধুনিক ঘৰ', 'Puranigudam, Nagaon', 'residence-puranigudam-tropical', 'Single-storey home with sloping roofs, a front verandah and lush landscaping.'],
  ['Four-Storey Apartment', 'চাৰিমহলীয়া Apartment', 'Amoni, Nagaon', 'apartment-amoni-nagaon', 'Clean, modern apartment block with dark cladding and large balconies.'],
];

const interiorImages = ['living-room', 'living-room-2', 'family-lounge', 'lounge', 'dining-area', 'dining-bar', 'master-bedroom', 'guest-bedroom', 'bedroom-teal', 'bedroom-stone-wall', 'study-bedroom', 'study-room', 'bedroom-kids'].map((n) => p(`interior-${n}`));

const art = [
  ['Hornbill Mural', 'হৰ্নবিল Mural', 'hornbill-mural'],
  ['Dhol & Japi — Assamese Motif', 'ঢোল আৰু জাপি', 'dhol-japi'],
  ['Flyover Pillar Art — Peacocks', 'Flyover খুঁটাৰ শিল্প — ময়ূৰ', 'pillar-peacocks'],
  ['Flyover Pillar Art — Egret', 'Flyover খুঁটাৰ শিল্প — বগলী', 'pillar-egret'],
  ['Gamosa Pattern Pillar', 'গামোচাৰ নক্সা', 'pillar-gamosa'],
  ['Road King Truck Art', 'Road King Truck Art', 'truck-art'],
  ['Macaw Wall Mural', 'Macaw Mural', 'macaw-mural'],
  ['Café Pop-Art Wall', 'Café Pop-Art', 'pop-art-wall'],
  ['Restaurant Feature Wall', 'Restaurant Feature Wall', 'restaurant-wings'],
  ['Beach Scene Mural', 'সাগৰৰ দৃশ্য Mural', 'beach-mural'],
];

module.exports = [
  ...residential.map(([title, title_as, location, img, description], i) => ({
    title,
    title_as,
    category: i === 6 ? 'Commercial' : 'Residential',
    location: `${location}, Assam`,
    image: p(img),
    images: [],
    description,
    order: i + 1,
    featured: [0, 1, 5, 7, 13, 15].includes(i),
  })),
  {
    title: 'Complete Home Interior',
    title_as: 'সম্পূৰ্ণ ঘৰৰ Interior',
    category: 'Interior',
    location: 'Panigaon Chariali, Nagaon, Assam',
    image: interiorImages[0],
    images: interiorImages.slice(1),
    description: 'Full interior design for a family home: living and dining areas, a bar counter, four bedrooms, a study and a kids’ room, with false ceilings, wall panelling and custom furniture.',
    order: 20,
    featured: true,
  },
  {
    title: 'Contemporary Living Room',
    title_as: 'আধুনিক Living Room',
    category: 'Interior',
    location: 'Hojai, Assam',
    image: p('interior-living-room-hojai'),
    images: [],
    description: 'Living room with a feature TV wall, layered false ceiling and warm wood finishes.',
    order: 21,
  },
  {
    title: 'Elegant Living Space',
    title_as: 'সুন্দৰ Living Space',
    category: 'Interior',
    location: 'Sivasagar, Assam',
    image: p('interior-living-room-sivasagar'),
    images: [],
    description: 'Bright, minimal living space with sheer curtains, wooden flooring and accent lighting.',
    order: 22,
  },
  ...art.map(([title, title_as, img], i) => ({
    title,
    title_as,
    category: 'Art & Craft',
    location: 'Assam',
    image: a(img),
    images: [],
    description: 'Hand-painted by the EBAH Art & Craft department.',
    order: 30 + i,
    featured: i === 0,
  })),
  {
    title: 'Café & Restaurant Murals',
    title_as: 'Café আৰু Restaurant Mural',
    category: 'Art & Craft',
    location: 'Assam',
    image: a('cafe-portrait-wall'),
    images: [a('road-king-cafe'), a('portrait-mural'), a('landscape-mural'), a('flyover-pillar-pattern'), a('pillar-bird')],
    description: 'A collection of portrait walls, themed murals and pillar art painted for cafés, restaurants and public spaces.',
    order: 45,
  },
];
