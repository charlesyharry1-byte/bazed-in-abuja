export const BAZE_FACULTIES = [
    'Computing & IT',
    'Law',
    'College of Medicine',
    'Allied Health Sciences',
    'Basic Medical & Health Sciences',
    'Clinical Sciences',
    'Engineering',
    'Environmental Sciences',
    'Management & Social Sciences',
    'Natural & Applied Sciences',
    'General Studies',
    'Postgraduate School',
  ] as const;
  
  export const ABUJA_SHUTTLES = [
    {
      id: 'sh-1',
      route: 'Jabi Lake / Berger → Baze Main Gate',
      corridor: 'Jabi Airport Rd Bypass',
      plate: 'ABJ-412-BZ',
      eta: '6 mins',
      seatsLeft: 5,
    },
    {
      id: 'sh-2',
      route: 'Wuse 2 / Bannex → Baze Main Gate',
      corridor: 'Nnamdi Azikiwe Exp.',
      plate: 'ABJ-209-BZ',
      eta: '14 mins',
      seatsLeft: 8,
    },
    {
      id: 'sh-3',
      route: 'Area 1 / Galadimawa → Baze Main Gate',
      corridor: 'Airport Road Axis',
      plate: 'ABJ-809-BZ',
      eta: '9 mins',
      seatsLeft: 3,
    },
    {
      id: 'sh-4',
      route: 'Gwarinpa (1st Ave) → Baze Main Gate',
      corridor: 'Kubwa / Karmo Link',
      plate: 'ABJ-517-BZ',
      eta: '18 mins',
      seatsLeft: 11,
    },
  ];
  
  export const CAMPUS_LANDMARKS = [
    { name: 'Block A (Admin & BITS Help Desk)', detail: 'Room A23 (IT Support) & Room A24 (BazeSpot Wi-Fi)' },
    { name: 'Block B (Engineering & Labs)', detail: 'CISCO Networking Lab & CAD Studios' },
    { name: 'Block C (Computing & IT)', detail: 'Software Labs & Faculty Offices' },
    { name: 'Block D (Management & Social Sciences)', detail: 'Lecture Theatres & Seminar Rooms' },
    { name: 'Law Complex', detail: 'Moot Court Chamber & Law Library' },
    { name: 'College of Medicine', detail: 'Clinical Simulation Labs & Anatomy Block' },
    { name: 'Main Library', detail: 'Quiet Study Pods (1st & 2nd Floors)' },
    { name: 'Student Hostels', detail: 'Male & Female 500-Bed Residences' },
  ];
  
  export const BAZE_EATERIES = [
    { id: 'eat-1', vendor: 'Brim', item: 'Smoky Jollof Rice & Grilled Chicken', price: 3200, prepTime: '10 mins' },
    { id: 'eat-2', vendor: 'Terminal', item: 'Crispy Chicken Shawarma & Chapman', price: 2800, prepTime: '8 mins' },
    { id: 'eat-3', vendor: 'W Sauce', item: 'Stir-Fry Pasta & Turkey Wings', price: 3500, prepTime: '12 mins' },
    { id: 'eat-4', vendor: 'Bring Papa', item: 'Pounded Yam & Egusi Soup Bowl', price: 3000, prepTime: '15 mins' },
  ];
  
  export interface Restaurant {
    id: string;
    name: string;
    location: string;
    tag: string;
  }
  
  export interface MenuItem {
    id: string;
    restaurantId: string;
    name: string;
    price: number;
    prepTime: string;
    available: boolean;
  }
  
  export const BAZE_RESTAURANTS: Restaurant[] = [
    { id: 'rest-1', name: 'Brim', location: 'Main Cafeteria Wing A', tag: 'Nigerian & Continental' },
    { id: 'rest-2', name: 'Terminal', location: 'Student Center Hub', tag: 'Shawarma, Burgers & Grills' },
    { id: 'rest-3', name: 'W Sauce', location: 'Central Courtyard', tag: 'Pasta, Stir-Fry & Wings' },
    { id: 'rest-4', name: 'Bring Papa', location: 'Hostel Axis Dining', tag: 'Swallow, Soups & Rice' },
    { id: 'rest-5', name: 'Baze Lounge & Café', location: 'Block A Ground Floor', tag: 'Coffee, Pastries & Quick Bites' },
    { id: 'rest-6', name: 'Suya & Grill Spot', location: 'Sports Complex Pavilion', tag: 'Evening Grills & Drinks' },
    { id: 'rest-7', name: 'Med-Block Bistro', location: 'College of Medicine Axis', tag: 'Healthy Bowls & Smoothies' },
  ];
  
  export const INITIAL_MENU_ITEMS: MenuItem[] = [
    { id: 'm-1', restaurantId: 'rest-1', name: 'Smoky Jollof Rice & Grilled Chicken', price: 3200, prepTime: '10 mins', available: true },
    { id: 'm-2', restaurantId: 'rest-1', name: 'Fried Rice & Peppered Turkey', price: 3800, prepTime: '12 mins', available: true },
    { id: 'm-3', restaurantId: 'rest-2', name: 'Crispy Chicken Shawarma & Chapman', price: 2800, prepTime: '8 mins', available: true },
    { id: 'm-4', restaurantId: 'rest-2', name: 'Double Beef Smash Burger & Fries', price: 4200, prepTime: '12 mins', available: true },
    { id: 'm-5', restaurantId: 'rest-3', name: 'Stir-Fry Spaghetti & Spicy Wings', price: 3500, prepTime: '10 mins', available: true },
    { id: 'm-6', restaurantId: 'rest-4', name: 'Pounded Yam & Egusi Soup Bowl', price: 3000, prepTime: '15 mins', available: true },
    { id: 'm-7', restaurantId: 'rest-5', name: 'Iced Caramel Latte & Meat Pie', price: 2200, prepTime: '5 mins', available: true },
    { id: 'm-8', restaurantId: 'rest-6', name: 'Beef Suya Platter & Masa', price: 3000, prepTime: '12 mins', available: true },
    { id: 'm-9', restaurantId: 'rest-7', name: 'Grilled Chicken Caesar Salad & Smoothie', price: 3400, prepTime: '8 mins', available: true },
  ];
  
  export const INITIAL_MARKET_ITEMS = [
    {
      id: 'mk-1',
      title: 'Nigerian Constitutional Law (4th Ed.)',
      category: 'Books',
      price: 8500,
      seller: 'Amina S. • 300L Law',
      pickup: 'Law Complex Lobby',
    },
    {
      id: 'mk-2',
      title: 'White Clinical Lab Coat (Size M)',
      category: 'Gear',
      price: 6000,
      seller: 'Tunde K. • 400L Allied Health',
      pickup: 'College of Medicine',
    },
    {
      id: 'mk-3',
      title: 'CSC 202 Data Structures Exam Prep (2 Hrs)',
      category: 'Tutoring',
      price: 5000,
      seller: 'David O. • 400L Computing & IT',
      pickup: 'Main Library Pod 2',
    },
    {
      id: 'mk-4',
      title: 'SRC Cultural Night VIP Pass',
      category: 'Tickets',
      price: 4000,
      seller: 'Baze SRC Socials',
      pickup: 'Block A Courtyard',
    },
  ];
  
  export const LECTURER_SLOTS = [
    {
      id: 'lec-1',
      name: 'Dr. Musa Ibrahim',
      faculty: 'Computing & IT',
      office: 'Block C, Room 204',
      time: 'Tue & Thu • 11:00 AM',
    },
    {
      id: 'lec-2',
      name: 'Barr. Zainab Abubakar',
      faculty: 'Law',
      office: 'Law Complex, Room 108',
      time: 'Wed • 02:00 PM',
    },
    {
      id: 'lec-3',
      name: 'Engr. Chidi Okafor',
      faculty: 'Engineering',
      office: 'Block B, Room 112',
      time: 'Mon • 10:30 AM',
    },
  ];
  
  export const STUDY_SPACES = [
    { id: 'sp-1', name: 'Main Library Quiet Pod A', capacity: '4 Seats • Power & BazeSpot Wi-Fi', status: 'Available' },
    { id: 'sp-2', name: 'CISCO Networking & Hardware Lab', capacity: '20 Workstations • Block B', status: 'Available' },
    { id: 'sp-3', name: 'Moot Court Practice Chamber', capacity: '15 Seats • Law Complex', status: 'Available' },
    { id: 'sp-4', name: 'Clinical Skills Simulation Room 2', capacity: '8 Seats • College of Medicine', status: 'Available' },
  ];
  
  export const FACULTY_DRESS_RULES: Record<string, string[]> = {
    Law: [
      'Strict black-and-white formal corporate attire',
      'White collared shirt/blouse + black suit/trousers/knee-length skirt',
      'Black closed formal shoes (no sneakers or denim)',
      'Visible Baze Student ID card on lanyard',
    ],
    'College of Medicine': [
      'Clean white clinical ward coat over corporate attire',
      'No denim, shorts, or sleeveless tops',
      'Closed flat shoes only (no open sandals)',
      'Visible Baze Student ID card',
    ],
    Default: [
      'Smart casual or corporate attire (no ripped jeans or slides)',
      'No face caps or sunglasses inside lecture halls',
      'Visible Baze University ID card at all times',
    ],
  };
  
  export const BAZE_PORTALS = [
    { name: 'Student ERP Portal', url: 'https://bazeuniversity.edu.ng' },
    { name: 'BITS IT Help Desk (Room A23)', url: 'https://bazeuniversity.edu.ng' },
    { name: 'Baze University Official Site', url: 'https://bazeuniversity.edu.ng' },
  ];
  