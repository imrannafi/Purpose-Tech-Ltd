/**
 * Purpose Tech Ltd. — single source of truth for every piece of copy,
 * number, link and contact detail on the site.
 *
 * Edit this file to change the site. Values marked `OWNER TO CONFIRM`
 * must be checked by Purpose Tech before launch.
 */

export type IconName =
  | 'house' | 'layers' | 'grid' | 'help' | 'user' | 'shield' | 'shieldCheck'
  | 'smartphone' | 'code' | 'phone' | 'arrowDownRight' | 'trendingUp'
  | 'monitorPlay' | 'arrowDown' | 'layout' | 'barChart' | 'mail' | 'mapPin'
  | 'x' | 'menu' | 'check' | 'arrowUpRight';

export interface Solution {
  id: string;
  label: string;
  description: string;
  features: [string, string, string];
  image: string;
  alt: string;
  /** Width / height ratio of the image tile (keeps the mosaic silhouette). */
  ratio: number;
  service: 'erp' | 'mobile' | 'custom';
}

export const site = {
  // OWNER TO CONFIRM: production URL (used for canonical, OG image, sitemap).
  url: 'https://www.purposetech.example',
  name: 'Purpose Tech Ltd.',
  shortName: 'Purpose Tech',
  founded: 2026,
  title: 'Purpose Tech Ltd. | ERP, Mobile App & Custom Software Development',
  description:
    'Purpose Tech Ltd. builds ready-to-use ERP and management systems, Android and iOS apps, and custom business software, engineered around how you work. Est. 2026, Dhaka.',
  tagline: 'EST. 2026 · TRUSTED · INNOVATIVE',
  about:
    'Purpose Tech Ltd. builds management systems, mobile apps and custom software for businesses that want technology shaped around the way they work.',

  contact: {
    email: 'purposetechltd@gmail.com', // OWNER TO CONFIRM
    location: 'Dhaka, Bangladesh', // OWNER TO CONFIRM
    phone: '', // OWNER TO CONFIRM — e.g. '+880 1X XX XXX XXX'. Empty = placeholder shown.
    phonePlaceholder: 'Phone number coming soon',
    socials: [
      // OWNER TO CONFIRM — set href to the real profile URLs. Empty href = placeholder.
      { label: 'LinkedIn', href: '' },
      { label: 'Facebook', href: '' },
      { label: 'GitHub', href: '' },
    ],
    /** Serverless endpoint that emails the company inbox (see api/contact.ts). */
    endpoint: '/api/contact',
  },

  /** minDuration: how long the 0–100 % count takes at minimum (ms). */
  preloader: { word: 'Purpose Tech', minDuration: 2600, maxDuration: 6500 },

  nav: [
    { label: 'Home', icon: 'house' as IconName, href: '#top' },
    { label: 'Services', icon: 'layers' as IconName, href: '#services' },
    { label: 'Solutions', icon: 'grid' as IconName, href: '#solutions' },
  ],

  rail: [
    { label: 'Home', icon: 'shield' as IconName, href: '#top' },
    { label: 'ERP & Management Systems', icon: 'layers' as IconName, href: '#service-erp' },
    { label: 'Mobile App Development', icon: 'smartphone' as IconName, href: '#service-mobile' },
    { label: 'Custom Software Development', icon: 'code' as IconName, href: '#service-custom' },
    { label: 'Contact', icon: 'phone' as IconName, href: '#contact' },
  ],

  hero: {
    h1: ['Purpose-Built Tech Solutions', 'For Your Business'],
    tagline: ['Built With Purpose,', 'Delivered With Trust:', 'Your Ongoing Success.'],
    primary: 'Get Started',
    secondary: 'Explore',
    systemsCard: { title: ['Explore Our', 'Systems'], href: '#solutions' },
    tile: {
      image: '/art/placeholder-hero-tablet.svg',
      alt: 'Clay-style render of a tablet showing a sapphire-blue dashboard',
      href: '#service-mobile',
      label: 'See our mobile app work',
    },
    talk: 'Talk To Our Team',
    counter: {
      autoAdvanceMs: 5000,
      pages: [
        { label: ['ERP', 'Systems'], value: 6, suffix: '+', caption: 'ready-made industry systems' },
        { label: ['Mobile', 'Apps'], value: 2, suffix: '', caption: 'platforms: Android and iOS' },
        { label: ['Custom', 'Software'], value: 100, suffix: '%', caption: 'built to your requirements' },
      ],
    },
  },

  statement: {
    line1: ['Purpose', 'Drives Everything:'],
    line2: 'We Build Your Success',
    primary: 'Get Started',
    secondary: 'Contact Us',
  },

  services: [
    {
      id: 'erp',
      tone: 'tint',
      tag: 'ERP & Management Systems',
      title: ['Streamlined Operations,', 'Scalable Growth'],
      body: 'Ready-to-use management systems for gyms, cafes, restaurants, hospitals, shops and schools, or a fully customized ERP built around how you work.',
      image: '/art/placeholder-card-erp.svg',
      alt: 'Clay-style white and silver modules beside a tablet with a sapphire dashboard',
      stat: { value: 6, suffix: '+', caption: ['industry-ready', 'systems'] },
      pill: 'Custom ERP, built to fit',
    },
    {
      id: 'mobile',
      tone: 'silver',
      tag: 'Mobile App Development',
      title: ['Mobile Experiences That', 'Keep Customers Close'],
      body: 'Android and iOS apps and custom business applications: fast, intuitive and engineered to scale with you.',
      image: '/art/placeholder-card-mobile.svg',
      alt: 'Clay-style white and silver handset and tablet with sapphire screens',
      stat: { value: 2, suffix: '', caption: ['platforms:', 'Android', 'and iOS'] },
      team: { label: 'Our Engineering Team', initials: ['PT', 'EN', 'UX', 'QA'] },
    },
    {
      id: 'custom',
      tone: 'tint',
      tag: 'Custom Software Development',
      title: ['Software Shaped Around', 'Your Business'],
      body: 'Business automation, web-based management systems and enterprise software, engineered to your exact requirements.',
      image: '/art/placeholder-card-custom.svg',
      alt: 'Clay-style glossy sapphire and silver capsule pillars on a pale silver-blue backdrop',
      stat: { value: 100, suffix: '%', caption: ['tailored to', 'your', 'requirements'] },
      phases: ['Plan', 'Design', 'Build', 'Support'],
    },
  ],

  intro: {
    left: 'Purpose Built',
    center: ['Build With Purpose,', 'Grow With Confidence'],
    right: ['Trusted · Innovative,', 'Est. 2026'],
  },

  gallery: {
    watermark: 'OUR SOLUTIONS',
    heading: 'Our solutions',
    allButton: 'All Solutions',
    scrollHint: 'Scroll to explore',
    demoButton: 'Request a demo',
  },

  solutions: [
    { id: 'gym', label: 'Gym Management System', description: 'Memberships, check-ins, trainer schedules, billing and reports in one place.', features: ['Memberships', 'Check-ins', 'Trainer schedules'], image: '/art/placeholder-gym.svg', alt: 'Clay-style ribbed white wave relief with a sapphire capsule', ratio: 2.32, service: 'erp' },
    { id: 'cafe', label: 'Cafe Management System', description: 'Orders, menu, inventory and daily sales for fast-moving cafes.', features: ['Orders & menu', 'Inventory', 'Daily sales'], image: '/art/placeholder-cafe.svg', alt: 'Clay-style white device with sapphire halftone dots', ratio: 1.31, service: 'erp' },
    { id: 'restaurant', label: 'Restaurant Management System', description: 'Table orders, kitchen flow, billing, stock and staff management.', features: ['Table orders', 'Kitchen flow', 'Stock & staff'], image: '/art/placeholder-restaurant.svg', alt: 'Clay-style silver device with sapphire ports and a ripple ring', ratio: 1.49, service: 'erp' },
    { id: 'hospital', label: 'Hospital Management System', description: 'Patient records, appointments, billing, pharmacy and department workflows.', features: ['Patient records', 'Appointments', 'Pharmacy'], image: '/art/placeholder-hospital.svg', alt: 'Clay-style array of glossy sapphire, silver and white capsules', ratio: 0.8, service: 'erp' },
    { id: 'school', label: 'School Management System', description: 'Students, classes, attendance, fees, results and parent communication.', features: ['Attendance', 'Fees & results', 'Parent updates'], image: '/art/placeholder-school.svg', alt: 'Clay-style white cube with sapphire concentric stripes', ratio: 1.13, service: 'erp' },
    { id: 'retail', label: 'Shop & Retail Management System', description: 'Point of sale, inventory, suppliers, customers and sales reporting.', features: ['Point of sale', 'Suppliers', 'Sales reports'], image: '/art/placeholder-shop.svg', alt: 'Clay-style light tile holding a sapphire sphere, a silver cone and a cube', ratio: 2.33, service: 'erp' },
    { id: 'custom-erp', label: 'Custom ERP & Business Automation', description: 'ERP modules and automated workflows designed around your processes.', features: ['ERP modules', 'Automation', 'Your processes'], image: '/art/placeholder-custom-erp.svg', alt: 'Clay-style silver keypad stand with white keys', ratio: 1.64, service: 'custom' },
    { id: 'mobile-apps', label: 'Mobile Apps for Android & iOS', description: 'Custom Android, iOS and business apps, from idea to store release.', features: ['Android', 'iOS', 'Store release'], image: '/art/placeholder-mobile-apps.svg', alt: 'Clay-style white handset with a sapphire app screen', ratio: 0.8, service: 'mobile' },
    { id: 'web-enterprise', label: 'Web & Enterprise Software', description: 'Web-based management systems and enterprise platforms built to your specification.', features: ['Web systems', 'Enterprise platforms', 'Integrations'], image: '/art/placeholder-web-enterprise.svg', alt: 'Clay-style silver, white and sapphire spheres', ratio: 1.2, service: 'custom' },
  ] as Solution[],

  footer: {
    cta: ['Let’s Get', 'In Touch'],
    services: ['ERP & Software Management Systems', 'Mobile App Development', 'Custom Software Development'],
    bottom: { copyright: '© 2026 Purpose Tech Ltd.', motto: 'Trusted · Innovative', privacy: '#privacy', terms: '#terms' },
  },

  contactForm: {
    title: 'Let’s build something with purpose',
    intro: 'Tell us a little about your business and our team will get back to you.',
    interests: ['ERP & Management Systems', 'Mobile App', 'Custom Software', 'Other'],
    success: 'Thank you. Your message is on its way and our team will reply soon.',
  },
};

export type Site = typeof site;
