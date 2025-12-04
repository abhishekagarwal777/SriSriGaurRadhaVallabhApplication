import Book from '../models/Book';
import { success, error, info } from '../utils/logger';

/**
 * Books Seeder
 * Seed initial books for the library
 */

// ======================
// BOOKS DATA
// ======================

const books = [
  // Srila Prabhupada's Books
  {
    title: 'Bhagavad-gita As It Is',
    author: 'srila_prabhupada',
    category: 'scriptural',
    description: 'The complete Bhagavad-gita with original Sanskrit verses, English transliteration, word-for-word synonyms, translation, and elaborate purports by His Divine Grace A.C. Bhaktivedanta Swami Prabhupada.',
    language: 'english',
    formats: ['hardcover', 'paperback', 'ebook', 'pdf'],
    coverImage: 'https://res.cloudinary.com/iskcon/image/upload/books/bhagavad-gita.jpg',
    pages: 928,
    publishYear: 1972,
    isbn: '978-0892131242',
    price: 350,
    currency: 'INR',
    status: 'available',
    isFeatured: true,
    isBestseller: true,
    tags: ['bhagavad-gita', 'philosophy', 'spirituality', 'vedic-literature'],
    slug: 'bhagavad-gita-as-it-is',
  },
  {
    title: 'Srimad Bhagavatam (Complete Set)',
    author: 'srila_prabhupada',
    category: 'scriptural',
    description: 'The complete 18-volume set of Srimad Bhagavatam with original Sanskrit, transliteration, translations and elaborate purports. The cream of Vedic literature.',
    language: 'english',
    formats: ['hardcover'],
    coverImage: 'https://res.cloudinary.com/iskcon/image/upload/books/srimad-bhagavatam.jpg',
    pages: 12000,
    publishYear: 1972,
    isbn: '978-0892131235',
    price: 15000,
    currency: 'INR',
    status: 'available',
    isFeatured: true,
    isBestseller: true,
    seriesName: 'Srimad Bhagavatam',
    totalInSeries: 18,
    tags: ['bhagavatam', 'vedic-literature', 'scriptural', 'purana'],
    slug: 'srimad-bhagavatam-complete-set',
  },
  {
    title: 'Sri Caitanya Caritamrita (Complete Set)',
    author: 'srila_prabhupada',
    category: 'scriptural',
    description: 'The complete 9-volume biography of Sri Caitanya Mahaprabhu, the golden avatar of Krishna who appeared in Bengal 500 years ago.',
    language: 'english',
    formats: ['hardcover'],
    coverImage: 'https://res.cloudinary.com/iskcon/image/upload/books/caitanya-caritamrita.jpg',
    pages: 8000,
    publishYear: 1974,
    isbn: '978-0892131228',
    price: 10000,
    currency: 'INR',
    status: 'available',
    isFeatured: true,
    isBestseller: true,
    seriesName: 'Sri Caitanya Caritamrita',
    totalInSeries: 9,
    tags: ['caitanya-caritamrita', 'biography', 'bengal', 'devotion'],
    slug: 'sri-caitanya-caritamrita-complete-set',
  },
  {
    title: 'The Nectar of Devotion',
    author: 'srila_prabhupada',
    category: 'devotional',
    description: 'The complete science of bhakti-yoga based on Rupa Gosvami\'s Bhakti-rasamrita-sindhu. A systematic presentation of devotional service.',
    language: 'english',
    formats: ['hardcover', 'paperback', 'ebook'],
    coverImage: 'https://res.cloudinary.com/iskcon/image/upload/books/nectar-of-devotion.jpg',
    pages: 560,
    publishYear: 1970,
    isbn: '978-0892131211',
    price: 400,
    currency: 'INR',
    status: 'available',
    isFeatured: true,
    isBestseller: false,
    tags: ['devotion', 'bhakti-yoga', 'rasa', 'devotional-service'],
    slug: 'nectar-of-devotion',
  },
  {
    title: 'The Nectar of Instruction',
    author: 'srila_prabhupada',
    category: 'devotional',
    description: 'Eleven essential instructions on spiritual life from Srila Rupa Gosvami. A guidebook for spiritual progress.',
    language: 'english',
    formats: ['paperback', 'ebook'],
    coverImage: 'https://res.cloudinary.com/iskcon/image/upload/books/nectar-of-instruction.jpg',
    pages: 150,
    publishYear: 1975,
    isbn: '978-0892131204',
    price: 150,
    currency: 'INR',
    status: 'available',
    isFeatured: false,
    isBestseller: false,
    tags: ['instruction', 'spiritual-life', 'guidance', 'devotion'],
    slug: 'nectar-of-instruction',
  },
  {
    title: 'Krishna: The Supreme Personality of Godhead',
    author: 'srila_prabhupada',
    category: 'biography',
    description: 'A summary study of the 10th Canto of Srimad Bhagavatam, describing Krishna\'s pastimes in Vrindavan and Dwarka.',
    language: 'english',
    formats: ['hardcover', 'paperback', 'ebook'],
    coverImage: 'https://res.cloudinary.com/iskcon/image/upload/books/krishna-book.jpg',
    pages: 800,
    publishYear: 1970,
    isbn: '978-0892131198',
    price: 500,
    currency: 'INR',
    status: 'available',
    isFeatured: true,
    isBestseller: true,
    tags: ['krishna', 'pastimes', 'vrindavan', 'biography'],
    slug: 'krishna-supreme-personality-of-godhead',
  },
  {
    title: 'Science of Self-Realization',
    author: 'srila_prabhupada',
    category: 'philosophy',
    description: 'A collection of talks, essays, and interviews covering various aspects of spiritual science and self-realization.',
    language: 'english',
    formats: ['paperback', 'ebook'],
    coverImage: 'https://res.cloudinary.com/iskcon/image/upload/books/science-of-self-realization.jpg',
    pages: 350,
    publishYear: 1977,
    isbn: '978-0892131181',
    price: 200,
    currency: 'INR',
    status: 'available',
    isFeatured: false,
    isBestseller: true,
    tags: ['philosophy', 'self-realization', 'spirituality', 'science'],
    slug: 'science-of-self-realization',
  },
  {
    title: 'Teachings of Lord Caitanya',
    author: 'srila_prabhupada',
    category: 'philosophy',
    description: 'A summary study of Caitanya Caritamrita\'s Madhya-lila, presenting Lord Caitanya\'s philosophical discussions.',
    language: 'english',
    formats: ['paperback', 'ebook'],
    coverImage: 'https://res.cloudinary.com/iskcon/image/upload/books/teachings-of-lord-caitanya.jpg',
    pages: 400,
    publishYear: 1968,
    isbn: '978-0892131174',
    price: 250,
    currency: 'INR',
    status: 'available',
    isFeatured: false,
    isBestseller: false,
    tags: ['caitanya', 'philosophy', 'teachings', 'vedanta'],
    slug: 'teachings-of-lord-caitanya',
  },

  // Bhakti Vikas Swami's Books
  {
    title: 'Brahmacarya in Krishna Consciousness',
    author: 'bhakti_vikas_swami',
    category: 'self_help',
    description: 'A comprehensive guide to celibate life in spiritual practice, addressing modern challenges and providing practical solutions.',
    language: 'english',
    formats: ['paperback', 'ebook'],
    coverImage: 'https://res.cloudinary.com/iskcon/image/upload/books/brahmacarya.jpg',
    pages: 500,
    publishYear: 2000,
    isbn: '978-8189574031',
    price: 300,
    currency: 'INR',
    status: 'available',
    isFeatured: true,
    isBestseller: true,
    tags: ['brahmacarya', 'celibacy', 'spiritual-life', 'self-discipline'],
    slug: 'brahmacarya-in-krishna-consciousness',
  },
  {
    title: 'On Speaking Strongly in Srila Prabhupada\'s Service',
    author: 'bhakti_vikas_swami',
    category: 'philosophy',
    description: 'Understanding the appropriate use of strong speech in spiritual leadership and correction.',
    language: 'english',
    formats: ['paperback', 'ebook'],
    coverImage: 'https://res.cloudinary.com/iskcon/image/upload/books/speaking-strongly.jpg',
    pages: 200,
    publishYear: 2005,
    isbn: '978-8189574048',
    price: 150,
    currency: 'INR',
    status: 'available',
    isFeatured: false,
    isBestseller: false,
    tags: ['leadership', 'correction', 'spiritual-guidance'],
    slug: 'on-speaking-strongly',
  },

  // Children's Books
  {
    title: 'Krishna Book for Children',
    author: 'other',
    category: 'children',
    description: 'Beautifully illustrated stories of Krishna\'s pastimes adapted for children with colorful pictures.',
    language: 'english',
    formats: ['hardcover'],
    coverImage: 'https://res.cloudinary.com/iskcon/image/upload/books/krishna-children.jpg',
    pages: 150,
    publishYear: 2010,
    isbn: '978-8189574055',
    price: 250,
    currency: 'INR',
    status: 'available',
    isFeatured: true,
    isBestseller: true,
    tags: ['children', 'krishna', 'stories', 'illustrated'],
    slug: 'krishna-book-for-children',
  },

  // Cooking
  {
    title: 'The Hare Krishna Book of Vegetarian Cooking',
    author: 'other',
    category: 'cooking',
    description: 'Over 130 delicious vegetarian recipes from the ISKCON tradition, sanctified through offering to Krishna.',
    language: 'english',
    formats: ['paperback'],
    coverImage: 'https://res.cloudinary.com/iskcon/image/upload/books/vegetarian-cooking.jpg',
    pages: 300,
    publishYear: 1984,
    isbn: '978-0892132140',
    price: 400,
    currency: 'INR',
    status: 'available',
    isFeatured: false,
    isBestseller: true,
    tags: ['cooking', 'vegetarian', 'prasadam', 'recipes'],
    slug: 'hare-krishna-vegetarian-cooking',
  },

  // Philosophy
  {
    title: 'Coming Back',
    author: 'other',
    category: 'philosophy',
    description: 'The science of reincarnation explained through Vedic wisdom and modern understanding.',
    language: 'english',
    formats: ['paperback', 'ebook'],
    coverImage: 'https://res.cloudinary.com/iskcon/image/upload/books/coming-back.jpg',
    pages: 200,
    publishYear: 1982,
    isbn: '978-0892132157',
    price: 150,
    currency: 'INR',
    status: 'available',
    isFeatured: false,
    isBestseller: false,
    tags: ['reincarnation', 'philosophy', 'vedic-wisdom', 'soul'],
    slug: 'coming-back-reincarnation',
  },

  // History
  {
    title: 'Srila Prabhupada-lilamrta',
    author: 'other',
    category: 'biography',
    description: 'The complete 7-volume biography of Srila Prabhupada by Satsvarupa dasa Goswami.',
    language: 'english',
    formats: ['hardcover'],
    coverImage: 'https://res.cloudinary.com/iskcon/image/upload/books/lilamrta.jpg',
    pages: 5000,
    publishYear: 1980,
    isbn: '978-0892132164',
    price: 8000,
    currency: 'INR',
    status: 'available',
    isFeatured: true,
    isBestseller: false,
    seriesName: 'Srila Prabhupada-lilamrta',
    totalInSeries: 7,
    tags: ['biography', 'prabhupada', 'history', 'iskcon'],
    slug: 'srila-prabhupada-lilamrta',
  },
];

// ======================
// SEEDER FUNCTIONS
// ======================

/**
 * @desc    Seed books
 * @returns Promise<void>
 */
export const seedBooks = async (): Promise<void> => {
  try {
    await info('Starting books seeder...');

    // Check if books already exist
    const existingBooks = await Book.countDocuments();

    if (existingBooks > 0) {
      await info(`Books already exist (${existingBooks} found). Skipping seed.`);
      return;
    }

    // Insert books
    const createdBooks = await Book.insertMany(books);

    await success(`✅ Successfully created ${createdBooks.length} books`);
    
    console.log('\n========================================');
    console.log('📚 BOOKS LIBRARY SEEDED');
    console.log('========================================');
    console.log(`Total Books: ${createdBooks.length}`);
    console.log(`By Srila Prabhupada: ${books.filter(b => b.author === 'srila_prabhupada').length}`);
    console.log(`By Bhakti Vikas Swami: ${books.filter(b => b.author === 'bhakti_vikas_swami').length}`);
    console.log(`By Others: ${books.filter(b => b.author === 'other').length}`);
    console.log(`Featured Books: ${books.filter(b => b.isFeatured).length}`);
    console.log(`Bestsellers: ${books.filter(b => b.isBestseller).length}`);
    console.log('========================================\n');

  } catch (err: any) {
    await error('Error seeding books', err);
    throw err;
  }
};

/**
 * @desc    Clear all books
 * @returns Promise<void>
 */
export const clearBooks = async (): Promise<void> => {
  try {
    await info('Clearing all books...');
    
    const result = await Book.deleteMany({});
    
    await success(`✅ Deleted ${result.deletedCount} books`);
  } catch (err: any) {
    await error('Error clearing books', err);
    throw err;
  }
};

/**
 * @desc    Re-seed books
 * @returns Promise<void>
 */
export const reseedBooks = async (): Promise<void> => {
  try {
    await info('Re-seeding books...');
    
    await clearBooks();
    await seedBooks();
    
    await success('✅ Books re-seeding completed');
  } catch (err: any) {
    await error('Error re-seeding books', err);
    throw err;
  }
};

/**
 * @desc    Add custom book
 * @param   bookData - Book data
 * @returns Promise<void>
 */
export const addBook = async (bookData: any): Promise<void> => {
  try {
    const book = await Book.create(bookData);
    await success(`✅ Added book: ${book.title}`);
  } catch (err: any) {
    await error('Error adding book', err);
    throw err;
  }
};

/**
 * @desc    Update book views (for testing)
 * @returns Promise<void>
 */
export const updateBookViews = async (): Promise<void> => {
  try {
    await info('Updating book views...');
    
    const allBooks = await Book.find();
    
    for (const book of allBooks) {
      // Random views between 100-1000
      book.viewCount = Math.floor(Math.random() * 900) + 100;
      
      // Random downloads between 50-500
      book.downloadCount = Math.floor(Math.random() * 450) + 50;
      
      // Random ratings
      const ratingCount = Math.floor(Math.random() * 50) + 10;
      const avgRating = (Math.random() * 2 + 3).toFixed(1); // 3.0 - 5.0
      
      book.ratings = {
        average: parseFloat(avgRating),
        count: ratingCount,
      };
      
      await book.save();
    }
    
    await success(`✅ Updated views for ${allBooks.length} books`);
  } catch (err: any) {
    await error('Error updating book views', err);
    throw err;
  }
};

// ======================
// EXPORT
// ======================

export default {
  seedBooks,
  clearBooks,
  reseedBooks,
  addBook,
  updateBookViews,
};

/**
 * USAGE:
 * 
 * Run seeder:
 *   npm run seed:books
 * 
 * Or import in seed script:
 *   import { seedBooks } from './seeders/booksSeeder';
 *   await seedBooks();
 * 
 * 
 * BOOKS SEEDED:
 * 
 * Srila Prabhupada (8 books):
 * 1. Bhagavad-gita As It Is
 * 2. Srimad Bhagavatam (Complete Set)
 * 3. Sri Caitanya Caritamrita (Complete Set)
 * 4. The Nectar of Devotion
 * 5. The Nectar of Instruction
 * 6. Krishna: The Supreme Personality of Godhead
 * 7. Science of Self-Realization
 * 8. Teachings of Lord Caitanya
 * 
 * Bhakti Vikas Swami (2 books):
 * 1. Brahmacarya in Krishna Consciousness
 * 2. On Speaking Strongly
 * 
 * Others (5 books):
 * 1. Krishna Book for Children
 * 2. Hare Krishna Vegetarian Cooking
 * 3. Coming Back (Reincarnation)
 * 4. Srila Prabhupada-lilamrta
 * 
 * 
 * CATEGORIES:
 * - Scriptural (3)
 * - Devotional (2)
 * - Philosophy (3)
 * - Biography (3)
 * - Children (1)
 * - Cooking (1)
 * - Self-Help (1)
 * - History (1)
 * 
 * 
 * FEATURED BOOKS:
 * - Bhagavad-gita As It Is
 * - Srimad Bhagavatam
 * - Sri Caitanya Caritamrita
 * - The Nectar of Devotion
 * - Krishna Book
 * - Brahmacarya in Krishna Consciousness
 * - Krishna Book for Children
 * - Srila Prabhupada-lilamrta
 * 
 * 
 * BESTSELLERS:
 * - Bhagavad-gita As It Is
 * - Srimad Bhagavatam
 * - Sri Caitanya Caritamrita
 * - Krishna Book
 * - Science of Self-Realization
 * - Brahmacarya in Krishna Consciousness
 * - Krishna Book for Children
 * - Hare Krishna Vegetarian Cooking
 * 
 * 
 * NOTE:
 * Cover images are placeholder URLs.
 * Replace with actual Cloudinary URLs after uploading images.
 */