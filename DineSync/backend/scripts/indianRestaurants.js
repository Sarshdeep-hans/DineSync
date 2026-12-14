/**
 * Extra demo data: Indian restaurants across Punjab and other Indian cities.
 * Used by seedData.js. Every restaurant gets its own owner account
 * (password: owner123), 4 tables and a small menu.
 */

// Every restaurant and every dish has its own photo (Unsplash).
// Each menu item: [name, category, price, dietaryType, photo]
const indianRestaurants = [
  // ---------------- Punjab ----------------
  {
    name: 'Golden City Dhaba', cover: 'https://images.unsplash.com/photo-1756821753226-c0fc88056cf7?auto=format&fit=crop&w=800&q=80', city: 'Amritsar', state: 'Punjab', street: 'Chowk Passian, near Golden Temple',
    cuisine: ['Punjabi', 'North Indian', 'Dhaba'], priceRange: '$', owner: 'Harjeet Singh',
    description: 'Century-old Amritsari dhaba famous for slow-cooked dal, ghee-laden parathas and phirni served in clay bowls.',
    menu: [
      ['Amritsari Kulcha with Chole', 'Main Course', 4.5, 'Veg', 'https://images.unsplash.com/photo-1580689376629-2c4ef0920e79?auto=format&fit=crop&w=600&q=80'],
      ['Maa Ki Dal', 'Main Course', 5.0, 'Veg', 'https://images.unsplash.com/photo-1708782340380-536df8cf6784?auto=format&fit=crop&w=600&q=80'],
      ['Lachha Paratha', 'Side Dish', 1.5, 'Veg', 'https://images.unsplash.com/photo-1668357530437-72a12c660f94?auto=format&fit=crop&w=600&q=80'],
      ['Phirni in Matka', 'Dessert', 2.0, 'Veg', 'https://images.unsplash.com/photo-1574097596053-4cfe574d3a36?auto=format&fit=crop&w=600&q=80']
    ]
  },
  {
    name: 'Amritsari Rasoi', cover: 'https://images.unsplash.com/photo-1680993032090-1ef7ea9b51e5?auto=format&fit=crop&w=800&q=80', city: 'Amritsar', state: 'Punjab', street: 'Town Hall Road',
    cuisine: ['Punjabi', 'Vegetarian'], priceRange: '$', owner: 'Manpreet Kaur',
    description: 'Pure vegetarian Punjabi thalis, stuffed kulchas and sweet lassi near the old city.',
    menu: [
      ['Punjabi Veg Thali', 'Main Course', 6.0, 'Veg', 'https://images.unsplash.com/photo-1559561724-732dbca7be1e?auto=format&fit=crop&w=600&q=80'],
      ['Paneer Butter Masala', 'Main Course', 5.5, 'Veg', 'https://images.unsplash.com/photo-1631452180539-96aca7d48617?auto=format&fit=crop&w=600&q=80'],
      ['Sweet Lassi', 'Beverage', 1.5, 'Veg', 'https://images.unsplash.com/photo-1695568180070-8b5acead5cf4?auto=format&fit=crop&w=600&q=80'],
      ['Gulab Jamun', 'Dessert', 1.5, 'Veg', 'https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=600&q=80']
    ]
  },
  {
    name: 'Ludhiana Tikka House', cover: 'https://images.unsplash.com/photo-1763951718950-c536b1295213?auto=format&fit=crop&w=800&q=80', city: 'Ludhiana', state: 'Punjab', street: 'Ferozepur Road, Sarabha Nagar',
    cuisine: ['Mughlai', 'Tandoori', 'North Indian'], priceRange: '$$', owner: 'Gurdeep Sandhu',
    description: 'Charcoal tandoor grill known for chicken tikka, malai chaap and buttery naans.',
    menu: [
      ['Chicken Tikka', 'Appetizer', 7.0, 'Non-Veg', 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=600&q=80'],
      ['Malai Soya Chaap', 'Appetizer', 5.5, 'Veg', 'https://images.unsplash.com/photo-1698497190257-21548740eb49?auto=format&fit=crop&w=600&q=80'],
      ['Butter Chicken', 'Main Course', 9.0, 'Non-Veg', 'https://images.unsplash.com/photo-1772730064970-a7b2735c93b9?auto=format&fit=crop&w=600&q=80'],
      ['Butter Naan', 'Side Dish', 1.0, 'Veg', 'https://images.unsplash.com/photo-1559561724-4ea348cd867f?auto=format&fit=crop&w=600&q=80']
    ]
  },
  {
    name: 'Sarabha Chicken Corner', cover: 'https://images.unsplash.com/photo-1727280376746-b89107a5b0df?auto=format&fit=crop&w=800&q=80', city: 'Ludhiana', state: 'Punjab', street: 'Model Town Extension',
    cuisine: ['Punjabi', 'Non-Veg', 'Street Food'], priceRange: '$', owner: 'Balwinder Grewal',
    description: 'Late-night favourite for Ludhiana-style butter chicken and fish tikka.',
    menu: [
      ['Ludhianvi Butter Chicken', 'Main Course', 8.5, 'Non-Veg', 'https://images.unsplash.com/photo-1728910107534-e04e261768ae?auto=format&fit=crop&w=600&q=80'],
      ['Amritsari Fish Tikka', 'Appetizer', 7.5, 'Non-Veg', 'https://images.unsplash.com/photo-1765265432611-17d3f2da2d5d?auto=format&fit=crop&w=600&q=80'],
      ['Rumali Roti', 'Side Dish', 0.8, 'Veg', 'https://images.unsplash.com/photo-1600935926387-12d9b03066f0?auto=format&fit=crop&w=600&q=80']
    ]
  },
  {
    name: 'Jalandhar Junction', cover: 'https://images.unsplash.com/photo-1689079564957-83e3641c7fd8?auto=format&fit=crop&w=800&q=80', city: 'Jalandhar', state: 'Punjab', street: 'Model Town Market',
    cuisine: ['North Indian', 'Chinese', 'Fast Food'], priceRange: '$$', owner: 'Rajinder Bhatia',
    description: 'Family restaurant serving North Indian curries, Indo-Chinese and chaats.',
    menu: [
      ['Kadhai Paneer', 'Main Course', 6.0, 'Veg', 'https://images.unsplash.com/photo-1708782341807-ed35fc16b4ea?auto=format&fit=crop&w=600&q=80'],
      ['Veg Hakka Noodles', 'Main Course', 4.5, 'Veg', 'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=600&q=80'],
      ['Aloo Tikki Chaat', 'Appetizer', 2.5, 'Veg', 'https://images.unsplash.com/photo-1788620473431-df599434a3d3?auto=format&fit=crop&w=600&q=80'],
      ['Masala Chai', 'Beverage', 1.0, 'Veg', 'https://images.unsplash.com/photo-1683533698664-12ee473e8c9d?auto=format&fit=crop&w=600&q=80']
    ]
  },
  {
    name: 'Patiala Shahi Rasoi', cover: 'https://images.unsplash.com/photo-1728910156510-77488f19b152?auto=format&fit=crop&w=800&q=80', city: 'Patiala', state: 'Punjab', street: 'Leela Bhawan Market',
    cuisine: ['Punjabi', 'Royal Indian', 'Mughlai'], priceRange: '$$$', owner: 'Simran Ahluwalia',
    description: 'Royal Patiala recipes in a heritage haveli, famous for the Patiala peg-sized lassi and shahi mutton.',
    menu: [
      ['Patiala Shahi Mutton', 'Main Course', 12.0, 'Non-Veg', 'https://images.unsplash.com/photo-1717980651515-7796a793002f?auto=format&fit=crop&w=600&q=80'],
      ['Shahi Paneer', 'Main Course', 7.0, 'Veg', 'https://images.unsplash.com/photo-1767114915989-c6ab3c8fc42e?auto=format&fit=crop&w=600&q=80'],
      ['Patiala Lassi', 'Beverage', 2.0, 'Veg', 'https://images.unsplash.com/photo-1692620609860-be6717812f71?auto=format&fit=crop&w=600&q=80'],
      ['Kesar Kheer', 'Dessert', 2.5, 'Veg', 'https://images.unsplash.com/photo-1708782343229-b58f8e0b7020?auto=format&fit=crop&w=600&q=80']
    ]
  },
  {
    name: 'Mohali Grill Lounge', cover: 'https://images.unsplash.com/photo-1621275471769-e6aa344546d5?auto=format&fit=crop&w=800&q=80', city: 'Mohali', state: 'Punjab', street: 'Phase 7, Sector 61',
    cuisine: ['North Indian', 'Continental', 'Tandoori'], priceRange: '$$$', owner: 'Karan Dhillon',
    description: 'Modern rooftop grill with live music, kebab platters and craft mocktails.',
    menu: [
      ['Tandoori Platter', 'Appetizer', 11.0, 'Non-Veg', 'https://images.unsplash.com/photo-1687020835890-b0b8c6a04613?auto=format&fit=crop&w=600&q=80'],
      ['Paneer Tikka', 'Appetizer', 6.5, 'Veg', 'https://images.unsplash.com/photo-1666001120694-3ebe8fd207be?auto=format&fit=crop&w=600&q=80'],
      ['Dal Makhani', 'Main Course', 5.5, 'Veg', 'https://images.unsplash.com/photo-1697155406121-85aac6236000?auto=format&fit=crop&w=600&q=80'],
      ['Virgin Mojito', 'Beverage', 3.0, 'Vegan', 'https://images.unsplash.com/photo-1634496064950-02f043806b09?auto=format&fit=crop&w=600&q=80']
    ]
  },
  {
    name: 'Bathinda Desi Tadka', cover: 'https://images.unsplash.com/photo-1642140076952-f373dacf76c3?auto=format&fit=crop&w=800&q=80', city: 'Bathinda', state: 'Punjab', street: 'Mall Road',
    cuisine: ['Punjabi', 'Dhaba'], priceRange: '$', owner: 'Jaswinder Brar',
    description: 'Village-style Punjabi food: sarson da saag, makki di roti and white butter.',
    menu: [
      ['Sarson Da Saag & Makki Di Roti', 'Main Course', 5.0, 'Veg', 'https://images.unsplash.com/photo-1576528352255-4cedbc4273d3?auto=format&fit=crop&w=600&q=80'],
      ['Kadhi Pakora', 'Main Course', 4.0, 'Veg', 'https://images.unsplash.com/photo-1765360024331-25b63e85272e?auto=format&fit=crop&w=600&q=80'],
      ['Chaas', 'Beverage', 1.0, 'Veg', 'https://images.unsplash.com/photo-1683533699004-7f6b9e5a073f?auto=format&fit=crop&w=600&q=80']
    ]
  },
  {
    name: 'Rajpura Highway Dhaba', cover: 'https://images.unsplash.com/photo-1749219463939-9dc94ab821c4?auto=format&fit=crop&w=800&q=80', city: 'Rajpura', state: 'Punjab', street: 'NH-44, near Rajpura Bypass',
    cuisine: ['Dhaba', 'Punjabi', 'North Indian'], priceRange: '$', owner: 'Sukhwinder Singh',
    description: 'Open 24 hours on the Delhi-Amritsar highway, with charpai seating and fresh tandoori rotis.',
    menu: [
      ['Dhaba Dal Tadka', 'Main Course', 3.5, 'Veg', 'https://images.unsplash.com/photo-1755090154817-58d9d36ec988?auto=format&fit=crop&w=600&q=80'],
      ['Aloo Paratha with Makhan', 'Main Course', 2.5, 'Veg', 'https://images.unsplash.com/photo-1683533761804-5fc12be0f684?auto=format&fit=crop&w=600&q=80'],
      ['Dhaba Chicken Curry', 'Main Course', 7.0, 'Non-Veg', 'https://images.unsplash.com/photo-1708782344490-9026aaa5eec7?auto=format&fit=crop&w=600&q=80'],
      ['Kulhad Chai', 'Beverage', 0.8, 'Veg', 'https://images.unsplash.com/photo-1630748662359-40a2105640c7?auto=format&fit=crop&w=600&q=80']
    ]
  },
  {
    name: 'Pathankot Pahadi Kitchen', cover: 'https://images.unsplash.com/photo-1782022536364-ec1490c6cd7a?auto=format&fit=crop&w=800&q=80', city: 'Pathankot', state: 'Punjab', street: 'Dalhousie Road',
    cuisine: ['Himachali', 'North Indian'], priceRange: '$$', owner: 'Anil Thakur',
    description: 'Gateway to the hills, serving Himachali dham, siddu and rajma chawal.',
    menu: [
      ['Himachali Dham Thali', 'Main Course', 6.0, 'Veg', 'https://images.unsplash.com/photo-1576846806147-8065a16f89b0?auto=format&fit=crop&w=600&q=80'],
      ['Rajma Chawal', 'Main Course', 4.0, 'Veg', 'https://images.unsplash.com/photo-1668236534990-73c4ed23043c?auto=format&fit=crop&w=600&q=80'],
      ['Siddu with Ghee', 'Appetizer', 3.0, 'Veg', 'https://images.unsplash.com/photo-1655614743100-f3853a7edbd7?auto=format&fit=crop&w=600&q=80']
    ]
  },
  {
    name: 'Hoshiarpur Haveli', cover: 'https://images.unsplash.com/photo-1629725053305-9bb7886f9545?auto=format&fit=crop&w=800&q=80', city: 'Hoshiarpur', state: 'Punjab', street: 'Jalandhar Road',
    cuisine: ['Punjabi', 'Mughlai'], priceRange: '$$', owner: 'Navneet Kaur',
    description: 'Heritage-themed haveli with folk dance evenings and a big Punjabi buffet.',
    menu: [
      ['Haveli Special Thali', 'Main Course', 8.0, 'Veg', 'https://images.unsplash.com/photo-1742281257687-092746ad6021?auto=format&fit=crop&w=600&q=80'],
      ['Mutton Rogan Josh', 'Main Course', 10.0, 'Non-Veg', 'https://images.unsplash.com/photo-1606843046080-45bf7a23c39f?auto=format&fit=crop&w=600&q=80'],
      ['Jalebi with Rabri', 'Dessert', 2.5, 'Veg', 'https://images.unsplash.com/photo-1622715395476-3dbcd161df05?auto=format&fit=crop&w=600&q=80']
    ]
  },
  {
    name: 'Phagwara Food Street', cover: 'https://images.unsplash.com/photo-1760263051323-fcd7da7040b0?auto=format&fit=crop&w=800&q=80', city: 'Phagwara', state: 'Punjab', street: 'GT Road, near LPU',
    cuisine: ['Street Food', 'Fast Food', 'North Indian'], priceRange: '$', owner: 'Rohit Arora',
    description: 'Student favourite for chole bhature, momos and shakes.',
    menu: [
      ['Chole Bhature', 'Main Course', 3.0, 'Veg', 'https://images.unsplash.com/photo-1780504863220-514ba37dcba0?auto=format&fit=crop&w=600&q=80'],
      ['Veg Momos', 'Appetizer', 2.0, 'Veg', 'https://images.unsplash.com/photo-1738608084602-f9543952188e?auto=format&fit=crop&w=600&q=80'],
      ['Cold Coffee', 'Beverage', 2.0, 'Veg', 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80']
    ]
  },
  {
    name: 'Sector 17 Spice Route', cover: 'https://images.unsplash.com/photo-1786119890561-8b8d2c89d8af?auto=format&fit=crop&w=800&q=80', city: 'Chandigarh', state: 'Chandigarh', street: 'Sector 17 Plaza',
    cuisine: ['North Indian', 'South Indian', 'Chinese'], priceRange: '$$', owner: 'Aman Gill',
    description: 'Busy multi-cuisine restaurant in the heart of Sector 17.',
    menu: [
      ['Masala Dosa', 'Main Course', 3.5, 'Veg', 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80'],
      ['Paneer Lababdar', 'Main Course', 6.5, 'Veg', 'https://images.unsplash.com/photo-1678969406353-ead12b1f258a?auto=format&fit=crop&w=600&q=80'],
      ['Chicken Biryani', 'Main Course', 8.0, 'Non-Veg', 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=600&q=80'],
      ['Brownie with Ice Cream', 'Dessert', 3.0, 'Veg', 'https://images.unsplash.com/photo-1636743715220-d8f8dd900b87?auto=format&fit=crop&w=600&q=80']
    ]
  },
  {
    name: 'Sector 28 Night Dhaba', cover: 'https://images.unsplash.com/photo-1682862279256-b2a9e4f3d22c?auto=format&fit=crop&w=800&q=80', city: 'Chandigarh', state: 'Chandigarh', street: 'Sector 28-D',
    cuisine: ['Punjabi', 'Dhaba', 'Non-Veg'], priceRange: '$$', owner: 'Inderpal Singh',
    description: 'Legendary late-night dhaba known for butter chicken and kadhai mutton.',
    menu: [
      ['Night Dhaba Butter Chicken', 'Main Course', 9.0, 'Non-Veg', 'https://images.unsplash.com/photo-1603496987351-f84a3ba5ec85?auto=format&fit=crop&w=600&q=80'],
      ['Kadhai Mutton', 'Main Course', 11.0, 'Non-Veg', 'https://images.unsplash.com/photo-1545247181-516773cae754?auto=format&fit=crop&w=600&q=80'],
      ['Tandoori Roti', 'Side Dish', 0.5, 'Veg', 'https://images.unsplash.com/photo-1775211578178-61f06027adf3?auto=format&fit=crop&w=600&q=80']
    ]
  },

  // ---------------- Other Indian cities ----------------
  {
    name: 'Chandni Chowk Paranthe Wala', cover: 'https://images.unsplash.com/photo-1638415270042-aefde8ea6856?auto=format&fit=crop&w=800&q=80', city: 'Delhi', state: 'Delhi', street: 'Paranthe Wali Gali, Chandni Chowk',
    cuisine: ['Street Food', 'North Indian'], priceRange: '$', owner: 'Vikas Gupta',
    description: 'Deep-fried stuffed parathas served with aloo sabzi and tangy chutneys since 1875.',
    menu: [
      ['Rabri Paratha', 'Main Course', 2.5, 'Veg', 'https://images.unsplash.com/photo-1683533743190-89c9b19f9ea6?auto=format&fit=crop&w=600&q=80'],
      ['Aloo Gobhi Paratha', 'Main Course', 2.0, 'Veg', 'https://images.unsplash.com/photo-1750190624221-fdbd17f40eda?auto=format&fit=crop&w=600&q=80'],
      ['Kesar Lassi', 'Beverage', 1.5, 'Veg', 'https://images.unsplash.com/photo-1527406619566-0159590b8540?auto=format&fit=crop&w=600&q=80']
    ]
  },
  {
    name: 'Old Delhi Kebab Corner', cover: 'https://images.unsplash.com/photo-1771285119318-b342c3ecc51c?auto=format&fit=crop&w=800&q=80', city: 'Delhi', state: 'Delhi', street: 'Matia Mahal, Jama Masjid',
    cuisine: ['Mughlai', 'Non-Veg'], priceRange: '$$', owner: 'Imran Qureshi',
    description: 'Smoky seekh kebabs, nihari and Mughlai biryani in the lanes of Old Delhi.',
    menu: [
      ['Mutton Seekh Kebab', 'Appetizer', 6.0, 'Non-Veg', 'https://images.unsplash.com/photo-1532636875304-0c89119d9b4d?auto=format&fit=crop&w=600&q=80'],
      ['Nalli Nihari', 'Main Course', 9.0, 'Non-Veg', 'https://images.unsplash.com/photo-1770621623457-091b5b3bcc0c?auto=format&fit=crop&w=600&q=80'],
      ['Mughlai Chicken Biryani', 'Main Course', 7.5, 'Non-Veg', 'https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?auto=format&fit=crop&w=600&q=80'],
      ['Shahi Tukda', 'Dessert', 2.5, 'Veg', 'https://images.unsplash.com/photo-1695568181044-afbbeaf4298d?auto=format&fit=crop&w=600&q=80']
    ]
  },
  {
    name: 'Connaught Place Chaat Co.', cover: 'https://images.unsplash.com/photo-1653850280260-aa3b9e00b230?auto=format&fit=crop&w=800&q=80', city: 'New Delhi', state: 'Delhi', street: 'Inner Circle, Connaught Place',
    cuisine: ['Street Food', 'Chaat'], priceRange: '$', owner: 'Neha Malhotra',
    description: 'Clean, modern take on Delhi chaat: golgappe, dahi bhalla and raj kachori.',
    menu: [
      ['Golgappe (6 pcs)', 'Appetizer', 1.5, 'Vegan', 'https://images.unsplash.com/photo-1760263051313-eb80f321e310?auto=format&fit=crop&w=600&q=80'],
      ['Dahi Bhalla', 'Appetizer', 2.0, 'Veg', 'https://images.unsplash.com/photo-1736680056463-8b5e0fd9357e?auto=format&fit=crop&w=600&q=80'],
      ['Raj Kachori', 'Appetizer', 2.5, 'Veg', 'https://images.unsplash.com/photo-1591465619339-60fce055bc82?auto=format&fit=crop&w=600&q=80']
    ]
  },
  {
    name: 'Mumbai Masala Darbar', cover: 'https://images.unsplash.com/photo-1665206221363-568ea2f7b195?auto=format&fit=crop&w=800&q=80', city: 'Mumbai', state: 'Maharashtra', street: 'Linking Road, Bandra West',
    cuisine: ['Maharashtrian', 'Street Food', 'Seafood'], priceRange: '$$', owner: 'Sanjay Patil',
    description: 'Vada pav, pav bhaji and Malvani seafood curries by the sea.',
    menu: [
      ['Pav Bhaji', 'Main Course', 3.0, 'Veg', 'https://images.unsplash.com/photo-1753357303396-704b5abe8945?auto=format&fit=crop&w=600&q=80'],
      ['Vada Pav', 'Appetizer', 1.0, 'Veg', 'https://images.unsplash.com/photo-1769030905851-c0e0a4fe5c51?auto=format&fit=crop&w=600&q=80'],
      ['Malvani Fish Curry', 'Main Course', 9.0, 'Non-Veg', 'https://images.unsplash.com/photo-1654863404432-cac67587e25d?auto=format&fit=crop&w=600&q=80'],
      ['Cutting Chai', 'Beverage', 0.5, 'Veg', 'https://images.unsplash.com/photo-1619581073186-5b4ae1b0caad?auto=format&fit=crop&w=600&q=80']
    ]
  },
  {
    name: 'Bengaluru Dosa Mane', cover: 'https://images.unsplash.com/photo-1625398407796-82650a8c135f?auto=format&fit=crop&w=800&q=80', city: 'Bengaluru', state: 'Karnataka', street: '100 Feet Road, Indiranagar',
    cuisine: ['South Indian', 'Vegetarian'], priceRange: '$', owner: 'Ramesh Gowda',
    description: 'Crispy benne dosas, idli vada and filter coffee, served the Bengaluru way.',
    menu: [
      ['Benne Masala Dosa', 'Main Course', 2.5, 'Veg', 'https://images.unsplash.com/photo-1694849789325-914b71ab4075?auto=format&fit=crop&w=600&q=80'],
      ['Idli Vada Combo', 'Main Course', 2.0, 'Veg', 'https://images.unsplash.com/photo-1680359871322-aabe6b33eff5?auto=format&fit=crop&w=600&q=80'],
      ['Filter Coffee', 'Beverage', 1.0, 'Veg', 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=600&q=80']
    ]
  },
  {
    name: 'Hyderabad Biryani House', cover: 'https://images.unsplash.com/photo-1691171047462-66025ecd5efc?auto=format&fit=crop&w=800&q=80', city: 'Hyderabad', state: 'Telangana', street: 'Road No. 1, Banjara Hills',
    cuisine: ['Hyderabadi', 'Biryani', 'Mughlai'], priceRange: '$$', owner: 'Syed Farhan',
    description: 'Dum-cooked Hyderabadi biryani, haleem and double ka meetha.',
    menu: [
      ['Hyderabadi Chicken Dum Biryani', 'Main Course', 8.0, 'Non-Veg', 'https://images.unsplash.com/photo-1691171047312-d809eccef46d?auto=format&fit=crop&w=600&q=80'],
      ['Veg Dum Biryani', 'Main Course', 6.0, 'Veg', 'https://images.unsplash.com/photo-1697155406055-2db32d47ca07?auto=format&fit=crop&w=600&q=80'],
      ['Mutton Haleem', 'Main Course', 7.5, 'Non-Veg', 'https://images.unsplash.com/photo-1651151891252-e5c1e1701718?auto=format&fit=crop&w=600&q=80'],
      ['Double Ka Meetha', 'Dessert', 2.5, 'Veg', 'https://images.unsplash.com/photo-1659356871290-5cf82ada5d94?auto=format&fit=crop&w=600&q=80']
    ]
  },
  {
    name: 'Jaipur Rajwada Bhojan', cover: 'https://images.unsplash.com/photo-1672477179695-7276b0602fa9?auto=format&fit=crop&w=800&q=80', city: 'Jaipur', state: 'Rajasthan', street: 'MI Road',
    cuisine: ['Rajasthani', 'Vegetarian', 'Royal Indian'], priceRange: '$$', owner: 'Mahendra Rathore',
    description: 'Royal Rajasthani thali with dal baati churma and ker sangri.',
    menu: [
      ['Dal Baati Churma', 'Main Course', 5.5, 'Veg', 'https://images.unsplash.com/photo-1786227905994-235e1799292e?auto=format&fit=crop&w=600&q=80'],
      ['Rajasthani Thali', 'Main Course', 8.0, 'Veg', 'https://images.unsplash.com/photo-1659907521212-8bbdfa688aa6?auto=format&fit=crop&w=600&q=80'],
      ['Laal Maas', 'Main Course', 10.0, 'Non-Veg', 'https://images.unsplash.com/photo-1731136508590-8726d260c3dd?auto=format&fit=crop&w=600&q=80'],
      ['Ghevar', 'Dessert', 2.5, 'Veg', 'https://images.unsplash.com/photo-1688896258951-7dfd2b3d041b?auto=format&fit=crop&w=600&q=80']
    ]
  },
  {
    name: 'Kolkata Kathi Roll Co.', cover: 'https://images.unsplash.com/photo-1646483303353-d36732f903cf?auto=format&fit=crop&w=800&q=80', city: 'Kolkata', state: 'West Bengal', street: 'Park Street',
    cuisine: ['Bengali', 'Street Food'], priceRange: '$', owner: 'Arijit Banerjee',
    description: 'Flaky kathi rolls, Kolkata biryani with potato and mishti doi.',
    menu: [
      ['Egg Chicken Kathi Roll', 'Main Course', 3.0, 'Non-Veg', 'https://images.unsplash.com/photo-1719282431565-3b30bb7d2658?auto=format&fit=crop&w=600&q=80'],
      ['Kolkata Mutton Biryani', 'Main Course', 8.0, 'Non-Veg', 'https://images.unsplash.com/photo-1705174299330-939dd03cc864?auto=format&fit=crop&w=600&q=80'],
      ['Mishti Doi', 'Dessert', 1.5, 'Veg', 'https://images.unsplash.com/photo-1725107179577-27983a9de258?auto=format&fit=crop&w=600&q=80']
    ]
  },
  {
    name: 'Chennai Vazhai Ilai Bhojanam', cover: 'https://images.unsplash.com/photo-1608573989115-0718cab1d759?auto=format&fit=crop&w=800&q=80', city: 'Chennai', state: 'Tamil Nadu', street: 'T. Nagar',
    cuisine: ['South Indian', 'Tamil', 'Vegetarian'], priceRange: '$', owner: 'Karthik Subramanian',
    description: 'Banana-leaf meals, ghee pongal and crispy rava dosa.',
    menu: [
      ['South Indian Meals (Banana Leaf)', 'Main Course', 4.0, 'Veg', 'https://images.unsplash.com/photo-1666181100635-b3cd74596d65?auto=format&fit=crop&w=600&q=80'],
      ['Ghee Pongal', 'Main Course', 2.5, 'Veg', 'https://images.unsplash.com/photo-1583911288204-278762197eca?auto=format&fit=crop&w=600&q=80'],
      ['Rava Dosa', 'Main Course', 2.5, 'Veg', 'https://images.unsplash.com/photo-1751560455942-f859f1215826?auto=format&fit=crop&w=600&q=80']
    ]
  },
  {
    name: 'Lucknowi Nawabi Dastarkhwan', cover: 'https://images.unsplash.com/photo-1589778655375-3e622a9fc91c?auto=format&fit=crop&w=800&q=80', city: 'Lucknow', state: 'Uttar Pradesh', street: 'Aminabad',
    cuisine: ['Awadhi', 'Mughlai', 'Non-Veg'], priceRange: '$$', owner: 'Faizan Ali',
    description: 'Melt-in-the-mouth galouti kebabs and Awadhi dum biryani.',
    menu: [
      ['Galouti Kebab with Ulte Tawe Ka Paratha', 'Appetizer', 7.0, 'Non-Veg', 'https://images.unsplash.com/photo-1644364935906-792b2245a2c0?auto=format&fit=crop&w=600&q=80'],
      ['Awadhi Mutton Biryani', 'Main Course', 9.0, 'Non-Veg', 'https://images.unsplash.com/photo-1716550781939-beb7d7247aae?auto=format&fit=crop&w=600&q=80'],
      ['Kulfi', 'Dessert', 1.5, 'Veg', 'https://images.unsplash.com/photo-1762999001316-27e31c06d3cf?auto=format&fit=crop&w=600&q=80']
    ]
  },
  {
    name: 'Pune Misal Point', cover: 'https://images.unsplash.com/photo-1665156958464-90a8b463e1e6?auto=format&fit=crop&w=800&q=80', city: 'Pune', state: 'Maharashtra', street: 'FC Road, Shivajinagar',
    cuisine: ['Maharashtrian', 'Street Food'], priceRange: '$', owner: 'Aditya Kulkarni',
    description: 'Fiery Kolhapuri misal pav and sabudana vada.',
    menu: [
      ['Kolhapuri Misal Pav', 'Main Course', 2.0, 'Veg', 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?auto=format&fit=crop&w=600&q=80'],
      ['Sabudana Vada', 'Appetizer', 1.5, 'Veg', 'https://images.unsplash.com/photo-1603554593710-89285666b691?auto=format&fit=crop&w=600&q=80'],
      ['Solkadhi', 'Beverage', 1.0, 'Vegan', 'https://images.unsplash.com/photo-1592858321831-dabeabc2dd65?auto=format&fit=crop&w=600&q=80']
    ]
  },
  {
    name: 'Ahmedabad Gujarati Thali', cover: 'https://images.unsplash.com/photo-1742281258189-3b933879867a?auto=format&fit=crop&w=800&q=80', city: 'Ahmedabad', state: 'Gujarat', street: 'CG Road, Navrangpura',
    cuisine: ['Gujarati', 'Vegetarian'], priceRange: '$$', owner: 'Hiral Shah',
    description: 'Unlimited Gujarati thali with dhokla, kadhi and shrikhand.',
    menu: [
      ['Unlimited Gujarati Thali', 'Main Course', 7.0, 'Veg', 'https://images.unsplash.com/photo-1727404679933-99daa2a7573a?auto=format&fit=crop&w=600&q=80'],
      ['Khaman Dhokla', 'Appetizer', 2.0, 'Veg', 'https://images.unsplash.com/photo-1714799263291-272975db795a?auto=format&fit=crop&w=600&q=80'],
      ['Shrikhand', 'Dessert', 2.0, 'Veg', 'https://images.unsplash.com/photo-1604442247807-69dd2578ff64?auto=format&fit=crop&w=600&q=80']
    ]
  },
  {
    name: 'Goa Coastal Shack', cover: 'https://images.unsplash.com/photo-1614082242765-7c98ca0f3df3?auto=format&fit=crop&w=800&q=80', city: 'Goa', state: 'Goa', street: 'Calangute Beach Road',
    cuisine: ['Goan', 'Seafood'], priceRange: '$$', owner: 'Joseph Fernandes',
    description: 'Beach shack serving Goan fish curry rice, prawn balchão and bebinca.',
    menu: [
      ['Goan Fish Curry Rice', 'Main Course', 8.0, 'Non-Veg', 'https://images.unsplash.com/photo-1570275239925-4af0aa93a0dc?auto=format&fit=crop&w=600&q=80'],
      ['Prawn Balchão', 'Main Course', 10.0, 'Non-Veg', 'https://images.unsplash.com/photo-1627703567676-baf986fc608a?auto=format&fit=crop&w=600&q=80'],
      ['Bebinca', 'Dessert', 3.0, 'Veg', 'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&w=600&q=80']
    ]
  },
  {
    name: 'Shimla Mall Road Cafe', cover: 'https://images.unsplash.com/photo-1717645785094-3212de9cabd3?auto=format&fit=crop&w=800&q=80', city: 'Shimla', state: 'Himachal Pradesh', street: 'The Mall',
    cuisine: ['Himachali', 'Cafe', 'North Indian'], priceRange: '$$', owner: 'Deepika Chauhan',
    description: 'Cosy hill-view cafe with chha gosht, momos and hot chocolate.',
    menu: [
      ['Chha Gosht', 'Main Course', 9.0, 'Non-Veg', 'https://images.unsplash.com/photo-1666501545259-8b179b6bce10?auto=format&fit=crop&w=600&q=80'],
      ['Chicken Momos', 'Appetizer', 3.0, 'Non-Veg', 'https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?auto=format&fit=crop&w=600&q=80'],
      ['Hot Chocolate', 'Beverage', 2.5, 'Veg', 'https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?auto=format&fit=crop&w=600&q=80']
    ]
  }
];

module.exports = { indianRestaurants };
