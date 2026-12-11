const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User     = require('./models/User');
const Category = require('./models/Category');
const Product  = require('./models/Product');
const Order    = require('./models/Order');

const categories = [
  { name: 'Power Tools',      icon: '🔌' },
  { name: 'Hand Tools',       icon: '🔨' },
  { name: 'Measuring Tools',  icon: '📐' },
  { name: 'Cutting Tools',    icon: '✂️' },
  { name: 'Safety Equipment', icon: '🦺' },
  { name: 'Welding',          icon: '🔥' },
  { name: 'Electrical',       icon: '⚡' },
  { name: 'Plumbing',         icon: '🚿' },
];

const users = [
  { name: 'Admin User',    email: 'admin@engimart.com',   password: 'admin123',  role: 'admin',  phone: '+20 100 000 0000', address: 'Cairo, Egypt' },
  { name: 'Ahmed Vendor',  email: 'vendor@engimart.com',  password: 'vendor123', role: 'vendor', phone: '+20 111 222 3333', address: 'Alexandria, Egypt' },
  { name: 'Sara Vendor',   email: 'vendor2@engimart.com', password: 'vendor123', role: 'vendor', phone: '+20 111 555 6666', address: 'Mansoura, Egypt' },
  { name: 'Mohamed Ali',   email: 'user@engimart.com',    password: 'user1234',  role: 'user',   phone: '+20 122 333 4444', address: 'Giza, Egypt' },
];

const buildProducts = (cats, vendorId, vendorId2) => {
  const id = (name) => cats.find((c) => c.name === name)._id;
  return [
    // ── Power Tools (8) ──
    { name: 'DeWalt 20V Cordless Drill',       description: 'Compact drill for fast drilling and driving. Brushless motor for maximum runtime.', price: 1850, stock: 25, brand: 'DeWalt',    image: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=400', category: id('Power Tools'), vendor: vendorId,  rating: 4.8, numReviews: 142 },
    { name: 'Bosch 18V Impact Driver',         description: '18V brushless impact driver with 4-speed settings and LED light.',                  price: 2200, stock: 18, brand: 'Bosch',     image: 'https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=400', category: id('Power Tools'), vendor: vendorId,  rating: 4.7, numReviews: 98  },
    { name: 'Makita Orbital Sander',           description: 'Variable speed random orbit sander with dust collection bag.',                      price: 950,  stock: 30, brand: 'Makita',    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400', category: id('Power Tools'), vendor: vendorId,  rating: 4.5, numReviews: 76  },
    { name: 'Bosch Angle Grinder 750W',        description: 'Professional 4-inch angle grinder for cutting and grinding metal.',                 price: 720,  stock: 40, brand: 'Bosch',     image: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=400', category: id('Power Tools'), vendor: vendorId,  rating: 4.6, numReviews: 210 },
    { name: 'Milwaukee M18 Hammer Drill',      description: 'Powerful 18V hammer drill for masonry and concrete applications.',                  price: 2800, stock: 12, brand: 'Milwaukee', image: 'https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=400', category: id('Power Tools'), vendor: vendorId2, rating: 4.9, numReviews: 65  },
    { name: 'Makita Reciprocating Saw',        description: 'Corded reciprocating saw with variable speed for demolition work.',                 price: 1350, stock: 20, brand: 'Makita',    image: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=400', category: id('Power Tools'), vendor: vendorId2, rating: 4.4, numReviews: 53  },
    { name: 'DeWalt Heat Gun 2000W',           description: 'Dual temperature heat gun for paint stripping and shrink wrapping.',                price: 480,  stock: 35, brand: 'DeWalt',    image: 'https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=400', category: id('Power Tools'), vendor: vendorId,  rating: 4.3, numReviews: 41  },
    { name: 'Bosch Jigsaw 700W',              description: 'Precision jigsaw with orbital action for curved and straight cuts.',                price: 890,  stock: 28, brand: 'Bosch',     image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400', category: id('Power Tools'), vendor: vendorId2, rating: 4.6, numReviews: 87  },

    // ── Hand Tools (7) ──
    { name: 'Stanley 23-Piece Tool Set',       description: 'Complete hand tool set with hammer, screwdrivers, pliers and more.',                price: 680,  stock: 50, brand: 'Stanley',   image: 'https://images.unsplash.com/photo-1581147036324-c17ac41c226e?w=400', category: id('Hand Tools'), vendor: vendorId,  rating: 4.6, numReviews: 185 },
    { name: 'Craftsman Wrench Set',            description: 'Heavy duty adjustable wrench set, 3 pieces for any job.',                           price: 220,  stock: 60, brand: 'Craftsman', image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400', category: id('Hand Tools'), vendor: vendorId,  rating: 4.4, numReviews: 67  },
    { name: 'Irwin Locking Pliers Set',        description: 'Original Vise-Grip curved jaw and long nose locking pliers.',                       price: 310,  stock: 45, brand: 'Irwin',     image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400', category: id('Hand Tools'), vendor: vendorId,  rating: 4.7, numReviews: 130 },
    { name: 'Wiha Precision Screwdriver Set',  description: '26-piece precision screwdriver set for electronics and fine work.',                  price: 450,  stock: 35, brand: 'Wiha',      image: 'https://images.unsplash.com/photo-1581147036324-c17ac41c226e?w=400', category: id('Hand Tools'), vendor: vendorId2, rating: 4.8, numReviews: 92  },
    { name: 'Knipex Cobra Pliers 250mm',       description: 'Self-gripping water pump pliers with push-button adjustment.',                      price: 380,  stock: 40, brand: 'Knipex',    image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400', category: id('Hand Tools'), vendor: vendorId2, rating: 4.9, numReviews: 156 },
    { name: 'Stanley FatMax Chisel Set',       description: '5-piece wood chisel set with bi-material handles for comfort.',                     price: 290,  stock: 55, brand: 'Stanley',   image: 'https://images.unsplash.com/photo-1581147036324-c17ac41c226e?w=400', category: id('Hand Tools'), vendor: vendorId,  rating: 4.5, numReviews: 78  },
    { name: 'Bahco Socket Set 94-Piece',       description: 'Professional socket set with ratchet, extensions, and adapters.',                   price: 850,  stock: 20, brand: 'Bahco',     image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400', category: id('Hand Tools'), vendor: vendorId2, rating: 4.7, numReviews: 110 },

    // ── Measuring Tools (6) ──
    { name: 'Stanley 5m Tape Measure',         description: 'Heavy-duty blade armor coating with true zero hook.',                                price: 185,  stock: 80,  brand: 'Stanley',  image: 'https://images.unsplash.com/photo-1558618047-f4f9c6c5a5a5?w=400', category: id('Measuring Tools'), vendor: vendorId,  rating: 4.9, numReviews: 320 },
    { name: 'Bosch Laser Distance Meter',      description: 'Measures up to 50m with ±1.5mm accuracy. Bluetooth enabled.',                       price: 1400, stock: 22,  brand: 'Bosch',    image: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=400', category: id('Measuring Tools'), vendor: vendorId,  rating: 4.8, numReviews: 95  },
    { name: 'Digital Vernier Caliper',         description: 'Stainless steel digital caliper 150mm with LCD display.',                            price: 95,   stock: 100, brand: 'Mitutoyo', image: 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=400', category: id('Measuring Tools'), vendor: vendorId,  rating: 4.5, numReviews: 78  },
    { name: 'Stabila Spirit Level 120cm',      description: 'Professional aluminum spirit level with 3 vials for accuracy.',                      price: 320,  stock: 30,  brand: 'Stabila',  image: 'https://images.unsplash.com/photo-1558618047-f4f9c6c5a5a5?w=400', category: id('Measuring Tools'), vendor: vendorId2, rating: 4.7, numReviews: 64  },
    { name: 'DeWalt Rotary Laser Level',       description: 'Self-leveling rotary laser with detector for outdoor use.',                          price: 3200, stock: 8,   brand: 'DeWalt',   image: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=400', category: id('Measuring Tools'), vendor: vendorId2, rating: 4.9, numReviews: 42  },
    { name: 'Digital Angle Finder',            description: 'Electronic angle gauge 0-360° with hold function.',                                  price: 145,  stock: 65,  brand: 'GemRed',   image: 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=400', category: id('Measuring Tools'), vendor: vendorId,  rating: 4.4, numReviews: 89  },

    // ── Cutting Tools (5) ──
    { name: 'DeWalt Circular Saw 7-1/4"',      description: '15-amp motor with 57 degree bevel capacity for precision cuts.',                     price: 1650, stock: 15, brand: 'DeWalt',  image: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=400', category: id('Cutting Tools'), vendor: vendorId,  rating: 4.7, numReviews: 112 },
    { name: 'Bahco Professional Hacksaw',      description: 'Heavy-duty adjustable frame hacksaw for metal cutting.',                              price: 145,  stock: 55, brand: 'Bahco',   image: 'https://images.unsplash.com/photo-1606206591513-adbf7c31a0de?w=400', category: id('Cutting Tools'), vendor: vendorId,  rating: 4.4, numReviews: 54  },
    { name: 'Milwaukee Hole Saw Kit',          description: '15-piece bi-metal hole saw kit for wood, metal and plastic.',                         price: 780,  stock: 25, brand: 'Milwaukee', image: 'https://images.unsplash.com/photo-1606206591513-adbf7c31a0de?w=400', category: id('Cutting Tools'), vendor: vendorId2, rating: 4.6, numReviews: 73  },
    { name: 'Irwin Utility Knife Pro',         description: 'Retractable utility knife with bi-metal blades and soft grip.',                      price: 65,   stock: 90, brand: 'Irwin',   image: 'https://images.unsplash.com/photo-1606206591513-adbf7c31a0de?w=400', category: id('Cutting Tools'), vendor: vendorId,  rating: 4.3, numReviews: 145 },
    { name: 'Makita Band Saw Portable',        description: 'Portable deep cut band saw for metal pipes and bars.',                                price: 2400, stock: 10, brand: 'Makita',  image: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=400', category: id('Cutting Tools'), vendor: vendorId2, rating: 4.8, numReviews: 38  },

    // ── Safety Equipment (6) ──
    { name: '3M Safety Glasses Anti-Fog',      description: 'Impact-resistant polycarbonate lens with anti-fog coating.',                           price: 75,   stock: 200, brand: '3M',        image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400', category: id('Safety Equipment'), vendor: vendorId,  rating: 4.6, numReviews: 430 },
    { name: 'MSA Safety Hard Hat',             description: 'Type I slotted cap with 4-point ratchet suspension.',                                 price: 180,  stock: 75,  brand: 'MSA',       image: 'https://images.unsplash.com/photo-1530521954074-e64f6810b32d?w=400', category: id('Safety Equipment'), vendor: vendorId,  rating: 4.7, numReviews: 162 },
    { name: 'Milwaukee Work Gloves',           description: 'Premium leather palm with reinforced stitching and padding.',                         price: 120,  stock: 150, brand: 'Milwaukee', image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400', category: id('Safety Equipment'), vendor: vendorId,  rating: 4.5, numReviews: 88  },
    { name: '3M Half-Face Respirator',         description: 'Reusable respirator with P100 filters for dust and fumes.',                           price: 250,  stock: 60,  brand: '3M',        image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400', category: id('Safety Equipment'), vendor: vendorId2, rating: 4.8, numReviews: 195 },
    { name: 'Uvex Safety Goggles',             description: 'Over-glasses design with anti-scratch and anti-fog lens.',                            price: 95,   stock: 120, brand: 'Uvex',      image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400', category: id('Safety Equipment'), vendor: vendorId2, rating: 4.4, numReviews: 67  },
    { name: 'Caterpillar Steel Toe Boots',     description: 'Waterproof leather work boots with steel toe cap and slip resistance.',               price: 950,  stock: 40,  brand: 'CAT',       image: 'https://images.unsplash.com/photo-1530521954074-e64f6810b32d?w=400', category: id('Safety Equipment'), vendor: vendorId,  rating: 4.7, numReviews: 234 },

    // ── Welding (5) ──
    { name: 'Lincoln Electric MIG Welder',     description: '120V 140-amp MIG welder for steel and stainless steel.',                               price: 8500, stock: 8,  brand: 'Lincoln Electric', image: 'https://images.unsplash.com/photo-1565060169194-19fabf63012c?w=400', category: id('Welding'), vendor: vendorId,  rating: 4.9, numReviews: 67  },
    { name: 'Auto-Darkening Welding Helmet',   description: 'Solar powered helmet with adjustable shade 9-13.',                                    price: 550,  stock: 30, brand: '3M Speedglas',     image: 'https://images.unsplash.com/photo-1565060169194-19fabf63012c?w=400', category: id('Welding'), vendor: vendorId,  rating: 4.6, numReviews: 145 },
    { name: 'ESAB Stick Welder 200A',          description: 'Inverter-based stick welder for heavy-duty fabrication.',                              price: 4200, stock: 10, brand: 'ESAB',             image: 'https://images.unsplash.com/photo-1565060169194-19fabf63012c?w=400', category: id('Welding'), vendor: vendorId2, rating: 4.7, numReviews: 52  },
    { name: 'Welding Electrode Kit 5kg',       description: 'Mixed electrode pack: E6013, E7018 for general and structural welding.',               price: 180,  stock: 80, brand: 'Lincoln Electric', image: 'https://images.unsplash.com/photo-1565060169194-19fabf63012c?w=400', category: id('Welding'), vendor: vendorId,  rating: 4.5, numReviews: 98  },
    { name: 'Leather Welding Jacket',          description: 'Full-grain cowhide jacket with Kevlar stitching for arc protection.',                  price: 420,  stock: 25, brand: 'Miller',           image: 'https://images.unsplash.com/photo-1565060169194-19fabf63012c?w=400', category: id('Welding'), vendor: vendorId2, rating: 4.6, numReviews: 74  },

    // ── Electrical (5) ──
    { name: 'Fluke 117 Digital Multimeter',    description: 'True-RMS voltage measurement with non-contact detection.',                             price: 2100, stock: 20, brand: 'Fluke',       image: 'https://images.unsplash.com/photo-1612831455740-4b0b5bb16b2c?w=400', category: id('Electrical'), vendor: vendorId,  rating: 4.9, numReviews: 208 },
    { name: 'Klein Tools Wire Stripper',       description: 'Strips solid and stranded wire 10-20 AWG with precision.',                             price: 95,   stock: 90, brand: 'Klein Tools', image: 'https://images.unsplash.com/photo-1558618047-f4f9c6c5a5a5?w=400', category: id('Electrical'), vendor: vendorId,  rating: 4.7, numReviews: 176 },
    { name: 'Fluke Clamp Meter 325',          description: '400A AC/DC true-RMS clamp meter for HVAC and electrical.',                              price: 1750, stock: 15, brand: 'Fluke',       image: 'https://images.unsplash.com/photo-1612831455740-4b0b5bb16b2c?w=400', category: id('Electrical'), vendor: vendorId2, rating: 4.8, numReviews: 134 },
    { name: 'Wago Connector Assortment',      description: '100-piece lever nut connector set for quick wiring.',                                   price: 120,  stock: 150, brand: 'Wago',       image: 'https://images.unsplash.com/photo-1558618047-f4f9c6c5a5a5?w=400', category: id('Electrical'), vendor: vendorId,  rating: 4.6, numReviews: 89  },
    { name: 'Cable Crimping Tool Kit',        description: 'Ratcheting crimper with 5 interchangeable dies for terminals.',                         price: 340,  stock: 45, brand: 'Knipex',     image: 'https://images.unsplash.com/photo-1612831455740-4b0b5bb16b2c?w=400', category: id('Electrical'), vendor: vendorId2, rating: 4.5, numReviews: 61  },

    // ── Plumbing (5) ──
    { name: 'Ridgid 10" Pipe Wrench',          description: 'Heat-treated cast iron body with I-beam handle design.',                               price: 280, stock: 35, brand: 'Ridgid',    image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400', category: id('Plumbing'), vendor: vendorId,  rating: 4.6, numReviews: 89  },
    { name: 'Ratchet Pipe Cutter',             description: 'Cuts copper and aluminum pipe with smooth ratchet action.',                             price: 165, stock: 40, brand: 'Reed',      image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400', category: id('Plumbing'), vendor: vendorId,  rating: 4.4, numReviews: 43  },
    { name: 'Rothenberger Pipe Bender',        description: 'Manual pipe bender for copper tubes 6-22mm.',                                          price: 520, stock: 18, brand: 'Rothenberger', image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400', category: id('Plumbing'), vendor: vendorId2, rating: 4.7, numReviews: 56  },
    { name: 'PTFE Thread Seal Tape 12-Pack',   description: 'High-density PTFE tape for leak-free pipe connections.',                                price: 35,  stock: 300, brand: 'Oatey',    image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400', category: id('Plumbing'), vendor: vendorId,  rating: 4.3, numReviews: 412 },
    { name: 'Drain Snake 25ft Power Auger',    description: 'Electric drain auger for clearing clogs in pipes up to 3 inches.',                     price: 890, stock: 14, brand: 'Ridgid',    image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400', category: id('Plumbing'), vendor: vendorId2, rating: 4.5, numReviews: 77  },

    // ── Premium Additions & Heavy Duty (6) ──
    { name: 'Makita Demolition Hammer Pro',    description: '1500W SDS-Max Demolition Hammer with adjustable chiseling angles.',                    price: 4900, stock: 10, brand: 'Makita',    image: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=400', category: id('Power Tools'), vendor: vendorId, rating: 4.9, numReviews: 82 },
    { name: 'Fluke Infrared Thermal Imager',   description: 'High-resolution thermal camera for detecting hot spots and energy waste.',             price: 12500, stock: 5, brand: 'Fluke',     image: 'https://images.unsplash.com/photo-1612831455740-4b0b5bb16b2c?w=400', category: id('Electrical'), vendor: vendorId2, rating: 5.0, numReviews: 29 },
    { name: 'Miller Digital Elite Helmet',     description: 'Professional auto-darkening welding mask with ClearLight 2.0 lens tech.',              price: 2400, stock: 12, brand: 'Miller',    image: 'https://images.unsplash.com/photo-1565060169194-19fabf63012c?w=400', category: id('Welding'), vendor: vendorId, rating: 4.8, numReviews: 105 },
    { name: 'Bosch Professional Wall Scanner', description: 'Detects magnetic and non-magnetic metals, live cables, and wooden substructures.',     price: 1850, stock: 15, brand: 'Bosch',     image: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=400', category: id('Measuring Tools'), vendor: vendorId2, rating: 4.7, numReviews: 63 },
    { name: 'Knipex MultiCrimp Pliers',        description: 'Crimping pliers with quick change magazine and 3 interchangeable dies.',               price: 920, stock: 22, brand: 'Knipex',     image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400', category: id('Hand Tools'), vendor: vendorId, rating: 4.9, numReviews: 140 },
    { name: 'DeWalt Portable Table Saw 10"',   description: '15 Amp corded compact jobsite table saw with Site-Pro Modular Guarding System.',       price: 6500, stock: 7, brand: 'DeWalt',     image: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=400', category: id('Cutting Tools'), vendor: vendorId2, rating: 4.9, numReviews: 118 },

    // ── Extra Bulk Expansion (15) ──
    { name: 'Milwaukee Cordless Router Pro',   description: 'M18 FUEL Compact Router delivers corded power and maximum productivity.',              price: 3100, stock: 14, brand: 'Milwaukee', image: 'https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=400', category: id('Power Tools'), vendor: vendorId, rating: 4.8, numReviews: 45 },
    { name: 'Wera Zyklop Speed Ratchet Set',   description: 'Incredibly fast 1/4" drive ratchet set with swiveling head and ultra-tough bits.',     price: 1350, stock: 25, brand: 'Wera',      image: 'https://images.unsplash.com/photo-1581147036324-c17ac41c226e?w=400', category: id('Hand Tools'), vendor: vendorId2, rating: 5.0, numReviews: 210 },
    { name: 'Leica Disto D2 Laser Measure',    description: '100m range laser distance meter with Bluetooth data transfer and flip-out endpiece.',  price: 2600, stock: 18, brand: 'Leica',     image: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=400', category: id('Measuring Tools'), vendor: vendorId, rating: 4.9, numReviews: 88 },
    { name: 'Lenox Tools Bi-Metal Recip Blades',description: 'Power Blast Technology increases blade life and minimizes breaking during cuts.',     price: 320, stock: 110, brand: 'Lenox',     image: 'https://images.unsplash.com/photo-1606206591513-adbf7c31a0de?w=400', category: id('Cutting Tools'), vendor: vendorId2, rating: 4.6, numReviews: 154 },
    { name: 'Honeywell Turboshield Face Shield',description: 'Provides superior comfort and easy visor exchange for intense debris grinding work.', price: 540, stock: 35, brand: 'Honeywell',  image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400', category: id('Safety Equipment'), vendor: vendorId, rating: 4.7, numReviews: 76 },
    { name: 'Hobart Handler 140 MIG Welder',   description: 'Extremely popular compact wire-feed welder operates off standard 115V household power.',price: 6800, stock: 6, brand: 'Hobart',    image: 'https://images.unsplash.com/photo-1565060169194-19fabf63012c?w=400', category: id('Welding'), vendor: vendorId2, rating: 4.8, numReviews: 92 },
    { name: 'Klein Tools Tradesman Pro Backpack',description: 'Tool bag backpack with 39 pockets for maximum tool organization and heavy laptop storage.',price: 1450, stock: 20, brand: 'Klein Tools',image: 'https://images.unsplash.com/photo-1558618047-f4f9c6c5a5a5?w=400', category: id('Electrical'), vendor: vendorId, rating: 4.9, numReviews: 312 },
    { name: 'Knipex Pliers Wrench 180mm',      description: 'Excellent gripping, holding, pressing and bending functionality with zero surface backlash.',price: 740, stock: 30, brand: 'Knipex',   image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400', category: id('Hand Tools'), vendor: vendorId2, rating: 5.0, numReviews: 405 },
    { name: 'Makita Cordless Planer 18V',      description: 'Engineered for fast, precise wood planing with 2-blade cutter head and depth scale.',  price: 2150, stock: 12, brand: 'Makita',    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400', category: id('Power Tools'), vendor: vendorId, rating: 4.7, numReviews: 67 },
    { name: 'Mitutoyo Coolant Proof Micrometer',description: 'IP65 protection level digital micrometer enables usage in environments with fluid exposure.',price: 1950, stock: 15, brand: 'Mitutoyo', image: 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=400', category: id('Measuring Tools'), vendor: vendorId2, rating: 4.9, numReviews: 83 },
    { name: 'Oerlikon Overcord Welding Sticks',description: 'Rutile medium coated electrode for standard steel building constructions and hobby trade.',price: 210, stock: 85, brand: 'Oerlikon', image: 'https://images.unsplash.com/photo-1565060169194-19fabf63012c?w=400', category: id('Welding'), vendor: vendorId, rating: 4.5, numReviews: 120 },
    { name: 'Flir ONE Pro iOS/Android Attachment',description: 'Transforms your smartphone into a professional-grade thermography auditing power station.',price: 4500, stock: 9, brand: 'FLIR',      image: 'https://images.unsplash.com/photo-1612831455740-4b0b5bb16b2c?w=400', category: id('Electrical'), vendor: vendorId2, rating: 4.6, numReviews: 142 },
    { name: 'Ridgid Micro Inspection Camera',  description: 'Handheld video endoscope records internal piping blockages via flexible micro waterproof wand.',price: 3800, stock: 8, brand: 'Ridgid',    image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400', category: id('Plumbing'), vendor: vendorId, rating: 4.8, numReviews: 54 },
    { name: 'Bahco Ergo Superior Handsaw',     description: 'Low-friction protective coating blade ensures fast push-pull cutting strokes through timber.',price: 240, stock: 45, brand: 'Bahco',     image: 'https://images.unsplash.com/photo-1606206591513-adbf7c31a0de?w=400', category: id('Cutting Tools'), vendor: vendorId2, rating: 4.7, numReviews: 190 },
    { name: 'Timberland Pro Steel Toe Boots',  description: 'Anti-fatigue footbed technology guarantees long hours of superior heavy industrial support.',price: 1400, stock: 22, brand: 'Timberland',image: 'https://images.unsplash.com/photo-1530521954074-e64f6810b32d?w=400', category: id('Safety Equipment'), vendor: vendorId, rating: 4.9, numReviews: 530 },
  ];
};

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    await Promise.all([User.deleteMany(), Category.deleteMany(), Product.deleteMany(), Order.deleteMany()]);
    console.log('Cleared old data');

    if (process.argv.includes('--clear')) { console.log('Database cleared'); process.exit(0); }

    const createdCats  = await Category.insertMany(categories);
    console.log(`Inserted ${createdCats.length} categories`);

    const createdUsers = [];
    for (const u of users) createdUsers.push(await User.create(u));
    console.log(`Inserted ${createdUsers.length} users`);

    const vendor  = createdUsers.find((u) => u.role === 'vendor');
    const vendor2 = createdUsers.filter((u) => u.role === 'vendor')[1] || vendor;
    const buyer   = createdUsers.find((u) => u.role === 'user');

    const rawProds = buildProducts(createdCats, vendor._id, vendor2._id);
    const prodsWithUniqueImages = rawProds.map((p, i) => ({
      ...p,
      image: `https://loremflickr.com/400/400/tool,equipment?lock=${i + 1}`
    }));
    const prods = await Product.insertMany(prodsWithUniqueImages);
    console.log(`Inserted ${prods.length} products`);

    const sampleItems = prods.slice(0, 3).map((p) => ({ product: p._id, name: p.name, price: p.price, quantity: 1, image: p.image }));
    await Order.create({ user: buyer._id, items: sampleItems, totalPrice: sampleItems.reduce((s, i) => s + i.price, 0), status: 'delivered', shippingAddress: '123 Engineer St, Giza', paymentMethod: 'cash', deliveredAt: new Date() });

    console.log('\n===================================');
    console.log('Database seeded successfully!');
    console.log(`  ${createdCats.length} categories`);
    console.log(`  ${prods.length} products`);
    console.log(`  ${createdUsers.length} users`);
    console.log(`  1 sample order`);
    console.log('===================================');
    console.log('Admin   -> admin@engimart.com   / admin123');
    console.log('Vendor  -> vendor@engimart.com  / vendor123');
    console.log('Vendor2 -> vendor2@engimart.com / vendor123');
    console.log('User    -> user@engimart.com    / user1234');
    console.log('===================================\n');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err.message);
    console.error(err.stack);
    process.exit(1);
  }
};

seed();
