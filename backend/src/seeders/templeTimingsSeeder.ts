import mongoose from 'mongoose';
import { success, error, info } from '../utils/logger';

/**
 * Temple Timings & Schedule Seeder
 * Seeds daily temple schedule, darshan timings, and special programs
 * Note: This creates a basic structure - you may need a TempleSchedule model
 */

// Daily Temple Schedule
const templeSchedule = {
  templeName: 'ISKCON Bhopal',
  location: {
    address: 'Hare Krishna Land, Gram Chuna Bhatti, Kolar Road',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    pincode: '462042',
    country: 'India',
    coordinates: {
      latitude: 23.2599,
      longitude: 77.4126,
    },
  },
  contact: {
    phone: '+91 755-4274411',
    email: 'info@iskonbhopal.com',
    website: 'https://iskonbhopal.com',
  },
  openingHours: {
    weekdays: {
      morning: '04:30 AM - 01:00 PM',
      evening: '04:00 PM - 09:00 PM',
    },
    weekends: {
      morning: '04:30 AM - 01:00 PM',
      evening: '04:00 PM - 09:30 PM',
    },
    festivals: {
      note: 'Extended hours on festival days',
    },
  },
};

// Darshan Timings (8 darshanams per day)
const darshanTimings = [
  {
    name: 'Mangala Arati',
    nameHindi: 'मंगल आरती',
    time: '04:30 AM',
    duration: 30, // minutes
    description: 'The first darshan of the day, welcoming the Lord with prayers and kirtans',
    season: 'all', // all, summer, winter
    darshanType: 'mangala_arati',
    activities: ['Deity wake-up', 'Mangala arati', 'Tulasi puja', 'Kirtan'],
    open: true,
    publicAccess: true,
  },
  {
    name: 'Darshan Arati',
    nameHindi: 'दर्शन आरती',
    time: '07:15 AM',
    duration: 45,
    description: 'Morning darshan with full temple opening and elaborate worship',
    season: 'all',
    darshanType: 'darshan_arati',
    activities: ['Sringar darshan', 'Bhoga offering', 'Guru puja', 'Kirtan', 'Morning class'],
    open: true,
    publicAccess: true,
    popular: true,
  },
  {
    name: 'Sringar Darshan',
    nameHindi: 'श्रृंगार दर्शन',
    time: '08:00 AM',
    duration: 30,
    description: 'Beautiful morning dress darshan of Their Lordships',
    season: 'all',
    darshanType: 'sringar',
    activities: ['Deity viewing', 'Offering prayers'],
    open: true,
    publicAccess: true,
  },
  {
    name: 'Raj Bhoga Arati',
    nameHindi: 'राज भोग आरती',
    time: '12:00 PM',
    duration: 30,
    description: 'Midday offering with sumptuous bhoga preparations',
    season: 'all',
    darshanType: 'raj_bhoga',
    activities: ['Noon bhoga offering', 'Arati', 'Kirtan'],
    open: true,
    publicAccess: true,
  },
  {
    name: 'Utthapana',
    nameHindi: 'उत्थापन',
    time: '04:00 PM',
    duration: 15,
    description: 'Awakening of the Deities after afternoon rest',
    season: 'all',
    darshanType: 'utthapana',
    activities: ['Deity awakening'],
    open: false,
    publicAccess: false,
  },
  {
    name: 'Sandhya Arati',
    nameHindi: 'संध्या आरती',
    time: '07:00 PM',
    duration: 45,
    description: 'Evening arati with beautiful lamp offering and kirtan',
    season: 'all',
    darshanType: 'sandhya_arati',
    activities: ['Evening arati', 'Kirtan', 'Bhagavatam class', 'Prasadam distribution'],
    open: true,
    publicAccess: true,
    popular: true,
  },
  {
    name: 'Bhoga Arati',
    nameHindi: 'भोग आरती',
    time: '08:00 PM',
    duration: 20,
    description: 'Evening bhoga offering',
    season: 'all',
    darshanType: 'bhoga_arati',
    activities: ['Evening meal offering', 'Kirtan'],
    open: true,
    publicAccess: true,
  },
  {
    name: 'Shayana Arati',
    nameHindi: 'शयन आरती',
    time: '08:30 PM',
    duration: 30,
    description: 'Final arati of the day, putting the Deities to rest',
    season: 'all',
    darshanType: 'shayana_arati',
    activities: ['Closing arati', 'Prayers', 'Kirtan', 'Temple closure'],
    open: true,
    publicAccess: true,
  },
];

// Weekly Programs
const weeklyPrograms = [
  {
    day: 'Sunday',
    programs: [
      {
        name: 'Sunday Feast',
        nameHindi: 'रविवार भोज',
        time: '11:00 AM - 02:00 PM',
        description: 'Weekly congregational program with kirtan, class, and sumptuous prasadam feast',
        activities: [
          'Kirtan and bhajans',
          'Bhagavad Gita discourse',
          'Cultural programs',
          'Sumptuous prasadam feast',
          'Deity darshan',
        ],
        openForAll: true,
        registrationRequired: false,
        expectedAttendance: '500-1000 devotees',
        highlights: 'Most popular weekly program',
      },
      {
        name: 'Children\'s Program',
        nameHindi: 'बाल कार्यक्रम',
        time: '10:00 AM - 12:00 PM',
        description: 'Krishna consciousness program for children',
        activities: ['Stories from Bhagavatam', 'Kirtan', 'Arts & crafts', 'Games', 'Prasadam'],
        ageGroup: '5-15 years',
        openForAll: true,
      },
    ],
  },
  {
    day: 'Monday',
    programs: [
      {
        name: 'Bhagavad Gita Class',
        nameHindi: 'भगवद् गीता कक्षा',
        time: '07:30 PM - 08:30 PM',
        description: 'Weekly systematic study of Bhagavad Gita',
        activities: ['Verse by verse explanation', 'Question & answers', 'Discussion'],
        openForAll: true,
      },
    ],
  },
  {
    day: 'Tuesday',
    programs: [
      {
        name: 'Tulasi Puja',
        nameHindi: 'तुलसी पूजा',
        time: '06:00 PM - 07:00 PM',
        description: 'Special worship of Tulasi Devi',
        activities: ['Tulasi parikrama', 'Prayers', 'Kirtan'],
        openForAll: true,
      },
    ],
  },
  {
    day: 'Wednesday',
    programs: [
      {
        name: 'Srimad Bhagavatam Class',
        nameHindi: 'श्रीमद् भागवतम् कक्षा',
        time: '07:30 PM - 08:30 PM',
        description: 'Study of the pastimes of Lord Krishna',
        activities: ['Bhagavatam recitation', 'Explanation', 'Kirtan'],
        openForAll: true,
      },
    ],
  },
  {
    day: 'Thursday',
    programs: [
      {
        name: 'Sankirtan Evening',
        nameHindi: 'संकीर्तन संध्या',
        time: '06:30 PM - 08:00 PM',
        description: 'Congregational chanting and devotional music',
        activities: ['Kirtan', 'Bhajan', 'Instrumental music', 'Prasadam'],
        openForAll: true,
      },
    ],
  },
  {
    day: 'Friday',
    programs: [
      {
        name: 'Youth Program',
        nameHindi: 'युवा कार्यक्रम',
        time: '07:00 PM - 09:00 PM',
        description: 'Special program for young adults',
        activities: ['Discussion on life challenges', 'Gita wisdom', 'Networking', 'Prasadam'],
        ageGroup: '18-35 years',
        openForAll: true,
      },
    ],
  },
  {
    day: 'Saturday',
    programs: [
      {
        name: 'Ekadashi Celebration',
        nameHindi: 'एकादशी उत्सव',
        time: 'All day',
        description: 'Special fast day for spiritual purification (twice a month)',
        activities: [
          '24-hour kirtan',
          'Special classes',
          'Deity worship',
          'Ekadashi prasadam',
        ],
        frequency: 'Twice monthly on Ekadashi',
        openForAll: true,
      },
    ],
  },
];

// Monthly Special Programs
const monthlyPrograms = [
  {
    name: 'Nitya Seva',
    frequency: 'Daily',
    description: 'Daily sponsorship of deity worship services',
    cost: 'Various amounts',
    benefits: ['Prasadam for family', 'Special blessings', 'Photo with Deities'],
  },
  {
    name: 'Annadan (Food for Life)',
    frequency: 'Daily',
    description: 'Free prasadam distribution program',
    timings: '12:00 PM - 02:00 PM',
    served: '200-300 people daily',
  },
  {
    name: 'Harinam Sankirtan',
    frequency: 'Weekly (Saturdays)',
    description: 'Street chanting party in city areas',
    timings: '05:00 PM - 07:00 PM',
    meetingPoint: 'Temple main gate',
  },
  {
    name: 'Grihastha Meeting',
    frequency: 'First Sunday of month',
    description: 'Special program for married couples',
    timings: '10:00 AM - 12:00 PM',
  },
];

// Festival Calendar (Major festivals)
const festivalCalendar = [
  {
    name: 'Janmashtami',
    nameHindi: 'जन्माष्टमी',
    month: 'August',
    description: 'Appearance day of Lord Krishna',
    duration: '2 days',
    specialPrograms: [
      'All-night kirtan',
      'Drama performances',
      'Midnight abhishekam',
      'Grand feast',
    ],
    expectedAttendance: '10,000+',
  },
  {
    name: 'Gaura Purnima',
    nameHindi: 'गौर पूर्णिमा',
    month: 'March',
    description: 'Appearance day of Sri Chaitanya Mahaprabhu',
    duration: '1 day',
    specialPrograms: ['Special kirtan', 'Abhishekam', 'Maha prasadam', 'Cultural programs'],
    expectedAttendance: '5,000+',
  },
  {
    name: 'Radhashtami',
    nameHindi: 'राधाष्टमी',
    month: 'September',
    description: 'Appearance day of Srimati Radharani',
    duration: '1 day',
    specialPrograms: ['Special worship', 'Kirtan', 'Flower offerings', 'Feast'],
    expectedAttendance: '3,000+',
  },
  {
    name: 'Rama Navami',
    nameHindi: 'राम नवमी',
    month: 'April',
    description: 'Appearance day of Lord Rama',
    duration: '1 day',
    specialPrograms: ['Ramayana recitation', 'Abhishekam', 'Special darshan'],
  },
  {
    name: 'Diwali',
    nameHindi: 'दिवाली',
    month: 'October/November',
    description: 'Festival of lights celebrating return of Lord Rama',
    duration: '1 day',
    specialPrograms: ['Lakshmi puja', 'Lamp lighting', 'Special sweets', 'Fireworks'],
  },
];

// Prasadam Distribution Schedule
const prasadamSchedule = [
  {
    time: '08:30 AM',
    item: 'Morning prasadam',
    description: 'Breakfast prasadam for devotees',
    availability: 'Free for all visitors',
  },
  {
    time: '12:30 PM',
    item: 'Raj bhoga prasadam',
    description: 'Sumptuous lunch prasadam',
    availability: 'Free for all visitors',
    quantity: '200-300 plates',
  },
  {
    time: '07:30 PM',
    item: 'Evening prasadam',
    description: 'Dinner prasadam after sandhya arati',
    availability: 'Free for program participants',
  },
  {
    time: 'Sundays',
    item: 'Sunday Feast',
    description: 'Grand prasadam feast with multiple preparations',
    availability: 'Free for all visitors',
    quantity: '500-1000 plates',
  },
];

// Services Offered
const templeServices = [
  {
    service: 'Deity Worship Sponsorship',
    description: 'Sponsor daily deity worship services',
    types: ['Mangala arati', 'Sringar', 'Raj bhoga', 'Sandhya arati', 'Shayana arati'],
    cost: '₹500 - ₹10,000',
  },
  {
    service: 'Prasadam Sponsorship',
    description: 'Sponsor prasadam for devotees',
    types: ['Daily prasadam', 'Sunday feast', 'Festival prasadam'],
    cost: '₹1,100 - ₹51,000',
  },
  {
    service: 'Nama Yajna',
    description: 'Collective chanting of Holy Names',
    participants: '108 devotees chanting 108 rounds',
    cost: '₹11,000',
  },
  {
    service: 'Book Distribution',
    description: 'Sacred books available at temple book counter',
    hours: 'Temple opening hours',
    books: ['Bhagavad Gita', 'Srimad Bhagavatam', 'Sri Chaitanya Charitamrita'],
  },
  {
    service: 'Spiritual Counseling',
    description: 'Personal guidance by senior devotees',
    availability: 'By appointment',
    contact: 'info@iskonbhopal.com',
  },
];

/**
 * Seed temple timings and schedule
 */
export const seedTempleTimings = async (): Promise<void> => {
  try {
    await info('Starting temple timings and schedule seeding...');

    // Note: Since we don't have a specific model for this,
    // we'll log the structure. You may want to create a TempleSchedule model
    // or store this in a configuration collection

    await success('📍 Temple Information:');
    console.log(`   Name: ${templeSchedule.templeName}`);
    console.log(`   Location: ${templeSchedule.location.address}`);
    console.log(`   Contact: ${templeSchedule.contact.phone}`);

    await success(`\n⏰ Daily Darshan Timings (${darshanTimings.length} darshanams):`);
    darshanTimings.forEach((darshan) => {
      console.log(`   ${darshan.time.padEnd(10)} - ${darshan.name} (${darshan.nameHindi})`);
    });

    await success(`\n📅 Weekly Programs (${weeklyPrograms.length} days):`);
    weeklyPrograms.forEach((day) => {
      console.log(`   ${day.day}: ${day.programs.length} program(s)`);
    });

    await success(`\n🎉 Major Festivals (${festivalCalendar.length} festivals):`);
    festivalCalendar.forEach((festival) => {
      console.log(`   ${festival.name} (${festival.nameHindi}) - ${festival.month}`);
    });

    await success(`\n🍽️ Prasadam Schedule (${prasadamSchedule.length} distributions):`);
    prasadamSchedule.forEach((prasadam) => {
      console.log(`   ${prasadam.time} - ${prasadam.item}`);
    });

    await success('\n✅ Temple timings and schedule data prepared successfully');
    await info('\n💡 Note: This data structure is ready. You may want to:');
    await info('   1. Create a TempleSchedule model to store this in MongoDB');
    await info('   2. Or use this as static reference data in your app');
    await info('   3. Or create an API endpoint to return this information\n');

  } catch (err) {
    await error('Failed to seed temple timings', err as Error);
    throw err;
  }
};

/**
 * Get darshan timings for API
 */
export const getDarshanTimings = () => darshanTimings;

/**
 * Get weekly programs for API
 */
export const getWeeklyPrograms = () => weeklyPrograms;

/**
 * Get festival calendar for API
 */
export const getFestivalCalendar = () => festivalCalendar;

/**
 * Get prasadam schedule for API
 */
export const getPrasadamSchedule = () => prasadamSchedule;

/**
 * Get temple services for API
 */
export const getTempleServices = () => templeServices;

/**
 * Get complete temple information
 */
export const getTempleInfo = () => ({
  schedule: templeSchedule,
  darshanTimings,
  weeklyPrograms,
  monthlyPrograms,
  festivalCalendar,
  prasadamSchedule,
  services: templeServices,
});

// Export for use in main seeder
export default seedTempleTimings;