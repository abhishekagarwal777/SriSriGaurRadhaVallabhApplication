import mongoose from 'mongoose';
import Gita from '../models/Gita';
import { success, error, info } from '../utils/logger';

/**
 * Bhagavad Gita Seeder
 * Seeds all 18 chapters with metadata, themes, and sample verses
 */

// Gita Chapter Data with Themes
const gitaChapters = [
  {
    chapterNumber: 1,
    title: 'Arjuna Vishada Yoga',
    titleTranslation: 'The Yoga of Arjuna\'s Dejection',
    verseCount: 47,
    summary: 'Arjuna, overcome by compassion and confusion, refuses to fight against his relatives and teachers. This sets the stage for Krishna\'s teachings.',
    theme: 'confusion_doubt',
    keywords: ['arjuna', 'confusion', 'family', 'war', 'dejection', 'compassion'],
    practicalApplication: 'Dealing with moral dilemmas and difficult life decisions',
    lifeLesson: 'It is natural to feel confused when facing difficult choices, but clarity comes through proper guidance and understanding of dharma.',
  },
  {
    chapterNumber: 2,
    title: 'Sankhya Yoga',
    titleTranslation: 'The Yoga of Knowledge',
    verseCount: 72,
    summary: 'Krishna explains the immortality of the soul, the difference between body and soul, and introduces the concept of karma yoga - performing one\'s duty without attachment to results.',
    theme: 'knowledge_soul',
    keywords: ['soul', 'immortality', 'karma yoga', 'detachment', 'duty', 'wisdom'],
    practicalApplication: 'Understanding your true self beyond the physical body',
    lifeLesson: 'The soul is eternal and indestructible. Perform your duties without attachment to outcomes.',
    popularVerses: [
      {
        verseNumber: 47,
        sanskrit: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन। मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥',
        transliteration: 'karmaṇy-evādhikāras te mā phaleṣhu kadāchana, mā karma-phala-hetur bhūr mā te saṅgo \'stvakarmaṇi',
        translation: 'You have a right to perform your prescribed duty, but you are not entitled to the fruits of action. Never consider yourself the cause of the results of your activities, and never be attached to not doing your duty.',
        explanation: 'This famous verse teaches the principle of karma yoga - performing one\'s duty without attachment to results. Focus on the action, not the outcome.',
      },
    ],
  },
  {
    chapterNumber: 3,
    title: 'Karma Yoga',
    titleTranslation: 'The Yoga of Action',
    verseCount: 43,
    summary: 'Krishna elaborates on karma yoga and emphasizes the importance of performing one\'s prescribed duties selflessly, without desire for personal gain.',
    theme: 'action_duty',
    keywords: ['karma yoga', 'action', 'selfless service', 'duty', 'desire', 'sacrifice'],
    practicalApplication: 'Working without attachment to personal gain',
    lifeLesson: 'Perform your duties as an offering to God, not for selfish purposes.',
  },
  {
    chapterNumber: 4,
    title: 'Jnana Yoga',
    titleTranslation: 'The Yoga of Knowledge and Renunciation of Action',
    verseCount: 42,
    summary: 'Krishna describes the science of karma yoga, His divine incarnations, and the importance of approaching a bona fide spiritual master for transcendental knowledge.',
    theme: 'knowledge_soul',
    keywords: ['knowledge', 'incarnation', 'spiritual master', 'sacrifice', 'wisdom', 'reincarnation'],
    practicalApplication: 'Seeking knowledge from authentic spiritual sources',
    lifeLesson: 'True knowledge comes from surrendering to a genuine spiritual master who can guide you on the path to self-realization.',
  },
  {
    chapterNumber: 5,
    title: 'Karma Vairagya Yoga',
    titleTranslation: 'The Yoga of Renunciation',
    verseCount: 29,
    summary: 'Krishna explains the difference between karma yoga and sannyasa (renunciation), and how both lead to the same goal when performed correctly.',
    theme: 'renunciation_peace',
    keywords: ['renunciation', 'karma yoga', 'peace', 'detachment', 'equality', 'meditation'],
    practicalApplication: 'Finding peace through detachment while remaining engaged in work',
    lifeLesson: 'True renunciation is mental detachment from the fruits of action, not necessarily physical abandonment of responsibilities.',
  },
  {
    chapterNumber: 6,
    title: 'Dhyana Yoga',
    titleTranslation: 'The Yoga of Meditation',
    verseCount: 47,
    summary: 'Krishna describes the eightfold yoga system and the process of meditation to control the mind and attain self-realization.',
    theme: 'meditation_mind',
    keywords: ['meditation', 'mind control', 'yoga', 'self-realization', 'peace', 'discipline'],
    practicalApplication: 'Practical techniques for meditation and mind control',
    lifeLesson: 'A disciplined mind is the greatest friend, while an undisciplined mind is the worst enemy.',
  },
  {
    chapterNumber: 7,
    title: 'Jnana Vijnana Yoga',
    titleTranslation: 'The Yoga of Knowledge and Wisdom',
    verseCount: 30,
    summary: 'Krishna describes His divine nature, energies, and how everything emanates from Him. He explains the different types of worshippers.',
    theme: 'knowledge_soul',
    keywords: ['divine nature', 'material energy', 'spiritual energy', 'worship', 'devotion', 'maya'],
    practicalApplication: 'Understanding God\'s nature and developing devotional service',
    lifeLesson: 'Surrender to Krishna and recognize Him as the source of all existence.',
  },
  {
    chapterNumber: 8,
    title: 'Aksara Brahma Yoga',
    titleTranslation: 'The Yoga of the Imperishable Absolute',
    verseCount: 28,
    summary: 'Krishna explains the importance of remembering Him at the time of death and describes the path to attaining His supreme abode.',
    theme: 'devotion_god',
    keywords: ['death', 'remembrance', 'supreme abode', 'omkara', 'transmigration', 'meditation'],
    practicalApplication: 'Preparing for the moment of death through constant remembrance',
    lifeLesson: 'Whatever state of being one remembers at death, that state they will attain. Always remember Krishna.',
  },
  {
    chapterNumber: 9,
    title: 'Raja Vidya Yoga',
    titleTranslation: 'The Yoga of Royal Knowledge and Royal Secret',
    verseCount: 34,
    summary: 'Krishna reveals the most confidential knowledge - pure devotional service and how even a small amount of devotion can save one from great danger.',
    theme: 'devotion_god',
    keywords: ['devotion', 'confidential knowledge', 'worship', 'surrender', 'love', 'bhakti'],
    practicalApplication: 'Developing pure devotional service in daily life',
    lifeLesson: 'Whatever you do, make it an offering to Krishna. Even small acts of devotion are powerful.',
    popularVerses: [
      {
        verseNumber: 27,
        sanskrit: 'यत्करोषि यदश्नासि यज्जुहोषि ददासि यत्। यत्तपस्यसि कौन्तेय तत्कुरुष्व मदर्पणम्॥',
        transliteration: 'yat karoṣhi yad aśnāsi yaj juhoṣhi dadāsi yat, yat tapasyasi kaunteya tat kuruṣhva mad-arpaṇam',
        translation: 'Whatever you do, whatever you eat, whatever you offer in sacrifice, whatever you give away, and whatever austerities you perform - do that as an offering to Me.',
        explanation: 'This verse teaches how to make every action spiritual by offering it to Krishna. This is practical bhakti yoga for daily life.',
      },
    ],
  },
  {
    chapterNumber: 10,
    title: 'Vibhuti Yoga',
    titleTranslation: 'The Yoga of Divine Glories',
    verseCount: 42,
    summary: 'Krishna describes His various opulences and manifestations throughout creation, showing how He is present everywhere.',
    theme: 'devotion_god',
    keywords: ['opulence', 'manifestation', 'creation', 'glory', 'divine', 'omnipresence'],
    practicalApplication: 'Seeing Krishna in all aspects of life',
    lifeLesson: 'Krishna is present in everything that is beautiful, powerful, or glorious. Recognize His presence everywhere.',
  },
  {
    chapterNumber: 11,
    title: 'Visvarupa Darsana Yoga',
    titleTranslation: 'The Yoga of the Vision of the Universal Form',
    verseCount: 55,
    summary: 'Arjuna requests to see Krishna\'s universal form, and Krishna reveals His magnificent, awe-inspiring cosmic form containing all universes.',
    theme: 'devotion_god',
    keywords: ['universal form', 'vision', 'cosmic', 'awe', 'surrender', 'fear'],
    practicalApplication: 'Understanding Krishna\'s unlimited nature beyond our comprehension',
    lifeLesson: 'Krishna is unlimited and beyond our material perception. Devotional service is the best way to understand Him.',
  },
  {
    chapterNumber: 12,
    title: 'Bhakti Yoga',
    titleTranslation: 'The Yoga of Devotion',
    verseCount: 20,
    summary: 'Krishna describes the path of pure devotional service and the qualities of His dear devotees. He explains that bhakti yoga is the easiest and most direct path.',
    theme: 'devotion_god',
    keywords: ['devotion', 'bhakti', 'love', 'surrender', 'qualities', 'devotee'],
    practicalApplication: 'Developing the qualities of a pure devotee',
    lifeLesson: 'Pure devotional service to Krishna is the highest and most effective spiritual practice.',
  },
  {
    chapterNumber: 13,
    title: 'Ksetra Ksetrajna Vibhaga Yoga',
    titleTranslation: 'The Yoga of Distinction between Field and Knower of Field',
    verseCount: 35,
    summary: 'Krishna explains the difference between the body (field), the soul (knower of the field), and the Supersoul. He describes true knowledge.',
    theme: 'knowledge_soul',
    keywords: ['body', 'soul', 'supersoul', 'field', 'knowledge', 'consciousness'],
    practicalApplication: 'Understanding the difference between matter and spirit',
    lifeLesson: 'You are not the body but the eternal soul. The Supersoul accompanies you everywhere.',
  },
  {
    chapterNumber: 14,
    title: 'Gunatraya Vibhaga Yoga',
    titleTranslation: 'The Yoga of the Three Modes of Material Nature',
    verseCount: 27,
    summary: 'Krishna describes the three modes of material nature (goodness, passion, ignorance) and how they bind the soul. He explains how to transcend them.',
    theme: 'karma_life',
    keywords: ['modes', 'goodness', 'passion', 'ignorance', 'material nature', 'transcendence'],
    practicalApplication: 'Identifying and rising above the modes of nature in daily life',
    lifeLesson: 'Understand how the three modes influence your thoughts and actions. Transcend them through devotion.',
  },
  {
    chapterNumber: 15,
    title: 'Purusottama Yoga',
    titleTranslation: 'The Yoga of the Supreme Person',
    verseCount: 20,
    summary: 'Krishna describes Himself as the Supreme Person, transcendental to both the material and spiritual realms. He explains the purpose of Vedic knowledge.',
    theme: 'devotion_god',
    keywords: ['supreme person', 'vedas', 'transcendental', 'tree of existence', 'liberation'],
    practicalApplication: 'Understanding Krishna as the ultimate goal of all knowledge',
    lifeLesson: 'Krishna is the Supreme Personality of Godhead, the goal of all Vedic literature.',
  },
  {
    chapterNumber: 16,
    title: 'Daivasura Sampad Vibhaga Yoga',
    titleTranslation: 'The Yoga of Divine and Demoniac Natures',
    verseCount: 24,
    summary: 'Krishna contrasts divine and demoniac qualities, describing the characteristics of each and their ultimate destinations.',
    theme: 'karma_life',
    keywords: ['divine qualities', 'demoniac qualities', 'character', 'destiny', 'morality', 'virtue'],
    practicalApplication: 'Cultivating divine qualities and avoiding demoniac tendencies',
    lifeLesson: 'Develop divine qualities like fearlessness, charity, and compassion. Avoid pride, anger, and arrogance.',
  },
  {
    chapterNumber: 17,
    title: 'Sraddhatraya Vibhaga Yoga',
    titleTranslation: 'The Yoga of Threefold Faith',
    verseCount: 28,
    summary: 'Krishna explains the three types of faith corresponding to the three modes of nature, and how faith influences worship, austerity, charity, and food.',
    theme: 'karma_life',
    keywords: ['faith', 'worship', 'austerity', 'charity', 'food', 'modes'],
    practicalApplication: 'Understanding how faith influences all aspects of life',
    lifeLesson: 'Your faith determines your character and destiny. Cultivate faith in the mode of goodness.',
  },
  {
    chapterNumber: 18,
    title: 'Moksa Sannyasa Yoga',
    titleTranslation: 'The Yoga of Liberation through Renunciation',
    verseCount: 78,
    summary: 'The concluding chapter where Krishna summarizes the entire Gita, clarifies renunciation, and gives the ultimate instruction - surrender unto Him completely.',
    theme: 'liberation_moksha',
    keywords: ['liberation', 'renunciation', 'surrender', 'conclusion', 'ultimate instruction', 'moksha'],
    practicalApplication: 'Complete surrender to Krishna as the ultimate goal',
    lifeLesson: 'Abandon all varieties of religion and just surrender unto Krishna. He will protect you from all sinful reactions.',
    popularVerses: [
      {
        verseNumber: 66,
        sanskrit: 'सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज। अहं त्वां सर्वपापेभ्यो मोक्षयिष्यामि मा शुचः॥',
        transliteration: 'sarva-dharmān parityajya mām ekaṁ śharaṇaṁ vraja, ahaṁ tvāṁ sarva-pāpebhyo mokṣhayiṣhyāmi mā śhuchaḥ',
        translation: 'Abandon all varieties of dharma and just surrender unto Me alone. I shall deliver you from all sinful reactions; do not fear.',
        explanation: 'This is considered the ultimate instruction of the Bhagavad Gita - complete surrender to Krishna with full faith that He will take care of everything.',
      },
    ],
  },
];

/**
 * Sample verses for each chapter (selected important verses)
 */
const sampleVerses = [
  // Chapter 2 - Famous verses
  {
    chapterNumber: 2,
    verseNumber: 20,
    sanskrit: 'न जायते म्रियते वा कदाचिन्नायं भूत्वा भविता वा न भूयः। अजो नित्यः शाश्वतोऽयं पुराणो न हन्यते हन्यमाने शरीरे॥',
    transliteration: 'na jāyate mriyate vā kadāchin nāyaṁ bhūtvā bhavitā vā na bhūyaḥ, ajo nityaḥ śhāśhvato \'yaṁ purāṇo na hanyate hanyamāne śharīre',
    translation: 'For the soul there is never birth nor death. Having once come into existence, it never ceases to be. It is unborn, eternal, ever-existing, and primeval. It is not slain when the body is slain.',
    explanation: 'This fundamental verse explains the eternal nature of the soul. The soul is never born and never dies; only the body undergoes birth and death.',
  },
  {
    chapterNumber: 2,
    verseNumber: 62,
    sanskrit: 'ध्यायतो विषयान्पुंसः सङ्गस्तेषूपजायते। सङ्गात्सञ्जायते कामः कामात्क्रोधोऽभिजायते॥',
    transliteration: 'dhyāyato viṣhayān puṁsaḥ saṅgas teṣhūpajāyate, saṅgāt sañjāyate kāmaḥ kāmāt krodho \'bhijāyate',
    translation: 'While contemplating the objects of the senses, a person develops attachment for them, and from attachment desire arises, and from desire anger arises.',
    explanation: 'This verse describes the downward progression from contemplation to attachment to desire to anger, warning us about the dangers of uncontrolled senses.',
  },
  // Chapter 6 - Meditation
  {
    chapterNumber: 6,
    verseNumber: 5,
    sanskrit: 'उद्धरेदात्मनात्मानं नात्मानमवसादयेत्। आत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः॥',
    transliteration: 'uddhared ātmanātmānaṁ nātmānam avasādayet, ātmaiva hyātmano bandhur ātmaiva ripur ātmanaḥ',
    translation: 'One must deliver oneself with the help of one\'s mind, and not degrade oneself. The mind is the friend of the conditioned soul, and its enemy as well.',
    explanation: 'This verse emphasizes self-responsibility and the dual nature of the mind - it can be your best friend or worst enemy depending on how you control it.',
  },
  // Chapter 9 - Devotion
  {
    chapterNumber: 9,
    verseNumber: 26,
    sanskrit: 'पत्रं पुष्पं फलं तोयं यो मे भक्त्या प्रयच्छति। तदहं भक्त्युपहृतमश्नामि प्रयतात्मनः॥',
    transliteration: 'patraṁ puṣhpaṁ phalaṁ toyaṁ yo me bhaktyā prayachchhati, tad ahaṁ bhaktyupahṛitam aśhnāmi prayatātmanaḥ',
    translation: 'If one offers Me with love and devotion a leaf, a flower, fruit, or water, I will accept it.',
    explanation: 'This beautiful verse shows that Krishna accepts even the simplest offering when given with devotion. It\'s the love behind the offering that matters.',
  },
];

/**
 * Seed Bhagavad Gita chapters
 */
export const seedGita = async (): Promise<void> => {
  try {
    await info('Starting Bhagavad Gita seeding...');

    // Clear existing data
    const existingCount = await Gita.countDocuments();
    if (existingCount > 0) {
      await info(`Found ${existingCount} existing chapters. Clearing...`);
      await Gita.deleteMany({});
      await success('Existing chapters cleared');
    }

    // Prepare chapters with verses
    const chaptersToInsert = gitaChapters.map((chapter) => {
      // Find sample verses for this chapter
      const chapterVerses = sampleVerses.filter(
        (verse) => verse.chapterNumber === chapter.chapterNumber
      );

      // Add popular verses from chapter definition
      if (chapter.popularVerses) {
        chapterVerses.push(...chapter.popularVerses.map(v => ({
          chapterNumber: chapter.chapterNumber,
          ...v,
        })));
      }

      return {
        ...chapter,
        verses: chapterVerses.map((verse) => ({
          verseNumber: verse.verseNumber,
          sanskrit: verse.sanskrit,
          transliteration: verse.transliteration,
          translation: verse.translation,
          explanation: verse.explanation,
        })),
      };
    });

    // Insert all chapters
    await Gita.insertMany(chaptersToInsert);

    await success(
      `✅ Successfully seeded ${chaptersToInsert.length} Bhagavad Gita chapters with ${sampleVerses.length} sample verses`
    );

    // Log summary
    await info('\n📖 Bhagavad Gita Summary:');
    await info(`Total Chapters: 18`);
    await info(`Total Verses: 700 (sample verses seeded: ${sampleVerses.length})`);
    await info(`Themes: Knowledge, Action, Devotion, Meditation, Liberation`);
    await info(`Main Teaching: Surrender to Krishna and perform your duty without attachment\n`);

  } catch (err) {
    await error('Failed to seed Bhagavad Gita', err as Error);
    throw err;
  }
};

/**
 * Clear Bhagavad Gita data
 */
export const clearGita = async (): Promise<void> => {
  try {
    await info('Clearing Bhagavad Gita data...');
    await Gita.deleteMany({});
    await success('Bhagavad Gita data cleared successfully');
  } catch (err) {
    await error('Failed to clear Bhagavad Gita data', err as Error);
    throw err;
  }
};

// Export for use in main seeder
export default seedGita;