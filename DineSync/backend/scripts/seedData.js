require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../src/models/User');
const Restaurant = require('../src/models/Restaurant');
const RestaurantTable = require('../src/models/RestaurantTable');
const MenuItem = require('../src/models/MenuItem');
const Reservation = require('../src/models/Reservation');
const Review = require('../src/models/Review');
const { ROLES, APPROVAL_STATUS, RESERVATION_STATUS } = require('../src/config/constants');
const { indianRestaurants } = require('./indianRestaurants');

const seedDemoData = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/dinesync';
    await mongoose.connect(mongoUri);
    console.log('[Seed] Connected to MongoDB');

    // Clean existing records
    console.log('[Seed] Cleaning existing data...');
    await Reservation.deleteMany({});
    await Review.deleteMany({});
    await MenuItem.deleteMany({});
    await RestaurantTable.deleteMany({});
    await Restaurant.deleteMany({});
    await User.deleteMany({});

    console.log('[Seed] Creating demo users...');
    // 0. Platform Administrator
    const admin = await User.create({
      name: process.env.ADMIN_NAME || 'Platform Administrator',
      email: (process.env.ADMIN_EMAIL || 'admin@dinesync.com').toLowerCase(),
      password: process.env.ADMIN_PASSWORD || 'admin123',
      role: ROLES.ADMIN,
      phone: '+1 (555) 010-0001',
      isActive: true
    });

    // 1. Owner 1: American / US BBQ Grill
    const ownerUS = await User.create({
      name: 'Chef Jackson Hayes',
      email: 'jackson@texassmokehouse.com',
      password: 'owner123',
      role: ROLES.OWNER,
      phone: '+1 (555) 432-8901',
      isActive: true
    });

    // 2. Owner 2: Authentic Dhaba
    const ownerDhaba = await User.create({
      name: 'Sardar Gurpreet Singh',
      email: 'gurpreet@sherepunjab.com',
      password: 'owner123',
      role: ROLES.OWNER,
      phone: '+91 98765 43210',
      isActive: true
    });

    // 3. Owner 3: Royal Indian
    const ownerIndian = await User.create({
      name: 'Priya Sharma',
      email: 'priya@spicesymphony.com',
      password: 'owner123',
      role: ROLES.OWNER,
      phone: '+1 (555) 345-6789',
      isActive: true
    });

    // 4. Owner 4: Italian Trattoria
    const ownerItalian = await User.create({
      name: 'Chef Marco Rossi',
      email: 'marco@latrattoria.com',
      password: 'owner123',
      role: ROLES.OWNER,
      phone: '+1 (555) 234-5678',
      isActive: true
    });

    // 5. Owner 5: Japanese Sushi & Ramen
    const ownerJapanese = await User.create({
      name: 'Chef Kenji Sato',
      email: 'kenji@sakurabistro.com',
      password: 'owner123',
      role: ROLES.OWNER,
      phone: '+1 (555) 456-7890',
      isActive: true
    });

    // 6. Owner 6: French Bistro (Pending Review for Admin Queue Demo)
    const ownerFrench = await User.create({
      name: 'Chef Antoine Dubois',
      email: 'antoine@frenchbistro.com',
      password: 'owner123',
      role: ROLES.OWNER,
      phone: '+1 (555) 678-9012',
      isActive: true
    });

    // 7. Customers
    const customer1 = await User.create({
      name: 'Emily Watson',
      email: 'customer@dinesync.com',
      password: 'customer123',
      role: ROLES.CUSTOMER,
      phone: '+1 (555) 987-6543',
      isActive: true
    });

    const customer2 = await User.create({
      name: 'David Miller',
      email: 'david@example.com',
      password: 'customer123',
      role: ROLES.CUSTOMER,
      phone: '+1 (555) 876-5432',
      isActive: true
    });

    console.log('[Seed] Creating 5 Distinct Restaurants + 1 Pending Queue Item...');

    // RESTAURANT 1: US Style Smokehouse & Grill (Approved)
    const restUS = await Restaurant.create({
      owner: ownerUS._id,
      name: 'Texas Smokehouse & BBQ Grill',
      description: 'Authentic Lone Star State dining featuring 16-hour hickory wood-smoked prime briskets, glazed pork ribs, gourmet smash burgers, and Texas craft drafts.',
      cuisine: ['American', 'BBQ', 'Steakhouse', 'Burgers'],
      address: {
        street: '742 Longhorn Boulevard',
        city: 'Austin',
        state: 'TX',
        zipCode: '78701'
      },
      contact: {
        phone: '+1 (555) 432-8901',
        email: 'info@texassmokehouse.com'
      },
      operatingHours: {
        open: '11:30',
        close: '23:30',
        daysOpen: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
      },
      logoUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=400&q=80',
      images: [
        'https://images.unsplash.com/photo-1546642232-29c87497b459?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80'
      ],
      priceRange: '$$$',
      currency: 'USD',
      seatingCapacity: 28,
      totalTables: 5,
      approvalStatus: APPROVAL_STATUS.APPROVED,
      isActive: true
    });

    // RESTAURANT 2: Authentic Dhaba (Approved)
    const restDhaba = await Restaurant.create({
      owner: ownerDhaba._id,
      name: 'Sher-e-Punjab Highway Dhaba',
      description: 'Traditional Punjabi highway dhaba experience with live open-flame clay tandoors, pure desi ghee preparations, brass thalis, and rustic charpai outdoor seating.',
      cuisine: ['Dhaba', 'Punjabi', 'North Indian', 'Tandoori'],
      address: {
        street: 'GT Road, Milestone 42',
        city: 'Delhi NCR',
        state: 'Haryana',
        zipCode: '131001'
      },
      contact: {
        phone: '+91 98765 43210',
        email: 'contact@sherepunjab.com'
      },
      operatingHours: {
        open: '10:00',
        close: '23:59',
        daysOpen: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
      },
      logoUrl: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=400&q=80',
      images: [
        'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80'
      ],
      priceRange: '$$',
      currency: 'INR',
      seatingCapacity: 34,
      totalTables: 5,
      approvalStatus: APPROVAL_STATUS.APPROVED,
      isActive: true
    });

    // RESTAURANT 3: Royal Indian Fine Dining (Approved)
    const restIndian = await Restaurant.create({
      owner: ownerIndian._id,
      name: 'Spice Symphony — Royal Indian Dining',
      description: 'An opulent palace-inspired culinary sanctuary presenting slow-simmered Awadhi dum pukht biryanis, royal Mughlai delicacies, and coastal seafood curries.',
      cuisine: ['Indian', 'Mughlai', 'Biryani', 'Fine Dining'],
      address: {
        street: '78 Lotus Boulevard',
        city: 'San Francisco',
        state: 'CA',
        zipCode: '94103'
      },
      contact: {
        phone: '+1 (555) 345-6789',
        email: 'reservations@spicesymphony.com'
      },
      operatingHours: {
        open: '12:00',
        close: '22:30',
        daysOpen: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
      },
      logoUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=400&q=80',
      images: [
        'https://images.unsplash.com/photo-1606471191009-63994c53433b?auto=format&fit=crop&w=800&q=80'
      ],
      priceRange: '$$$',
      currency: 'USD',
      seatingCapacity: 26,
      totalTables: 5,
      approvalStatus: APPROVAL_STATUS.APPROVED,
      isActive: true
    });

    // RESTAURANT 4: Italian Trattoria & Pizzeria (Approved)
    const restItalian = await Restaurant.create({
      owner: ownerItalian._id,
      name: 'La Trattoria Bella',
      description: 'Authentic handmade Tuscan pasta made fresh daily, 90-second wood-fired sourdough pizzas, and an extensive selection of classic Italian wines.',
      cuisine: ['Italian', 'Continental', 'Pizza', 'Pasta'],
      address: {
        street: '142 Olive Garden Way',
        city: 'New York',
        state: 'NY',
        zipCode: '10012'
      },
      contact: {
        phone: '+1 (555) 234-5678',
        email: 'info@latrattoria.com'
      },
      operatingHours: {
        open: '11:00',
        close: '23:00',
        daysOpen: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
      },
      logoUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=400&q=80',
      images: [
        'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80'
      ],
      priceRange: '$$$',
      currency: 'USD',
      seatingCapacity: 26,
      totalTables: 5,
      approvalStatus: APPROVAL_STATUS.APPROVED,
      isActive: true
    });

    // RESTAURANT 5: Japanese Sushi & Ramen (Approved)
    const restJapanese = await Restaurant.create({
      owner: ownerJapanese._id,
      name: 'Sakura Japanese Bistro & Sushi Bar',
      description: 'Masterfully prepared omakase nigiri, 24-hour slow-boiled Tonkotsu ramen, robata skewers, and sashimi sourced directly from prime seafood markets.',
      cuisine: ['Japanese', 'Sushi', 'Ramen', 'Asian'],
      address: {
        street: '210 Blossom Court',
        city: 'Seattle',
        state: 'WA',
        zipCode: '98101'
      },
      contact: {
        phone: '+1 (555) 456-7890',
        email: 'contact@sakurabistro.com'
      },
      operatingHours: {
        open: '12:00',
        close: '22:30',
        daysOpen: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
      },
      logoUrl: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=400&q=80',
      images: [
        'https://images.unsplash.com/photo-1502364271109-0a9a75a2a9df?auto=format&fit=crop&w=800&q=80'
      ],
      priceRange: '$$$$',
      currency: 'USD',
      seatingCapacity: 24,
      totalTables: 5,
      approvalStatus: APPROVAL_STATUS.APPROVED,
      isActive: true
    });

    // RESTAURANT 6: French Bistro (Pending Review for Admin Queue Demo)
    const restFrench = await Restaurant.create({
      owner: ownerFrench._id,
      name: 'Le Petit Bistro Français',
      description: 'Charming Parisian-style bistro featuring duck confit, beef bourguignon, fresh escargot, and artisanal crêpes in a romantic candlelit setting.',
      cuisine: ['French', 'Bistro', 'Continental'],
      address: {
        street: '88 Montmartre Avenue',
        city: 'Boston',
        state: 'MA',
        zipCode: '02116'
      },
      contact: {
        phone: '+1 (555) 678-9012',
        email: 'bonjour@frenchbistro.com'
      },
      operatingHours: {
        open: '12:00',
        close: '22:00',
        daysOpen: ['Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
      },
      priceRange: '$$$',
      currency: 'USD',
      seatingCapacity: 20,
      totalTables: 3,
      approvalStatus: APPROVAL_STATUS.PENDING,
      isActive: true
    });

    console.log('[Seed] Configuring Seating Tables for all restaurants...');
    // Tables for US Restaurant
    await RestaurantTable.create([
      { restaurant: restUS._id, tableNumber: 'B1', capacity: 2, location: 'Indoor', description: 'Cozy two-top booth' },
      { restaurant: restUS._id, tableNumber: 'B2', capacity: 4, location: 'Booth', description: 'Deep leather booth' },
      { restaurant: restUS._id, tableNumber: 'P1', capacity: 4, location: 'Outdoor', description: 'Heated BBQ patio table' },
      { restaurant: restUS._id, tableNumber: 'P2', capacity: 8, location: 'Outdoor', description: 'Picnic style wooden long table' },
      { restaurant: restUS._id, tableNumber: 'VIP-1', capacity: 10, location: 'Private Dining', description: 'Saloon private party room' }
    ]);

    // Tables for Dhaba
    await RestaurantTable.create([
      { restaurant: restDhaba._id, tableNumber: 'Charpai-1', capacity: 4, location: 'Outdoor', description: 'Traditional Punjabi woven charpai under the stars' },
      { restaurant: restDhaba._id, tableNumber: 'Charpai-2', capacity: 6, location: 'Outdoor', description: 'Large roadside cot with wooden takht' },
      { restaurant: restDhaba._id, tableNumber: 'Dhaba-1', capacity: 4, location: 'Indoor', description: 'Central dhaba family table' },
      { restaurant: restDhaba._id, tableNumber: 'Dhaba-2', capacity: 8, location: 'Indoor', description: 'Group truck-stop banquet table' },
      { restaurant: restDhaba._id, tableNumber: 'Banqueting', capacity: 12, location: 'Private Dining', description: 'Kisan AC Family Hall' }
    ]);

    // Tables for Indian
    await RestaurantTable.create([
      { restaurant: restIndian._id, tableNumber: 'Royal-1', capacity: 2, location: 'Indoor', description: 'Intimate table by royal water fountain' },
      { restaurant: restIndian._id, tableNumber: 'Royal-2', capacity: 4, location: 'Booth', description: 'Silk curtained private booth' },
      { restaurant: restIndian._id, tableNumber: 'Diwan-1', capacity: 6, location: 'Indoor', description: 'Carved rosewood dining set' },
      { restaurant: restIndian._id, tableNumber: 'Rooftop-1', capacity: 4, location: 'Rooftop', description: 'Bay view candlelit terrace' },
      { restaurant: restIndian._id, tableNumber: 'Durbar-VIP', capacity: 10, location: 'Private Dining', description: 'Maharaja Private Dining Room' }
    ]);

    // Tables for Italian
    await RestaurantTable.create([
      { restaurant: restItalian._id, tableNumber: 'T1', capacity: 2, location: 'Indoor', description: 'Cozy table for couples by window' },
      { restaurant: restItalian._id, tableNumber: 'T2', capacity: 4, location: 'Indoor', description: 'Central dining table' },
      { restaurant: restItalian._id, tableNumber: 'T3', capacity: 4, location: 'Booth', description: 'Plush velvet booth seating' },
      { restaurant: restItalian._id, tableNumber: 'T4', capacity: 6, location: 'Outdoor', description: 'Heated patio table with garden view' },
      { restaurant: restItalian._id, tableNumber: 'T5', capacity: 10, location: 'Private Dining', description: 'Wine cellar private table' }
    ]);

    // Tables for Japanese
    await RestaurantTable.create([
      { restaurant: restJapanese._id, tableNumber: 'Sushi-Bar-1', capacity: 2, location: 'Bar', description: 'Chef counter omakase view' },
      { restaurant: restJapanese._id, tableNumber: 'Tatami-1', capacity: 4, location: 'Booth', description: 'Sunken floor traditional tatami room' },
      { restaurant: restJapanese._id, tableNumber: 'Tatami-2', capacity: 4, location: 'Booth', description: 'Bamboo partition tatami' },
      { restaurant: restJapanese._id, tableNumber: 'Garden-1', capacity: 6, location: 'Outdoor', description: 'Zen rock garden patio' },
      { restaurant: restJapanese._id, tableNumber: 'Tokyo-VIP', capacity: 8, location: 'Private Dining', description: 'Paper shoji private chamber' }
    ]);

    console.log('[Seed] Populating Chef Menus with Food Images...');

    // 1. MENU: US SMOKEHOUSE
    await MenuItem.create([
      {
        restaurant: restUS._id,
        name: 'Texas Pit-Smoked Beef Brisket',
        description: '16-hour hickory wood slow-smoked prime black angus brisket, sliced thick with house Texas BBQ sauce, pickles, and buttered Texas toast.',
        category: 'Main Course',
        price: 32.0,
        imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Non-Veg',
        isChefSpecial: true,
        isAvailable: true
      },
      {
        restaurant: restUS._id,
        name: 'The Ultimate Double Bacon Smash Burger',
        description: 'Two smashed angus beef patties, melted sharp cheddar, crispy smoked bacon, caramelized onions, and garlic aioli on a toasted brioche bun.',
        category: 'Main Course',
        price: 18.5,
        imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Non-Veg',
        isChefSpecial: true,
        isAvailable: true
      },
      {
        restaurant: restUS._id,
        name: 'St. Louis Style Glazed Pork Ribs',
        description: 'Dry rubbed and tender smoked baby back ribs glazed with brown sugar bourbon BBQ sauce, served with creamy coleslaw.',
        category: 'Main Course',
        price: 28.5,
        imageUrl: 'https://images.unsplash.com/photo-1679711246825-1f2bd51b16d0?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Non-Veg',
        isChefSpecial: false,
        isAvailable: true
      },
      {
        restaurant: restUS._id,
        name: 'Crispy Truffle Buffalo Wings',
        description: 'Jumbo chicken wings double-fried extra crispy and tossed in spicy truffle cayenne glaze with blue cheese dipping sauce.',
        category: 'Appetizer',
        price: 15.0,
        imageUrl: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Non-Veg',
        isChefSpecial: false,
        isAvailable: true
      },
      {
        restaurant: restUS._id,
        name: 'Cast Iron Four-Cheese Mac & Cheese',
        description: 'Cavatappi pasta baked in sharp cheddar, gruyère, and smoked gouda cheese sauce with herb panko crumb crust.',
        category: 'Side Dish',
        price: 12.0,
        imageUrl: 'https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Veg',
        isChefSpecial: false,
        isAvailable: true
      },
      {
        restaurant: restUS._id,
        name: 'Southern Bourbon Pecan Pie',
        description: 'Flaky handmade butter pastry shell filled with toasted pecans and brown sugar bourbon custard, served with vanilla bean ice cream.',
        category: 'Dessert',
        price: 10.5,
        imageUrl: 'https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Veg',
        isChefSpecial: true,
        isAvailable: true
      }
    ]);

    // 2. MENU: DHABA
    await MenuItem.create([
      {
        restaurant: restDhaba._id,
        name: 'Highway Style Butter Chicken',
        description: 'Boneless chicken chunks roasted in tandoor and simmered in a rich tomato, butter, and cashew gravy infused with kasoori methi.',
        category: 'Main Course',
        price: 450,
        imageUrl: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Non-Veg',
        isChefSpecial: true,
        isAvailable: true
      },
      {
        restaurant: restDhaba._id,
        name: 'Dal Makhani Langar Wali',
        description: 'Whole black urad lentils and red kidney beans slow-cooked overnight on charcoal embers with fresh desi churned butter.',
        category: 'Main Course',
        price: 320,
        imageUrl: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Veg',
        isChefSpecial: true,
        isAvailable: true
      },
      {
        restaurant: restDhaba._id,
        name: 'Amritsari Aloo Pyaaz Kulcha with Chole',
        description: 'Layered crisp tandoori bread stuffed with spiced potatoes and onions, served with tangy pindi chana, butter, and pickles.',
        category: 'Main Course',
        price: 180,
        imageUrl: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Veg',
        isChefSpecial: false,
        isAvailable: true
      },
      {
        restaurant: restDhaba._id,
        name: 'Sarson Ka Saag with Makki Di Roti',
        description: 'Fresh winter mustard and spinach greens churned with ginger and green chillies, served with two corn flatbreads and white butter.',
        category: 'Main Course',
        price: 280,
        imageUrl: 'https://images.unsplash.com/photo-1662314689481-e108cdc6f2c0?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Veg',
        isChefSpecial: true,
        isAvailable: true
      },
      {
        restaurant: restDhaba._id,
        name: 'Tandoori Murgh (Full Bird)',
        description: 'Whole chicken marinated in Punjabi mustard oil, deghi mirch, and hand-ground garam masala, char-grilled in hot clay oven.',
        category: 'Appetizer',
        price: 550,
        imageUrl: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Non-Veg',
        isChefSpecial: false,
        isAvailable: true
      },
      {
        restaurant: restDhaba._id,
        name: 'Patiala Shahi Malai Lassi',
        description: 'Thick sweet churned yogurt drink served in a tall brass tumbler, crowned with a thick layer of malai and slivered pistachios.',
        category: 'Beverage',
        price: 120,
        imageUrl: 'https://images.unsplash.com/photo-1675064982913-067b64880f5f?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Veg',
        isChefSpecial: true,
        isAvailable: true
      }
    ]);

    // 3. MENU: ROYAL INDIAN
    await MenuItem.create([
      {
        restaurant: restIndian._id,
        name: 'Dum Pukht Lucknowi Lamb Biryani',
        description: 'Royal aromatic aged basmati rice cooked with tender lamb shanks, saffron milk, green cardamom, and caramelized onions in a sealed handi.',
        category: 'Main Course',
        price: 26.5,
        imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Non-Veg',
        isChefSpecial: true,
        isAvailable: true
      },
      {
        restaurant: restIndian._id,
        name: 'Paneer Lababdar Makhani',
        description: 'Charred cubes of fresh cottage cheese simmered in a velvety sauce of vine-ripened tomatoes, cashews, and aromatic dry fenugreek.',
        category: 'Main Course',
        price: 20.0,
        imageUrl: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Veg',
        isChefSpecial: false,
        isAvailable: true
      },
      {
        restaurant: restIndian._id,
        name: 'Dahi Ke Kebab',
        description: 'Delicate melt-in-the-mouth golden croquettes of spiced hung curd and fresh mint, served with tangy pomegranate mint chutney.',
        category: 'Appetizer',
        price: 14.5,
        imageUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Veg',
        isChefSpecial: true,
        isAvailable: true
      },
      {
        restaurant: restIndian._id,
        name: 'Coastal Malabar Prawn Curry',
        description: 'Jumbo tiger prawns gently simmered in fresh coconut milk, kokum, curry leaves, and toasted whole mustard seeds.',
        category: 'Main Course',
        price: 25.0,
        imageUrl: 'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Non-Veg',
        isChefSpecial: false,
        isAvailable: true
      },
      {
        restaurant: restIndian._id,
        name: 'Truffle & Garlic Butter Naan',
        description: 'Artisanal clay oven flatbread brushed with melted cultured butter, minced roasted garlic, and white truffle essence.',
        category: 'Side Dish',
        price: 7.5,
        imageUrl: 'https://images.unsplash.com/photo-1697155406014-04dc649b0953?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Veg',
        isChefSpecial: false,
        isAvailable: true
      },
      {
        restaurant: restIndian._id,
        name: 'Kashmiri Saffron Kulfi Falooda',
        description: 'Slow-reduced rich condensed milk frozen kulfi perfumed with Kashmiri saffron, topped with rose syrup, falooda noodles, and pistachios.',
        category: 'Dessert',
        price: 11.5,
        imageUrl: 'https://images.unsplash.com/photo-1579954115545-a95591f28bfc?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Veg',
        isChefSpecial: true,
        isAvailable: true
      }
    ]);

    // 4. MENU: ITALIAN
    await MenuItem.create([
      {
        restaurant: restItalian._id,
        name: 'Handmade Tagliatelle al Tartufo',
        description: 'Fresh artisanal egg ribbon pasta tossed in 24-month Parmigiano Reggiano butter emulsion with freshly shaved Norcia black winter truffles.',
        category: 'Main Course',
        price: 28.5,
        imageUrl: 'https://images.unsplash.com/photo-1621996346565-e3d5d6281781?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Veg',
        isChefSpecial: true,
        isAvailable: true
      },
      {
        restaurant: restItalian._id,
        name: 'Wood-Fired Margherita di Bufala',
        description: 'Authentic 90-second Neapolitan sourdough pizza with San Marzano D.O.P. tomatoes, fresh Campania buffalo mozzarella, and fragrant Genovese basil.',
        category: 'Main Course',
        price: 21.0,
        imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Veg',
        isChefSpecial: false,
        isAvailable: true
      },
      {
        restaurant: restItalian._id,
        name: 'Truffle Burrata Pugliese',
        description: 'Whole creamy pugliese burrata on warm grilled sourdough with black truffle slices, heirloom baby tomatoes, and aged Modena balsamic.',
        category: 'Appetizer',
        price: 16.5,
        imageUrl: 'https://images.unsplash.com/photo-1592417817098-8f3d6ef23a23?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Veg',
        isChefSpecial: false,
        isAvailable: true
      },
      {
        restaurant: restItalian._id,
        name: 'Slow-Braised Osso Buco alla Milanese',
        description: 'Fork-tender veal shank slow-braised with white wine, carrots, and celery, served alongside creamy saffron carnaroli risotto.',
        category: 'Main Course',
        price: 36.0,
        imageUrl: 'https://images.unsplash.com/photo-1678933388145-b2f39ca96705?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Non-Veg',
        isChefSpecial: true,
        isAvailable: true
      },
      {
        restaurant: restItalian._id,
        name: 'Crispy Calamari Fritti',
        description: 'Lightly seasoned crispy tender squid rings served with house spicy marinara and lemon-garlic aioli.',
        category: 'Appetizer',
        price: 17.5,
        imageUrl: 'https://images.unsplash.com/photo-1682264895449-f75b342cbab6?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Non-Veg',
        isChefSpecial: false,
        isAvailable: true
      },
      {
        restaurant: restItalian._id,
        name: 'Classic Espresso Tiramisu',
        description: 'Savoiardi ladyfingers soaked in dark Lavazza espresso and coffee liqueur, layered with whipped mascarpone cream and Valrhona cocoa.',
        category: 'Dessert',
        price: 12.0,
        imageUrl: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Veg',
        isChefSpecial: true,
        isAvailable: true
      }
    ]);

    // 5. MENU: JAPANESE
    await MenuItem.create([
      {
        restaurant: restJapanese._id,
        name: "Chef's Omakase Nigiri Set (9 Pcs)",
        description: 'Seasonal selection of bluefin otoro, king salmon, hokkaido sea scallop, hamachi yellowtail, and sea urchin brushed with nikiri shoyu.',
        category: 'Main Course',
        price: 48.0,
        imageUrl: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Non-Veg',
        isChefSpecial: true,
        isAvailable: true
      },
      {
        restaurant: restJapanese._id,
        name: '24-Hour Rich Tonkotsu Ramen',
        description: 'Silky pork bone collagen broth, springy ramen noodles, melt-in-the-mouth braised chashu pork belly, marinated soft-boiled egg, and nori.',
        category: 'Main Course',
        price: 22.5,
        imageUrl: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Non-Veg',
        isChefSpecial: true,
        isAvailable: true
      },
      {
        restaurant: restJapanese._id,
        name: 'Truffle Salmon Carpaccio',
        description: 'Thinly sliced Scottish salmon drizzled with yuzu soy dressing, white truffle oil, roasted sesame seeds, and fresh micro herbs.',
        category: 'Appetizer',
        price: 19.0,
        imageUrl: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Non-Veg',
        isChefSpecial: false,
        isAvailable: true
      },
      {
        restaurant: restJapanese._id,
        name: 'Crispy Vegetable & Ebi Tempura',
        description: 'Black tiger prawns and seasonal Japanese vegetables fried in lacy tempura batter with ginger tentsuyu dipping broth.',
        category: 'Appetizer',
        price: 16.5,
        imageUrl: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Non-Veg',
        isChefSpecial: false,
        isAvailable: true
      },
      {
        restaurant: restJapanese._id,
        name: 'A5 Miyazaki Wagyu Beef Skewers',
        description: 'Tender cubes of certified Japanese A5 Wagyu beef grilled over binchotan charcoal with sweet soy glaze and wasabi sea salt.',
        category: 'Chef Special',
        price: 29.0,
        imageUrl: 'https://images.unsplash.com/photo-1727281970324-4bda7bab3073?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Non-Veg',
        isChefSpecial: true,
        isAvailable: true
      },
      {
        restaurant: restJapanese._id,
        name: 'Matcha Green Tea Mille Crêpe',
        description: 'Twenty paper-thin handmade green tea crêpes layered with light Uji matcha pastry cream and served with sweet azuki beans.',
        category: 'Dessert',
        price: 13.0,
        imageUrl: 'https://images.unsplash.com/photo-1759324351433-c5a1063f8ac6?auto=format&fit=crop&w=600&q=80',
        dietaryType: 'Veg',
        isChefSpecial: false,
        isAvailable: true
      }
    ]);

    // EXTRA: Indian restaurants across Punjab and other Indian cities (data in indianRestaurants.js)
    console.log(`[Seed] Creating ${indianRestaurants.length} Indian restaurants across Punjab & India...`);
    // Menu prices in indianRestaurants.js are small numbers; convert them to realistic rupee prices
    const toRupees = (price) => Math.max(20, Math.round((price * 40) / 10) * 10);
    const reviewTargets = [restUS, restDhaba, restIndian, restItalian, restJapanese];
    let index = 0;
    for (const data of indianRestaurants) {
      // "Golden City Dhaba" -> "golden-city-dhaba" (used for a unique owner email)
      const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const phone = `+91 98${String(10000000 + index * 7919).slice(0, 8)}`;

      const owner = await User.create({
        name: data.owner,
        email: `${slug}@dinesync.com`,
        password: 'owner123',
        role: ROLES.OWNER,
        phone,
        isActive: true
      });

      const restaurant = await Restaurant.create({
        owner: owner._id,
        name: data.name,
        description: data.description,
        cuisine: data.cuisine,
        address: { street: data.street, city: data.city, state: data.state, zipCode: '' },
        contact: { phone, email: `${slug}@dinesync.com` },
        operatingHours: {
          open: '11:00',
          close: '23:00',
          daysOpen: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
        },
        logoUrl: data.cover,
        images: [data.cover],
        priceRange: data.priceRange,
        currency: 'INR',
        seatingCapacity: 18,
        totalTables: 4,
        approvalStatus: APPROVAL_STATUS.APPROVED,
        isActive: true
      });

      await RestaurantTable.create([
        { restaurant: restaurant._id, tableNumber: 'T1', capacity: 2, location: 'Indoor', description: 'Table for two' },
        { restaurant: restaurant._id, tableNumber: 'T2', capacity: 4, location: 'Indoor', description: 'Family table' },
        { restaurant: restaurant._id, tableNumber: 'T3', capacity: 4, location: 'Outdoor', description: 'Open-air seating' },
        { restaurant: restaurant._id, tableNumber: 'T4', capacity: 8, location: 'Private Dining', description: 'Group / party table' }
      ]);

      // Menu items: each entry is [name, category, price, dietaryType, photo]
      await MenuItem.create(
        data.menu.map(([name, category, price, dietaryType, imageUrl], i) => ({
          restaurant: restaurant._id,
          name,
          description: `${name}, a house favourite at ${data.name}.`,
          category,
          price: toRupees(price),
          imageUrl,
          dietaryType,
          isChefSpecial: i === 0,
          isAvailable: true
        }))
      );

      reviewTargets.push(restaurant);
      index++;
    }

    // REVIEWS: a few demo reviewers leave 3-5 reviews on every approved restaurant
    console.log('[Seed] Adding demo reviews and ratings...');
    const reviewerNames = ['Aarav Mehta', 'Simran Kaur', 'Rohan Verma', 'Ananya Iyer', 'Kabir Malhotra', 'Neha Joshi'];
    const reviewers = [];
    for (const name of reviewerNames) {
      reviewers.push(
        await User.create({
          name,
          email: `${name.split(' ')[0].toLowerCase()}@dinesync.com`,
          password: 'customer123',
          role: ROLES.CUSTOMER,
          isActive: true
        })
      );
    }
    const reviewComments = {
      5: ['Absolutely loved it! Will come back again.', 'Best meal I have had in months.', 'Amazing food and super friendly staff.'],
      4: ['Really good food, slightly slow service.', 'Great taste and generous portions.', 'Lovely ambience, would recommend.'],
      3: ['Decent food, but a bit overpriced.', 'Good, not great. The wait was long.']
    };
    for (let r = 0; r < reviewTargets.length; r++) {
      const restaurant = reviewTargets[r];
      const howMany = 3 + (r % 3); // 3, 4 or 5 reviews
      const ratings = [];
      for (let i = 0; i < howMany; i++) {
        const rating = [5, 4, 5, 3, 4, 5, 4][(r + i * 2) % 7];
        const comments = reviewComments[rating];
        await Review.create({
          restaurant: restaurant._id,
          customer: reviewers[(r + i) % reviewers.length]._id,
          rating,
          comment: comments[(r + i) % comments.length]
        });
        ratings.push(rating);
      }
      const average = ratings.reduce((sum, x) => sum + x, 0) / ratings.length;
      await Restaurant.updateOne(
        { _id: restaurant._id },
        { averageRating: Math.round(average * 10) / 10, reviewCount: ratings.length }
      );
    }

    console.log('[Seed] Generating initial demo reservations...');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    const dayAfter = new Date();
    dayAfter.setDate(dayAfter.getDate() + 2);
    const dayAfterStr = dayAfter.toISOString().split('T')[0];

    // Reservation 1: Texas Smokehouse
    const usTable = await RestaurantTable.findOne({ restaurant: restUS._id, tableNumber: 'B1' });
    await Reservation.create({
      customer: customer1._id,
      restaurant: restUS._id,
      table: usTable?._id,
      reservationDate: tomorrowStr,
      reservationTime: '19:30',
      durationMinutes: 90,
      guestCount: 2,
      status: RESERVATION_STATUS.CONFIRMED,
      specialRequests: 'Celebrating birthday. Prefer corner booth.'
    });

    // Reservation 2: Dhaba
    const dhabaTable = await RestaurantTable.findOne({ restaurant: restDhaba._id, tableNumber: 'Charpai-1' });
    await Reservation.create({
      customer: customer1._id,
      restaurant: restDhaba._id,
      table: dhabaTable?._id,
      reservationDate: dayAfterStr,
      reservationTime: '20:00',
      durationMinutes: 90,
      guestCount: 4,
      status: RESERVATION_STATUS.PENDING,
      specialRequests: 'Would love the outdoor charpai seating with extra white butter.'
    });

    // Reservation 3: Italian
    const italianTable = await RestaurantTable.findOne({ restaurant: restItalian._id, tableNumber: 'T1' });
    await Reservation.create({
      customer: customer2._id,
      restaurant: restItalian._id,
      table: italianTable?._id,
      reservationDate: tomorrowStr,
      reservationTime: '20:00',
      durationMinutes: 90,
      guestCount: 2,
      status: RESERVATION_STATUS.CONFIRMED,
      specialRequests: 'Anniversary celebration dinner'
    });

    console.log('===============================================================');
    console.log(' DineSync Multi-Restaurant Platform Seeded Successfully!');
    console.log('===============================================================');
    console.log('  1. US-Style Smokehouse:');
    console.log(`     Restaurant: ${restUS.name} (Approved)`);
    console.log(`     Owner:      ${ownerUS.email} / owner123`);
    console.log('  2. Highway Dhaba:');
    console.log(`     Restaurant: ${restDhaba.name} (Approved)`);
    console.log(`     Owner:      ${ownerDhaba.email} / owner123`);
    console.log('  3. Royal Indian:');
    console.log(`     Restaurant: ${restIndian.name} (Approved)`);
    console.log(`     Owner:      ${ownerIndian.email} / owner123`);
    console.log('  4. Italian Trattoria:');
    console.log(`     Restaurant: ${restItalian.name} (Approved)`);
    console.log(`     Owner:      ${ownerItalian.email} / owner123`);
    console.log('  5. Japanese Sushi & Ramen:');
    console.log(`     Restaurant: ${restJapanese.name} (Approved)`);
    console.log(`     Owner:      ${ownerJapanese.email} / owner123`);
    console.log('  6. French Bistro (Pending Admin Queue Demo):');
    console.log(`     Restaurant: ${restFrench.name} (Pending Review)`);
    console.log(`     Owner:      ${ownerFrench.email} / owner123`);
    console.log('  7. Customer:');
    console.log(`     User:       ${customer1.email} / customer123`);
    console.log(`  + ${indianRestaurants.length} Indian restaurants (Punjab & other cities), owners use <name-slug>@dinesync.com / owner123`);
    console.log('  8. Platform Admin:');
    console.log(`     User:       ${admin.email} / ${process.env.ADMIN_PASSWORD || 'admin123'}`);
    console.log('===============================================================');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Failed to seed demo data:', error);
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    process.exit(1);
  }
};

seedDemoData();
