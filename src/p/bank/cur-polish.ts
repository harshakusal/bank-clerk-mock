// Curated polish set: original Reading Comprehension passages, stable Banking Awareness concepts,
// and state GK for Uttar Pradesh, Bihar, Maharashtra and Rajasthan.
// Only stable, checkable facts are used; figures and office-holders that change often are left out on purpose.
// Format: [question, [correct option, ...distractors], explanation, difficulty (1 easy, 2 moderate, 3 hard)]
import type { CSet } from './cur-sci';

const P1 = 'Passage: "For centuries, farmers in dry parts of India dug small ponds and tanks to store rainwater for the months when no rain fell. As canals and borewells spread, many of these village tanks fell into disrepair, and groundwater levels in several districts began to fall. In recent years, some villages have revived the old tanks by clearing silt and repairing their walls. Supporters say the revived tanks recharge wells and give farmers a buffer in weak monsoons. Critics point out that a tank helps only if the community agrees on who maintains it and who may draw water from it; without such rules, the silt soon returns."';

const P2 = 'Passage: "When a student revises a chapter once and feels sure of it, the feeling can be misleading. Memory researchers have found that information reviewed at growing intervals, a method called spaced repetition, is remembered far longer than the same information crammed in a single sitting. Testing oneself, rather than simply rereading notes, strengthens memory further, because recalling an answer forces the mind to rebuild it. The catch is that spaced practice feels harder and slower, so many students abandon it for the comfort of rereading, even though rereading mostly creates a false sense of familiarity."';

const P3 = 'Passage: "Street vendors are often described as a problem for city traffic, yet for millions of households they are the most convenient source of fresh vegetables, snacks and cheap goods. They also give work to people who have few other options. Recognising this, the Street Vendors Act of 2014 asked cities to protect vendors from arbitrary eviction and to set up committees that include the vendors themselves. Implementation, however, has been uneven. In many towns, vendors still pay bribes to keep their spots, and vending zones are sometimes marked in places where few customers pass. A law on paper, the vendors say, is not the same as security on the street."';

export const CUR_POLISH: CSet[] = [
  // =========================================================================
  // 1. READING COMPREHENSION (12 items on 3 original passages)
  // =========================================================================
  { subject: 'english', topic: 'Reading Comprehension', sub: 'Passage inference & main idea', items: [
    [
      P1 + '\n\nWhat is the main idea of the passage?',
      ['Reviving old village tanks can help water security, but only if communities manage them properly', 'Canals and borewells should be banned in dry parts of India', 'Village tanks were never useful for storing rainwater', 'Groundwater levels rise whenever village tanks fall into disrepair'],
      'The passage explains that revived tanks recharge wells and buffer weak monsoons, then adds the critics\' point that this works only with agreed rules on maintenance and water use. Together these give the main idea.',
      2,
    ],
    [
      P1 + '\n\nAccording to the passage, why did many village tanks fall into disrepair?',
      ['Canals and borewells spread as alternative sources of water', 'Rainfall increased so tanks were no longer needed', 'Villages were legally ordered to close the tanks', 'The tanks were converted into farmland by the government'],
      'The second sentence links the spread of canals and borewells with many village tanks falling into disrepair.',
      2,
    ],
    [
      P1 + '\n\nWhich of the following is closest in meaning to the word "buffer" as used in the passage?',
      ['A reserve that protects against a shortage', 'A wall built to stop floods', 'A tax collected from farmers', 'A machine used to clear silt'],
      'A buffer is something kept in reserve to soften a shock. Here the stored tank water protects farmers when the monsoon is weak.',
      2,
    ],
    [
      P1 + '\n\nWhat do the critics in the passage suggest is necessary for a revived tank to keep helping?',
      ['Community agreement on maintenance and on who may draw water', 'Government ownership of every village tank', 'Replacing the tank with a deeper borewell', 'Allowing anyone to draw as much water as they like'],
      'The critics say a tank helps only if the community agrees on who maintains it and who may draw water; otherwise the silt soon returns.',
      3,
    ],
    [
      P2 + '\n\nWhat is the central message of the passage?',
      ['Spaced self-testing builds stronger memory than rereading, even though it feels harder', 'Students should revise each chapter only once before an exam', 'Rereading notes is the most reliable way to remember information', 'Memory cannot be improved by changing study habits'],
      'The passage contrasts spaced repetition and self-testing, which strengthen memory, with rereading, which mainly creates a false sense of familiarity.',
      2,
    ],
    [
      P2 + '\n\nWhy, according to the passage, does testing oneself strengthen memory more than rereading?',
      ['Recalling an answer forces the mind to rebuild it', 'Tests take less time than reading notes', 'Rereading removes information from long-term memory', 'Self-testing feels easier and more comfortable'],
      'The passage states that recalling an answer forces the mind to rebuild it, which strengthens memory further.',
      2,
    ],
    [
      P2 + '\n\nAs used in the passage, "crammed" most nearly means:',
      ['Studied hurriedly in a single sitting', 'Written down carefully', 'Forgotten completely', 'Shared with classmates'],
      'The passage contrasts information "crammed in a single sitting" with information reviewed at growing intervals, so crammed means studied hurriedly all at once.',
      1,
    ],
    [
      P2 + '\n\nWhat can be inferred about why many students prefer rereading?',
      ['It feels easier, even though it is less effective for long-term memory', 'It has been proved to give longer-lasting memory', 'Teachers forbid spaced repetition in most schools', 'It is the only method available to students without books'],
      'The passage says spaced practice feels harder and slower, so many students abandon it for the comfort of rereading, although rereading mostly creates false familiarity.',
      3,
    ],
    [
      P3 + '\n\nWhich of the following best describes the author\'s attitude towards street vendors?',
      ['Sympathetic, while noting that legal protection has not been fully implemented', 'Hostile, seeing vendors mainly as a traffic problem', 'Indifferent, treating vendors as unimportant to households', 'Celebratory, claiming vendors now enjoy complete security'],
      'The author highlights the vendors\' value to households and workers and points out that the 2014 law has been unevenly implemented, which shows sympathy combined with concern.',
      3,
    ],
    [
      P3 + '\n\nAccording to the passage, what did the Street Vendors Act of 2014 ask cities to do?',
      ['Protect vendors from arbitrary eviction and set up committees that include vendors', 'Remove all street vendors from city roads', 'Give every vendor a permanent shop free of cost', 'Ban the sale of fresh vegetables on streets'],
      'The passage says the Act asked cities to protect vendors from arbitrary eviction and to set up committees that include the vendors themselves.',
      2,
    ],
    [
      P3 + '\n\nWhat does the last sentence, "A law on paper ... is not the same as security on the street," suggest?',
      ['Passing a law does not guarantee that vendors are actually protected in practice', 'Laws should never be written down on paper', 'Street vendors do not want any legal protection', 'Security on the street is less important than a written law'],
      'The sentence follows examples of bribes and badly placed vending zones, so it means the written law has not translated into real protection.',
      3,
    ],
    [
      P3 + '\n\nThe word "arbitrary" in "arbitrary eviction" most nearly means:',
      ['Based on whim rather than fair rules', 'Carried out after a long court trial', 'Agreed to by the vendors themselves', 'Delayed for several years'],
      'Arbitrary means decided by personal choice or whim, not by a fixed rule or fair process.',
      2,
    ],
  ] },

  // =========================================================================
  // 2. BANKING AWARENESS (14 items: stable concepts and institutions)
  // =========================================================================
  { subject: 'banking', topic: 'Banking Awareness', sub: 'Banking concepts, instruments & institutions', items: [
    ['In India, currency notes of ₹2 and above are issued by the RBI, but the One Rupee note is issued by:', ['The Government of India', 'The Reserve Bank of India', 'The State Bank of India', 'NABARD'], 'The One Rupee note carries the signature of the Finance Secretary and is issued by the Government of India; all other notes are issued by the RBI.', 2],
    ['In international banking, a "Nostro" account is:', ['An account that a bank holds with a foreign bank in the foreign currency', 'An account that a foreign bank holds with an Indian bank in Indian rupees', 'A savings account opened only for minors', 'A loan account used only for farm credit'], 'Nostro means "ours": our account with you, held abroad in foreign currency. The opposite is a Vostro account, "your account with us".', 3],
    ['When a borrower charges movable assets such as stock or machinery to a bank as security but keeps possession of them, the charge is called:', ['Hypothecation', 'Pledge', 'Mortgage', 'Lien'], 'In hypothecation the borrower keeps possession (e.g., a vehicle loan). In a pledge the lender takes possession, and a mortgage is a charge on immovable property.', 3],
    ['The sale of insurance products through bank branches is known as:', ['Bancassurance', 'Reinsurance', 'Underwriting', 'Factoring'], 'Bancassurance combines "bank" and "assurance": banks act as distribution channels for insurers.', 1],
    ['A cheque that has two parallel lines drawn across its face is called a crossed cheque. Such a cheque:', ['Must be paid into a bank account and cannot be cashed at the counter', 'Can be cashed by anyone at the counter', 'Is automatically treated as a stale cheque', 'Can be used only for amounts below ₹1,000'], 'Crossing is an instruction to the paying bank to pay only through a bank account, which makes the cheque safer if lost.', 2],
    ['The Reserve Bank of India was nationalised and became fully owned by the Government of India on:', ['1 January 1949', '1 April 1935', '19 July 1969', '15 August 1947'], 'The RBI began operations on 1 April 1935 as a shareholders\' bank and was nationalised on 1 January 1949.', 2],
    ['The SARFAESI Act, 2002 allows banks and financial institutions to:', ['Recover dues on secured loans by enforcing the security without court intervention', 'Print currency notes during emergencies', 'Fix the repo rate independently of the RBI', 'Insure deposits of up to ₹5 lakh'], 'SARFAESI (Securitisation and Reconstruction of Financial Assets and Enforcement of Security Interest) lets secured creditors take possession of and sell secured assets of defaulting borrowers without going to court.', 3],
    ['Which type of bank licensed by the RBI can accept deposits but is not allowed to lend to the public?', ['Payments Bank', 'Small Finance Bank', 'Regional Rural Bank', 'Local Area Bank'], 'Payments banks can accept deposits (up to a prescribed limit per customer) and offer payments and remittance services, but they cannot lend or issue credit cards.', 2],
    ['A "letter of credit" issued by a bank is mainly used to:', ['Guarantee payment to a seller, often in trade, if the agreed documents and conditions are met', 'Allow a customer to withdraw cash beyond the account balance', 'Transfer ownership of shares between investors', 'Insure goods against fire and theft'], 'A letter of credit is a bank\'s undertaking to pay the beneficiary (usually an exporter) once the terms and documents stated in it are satisfied.', 2],
    ['A facility that lets a current account holder withdraw more money than the balance in the account, up to an agreed limit, is called:', ['Overdraft', 'Fixed deposit', 'Letter of credit', 'Demand draft'], 'An overdraft is a short-term credit facility on a current account; interest is charged only on the amount actually used.', 1],
    ['NABARD, the apex institution for agricultural and rural credit in India, was set up on the recommendation of which committee?', ['CRAFICARD (Committee to Review Arrangements for Institutional Credit for Agriculture and Rural Development), chaired by B. Sivaraman', 'Narasimham Committee on Financial System', 'Kelkar Committee on tax reforms', 'Urjit Patel Committee on monetary policy'], 'CRAFICARD, chaired by B. Sivaraman, recommended setting up NABARD, which came into being in 1982.', 3],
    ['The Business Correspondent (BC) model used by banks in India mainly aims to:', ['Deliver banking services in villages and remote areas through agents where branches are not viable', 'Sell shares of banks to foreign investors', 'Audit the accounts of cooperative banks', 'Set interest rates for home loans'], 'Business Correspondents are agents engaged by banks to provide services such as deposits, withdrawals and remittances in unbanked areas, supporting financial inclusion.', 2],
    ['In banking, a "wilful defaulter" is a borrower who:', ['Defaults despite having the capacity to repay, or diverts or siphons off the borrowed funds', 'Defaults only because of a natural disaster', 'Repays the loan before the due date', 'Has never taken any loan from a bank'], 'A wilful default involves deliberate non-payment despite the ability to pay, or diversion or siphoning of funds, or disposal of assets given as security without the lender\'s knowledge.', 3],
    ['Which of the following is a money market instrument with a maturity of up to one year?', ['Commercial Paper', 'Equity share', 'Debenture with a 10-year maturity', 'Government bond maturing in 30 years'], 'The money market deals in short-term funds (up to one year). Commercial Paper is an unsecured short-term promissory note; shares and long-term bonds belong to the capital market.', 2],
  ] },

  // =========================================================================
  // 3. UTTAR PRADESH GK (6 items)
  // =========================================================================
  { subject: 'gk', topic: 'Uttar Pradesh GK', sub: 'State GK', items: [
    ['The state flower of Uttar Pradesh is:', ['Palash (Butea monosperma)', 'Lotus', 'Marigold', 'Rohida'], 'Palash, also called the flame of the forest, is the state flower of Uttar Pradesh; the Ashoka tree is its state tree.', 2],
    ['The state tree of Uttar Pradesh is the:', ['Ashoka tree', 'Mango tree', 'Peepal tree', 'Khejri tree'], 'The Ashoka tree (Saraca asoca) is the state tree of Uttar Pradesh.', 2],
    ['Uttarakhand was carved out of Uttar Pradesh as a separate state in:', ['2000', '1956', '1971', '2014'], 'Uttarakhand (then named Uttaranchal) was formed on 9 November 2000. In the same year Jharkhand was carved out of Bihar and Chhattisgarh out of Madhya Pradesh.', 2],
    ['Fatehpur Sikri, the Mughal city near Agra, was founded by:', ['Akbar', 'Shah Jahan', 'Babur', 'Aurangzeb'], 'Akbar founded Fatehpur Sikri in the late 16th century and made it his capital for some years; it is a UNESCO World Heritage Site.', 2],
    ['Which river flows through Lucknow, the capital of Uttar Pradesh?', ['Gomti', 'Sarayu', 'Betwa', 'Chambal'], 'Lucknow lies on the banks of the Gomti, a tributary of the Ganga.', 1],
    ['Ayodhya, an important pilgrimage town of Uttar Pradesh, is situated on the banks of which river?', ['Sarayu (Ghaghara)', 'Yamuna', 'Gomti', 'Ken'], 'Ayodhya stands on the banks of the Sarayu, also known as the Ghaghara.', 2],
  ] },

  // =========================================================================
  // 4. BIHAR GK (6 items)
  // =========================================================================
  { subject: 'gk', topic: 'Bihar GK', sub: 'State GK', items: [
    ['The state animal of Bihar is the:', ['Gaur (Indian bison)', 'Tiger', 'Barasingha', 'One-horned rhinoceros'], 'The gaur (Bos gaurus) is the state animal of Bihar; the house sparrow is its state bird.', 2],
    ['The state flower of Bihar is the:', ['Marigold', 'Lotus', 'Palash', 'Rose'], 'The marigold (Tagetes) is the state flower of Bihar.', 2],
    ['The state tree of Bihar is the:', ['Peepal', 'Mango', 'Ashoka', 'Banyan'], 'The peepal (Ficus religiosa) is the state tree of Bihar; the mango is its state fruit.', 2],
    ['Bihar Day is celebrated every year on 22 March to mark:', ['The separation of Bihar from the Bengal Presidency in 1912', 'The separation of Jharkhand from Bihar in 2000', 'The formation of the state of Bihar in 1950', 'The Champaran Satyagraha of 1917'], 'On 22 March 1912 Bihar (then including present-day Jharkhand and Odisha) was made a separate province, carved out of the Bengal Presidency.', 2],
    ['Rajgir in Bihar, an ancient capital of Magadha, is also an important pilgrimage centre for followers of:', ['Buddhism and Jainism', 'Sikhism only', 'Christianity only', 'Zoroastrianism'], 'Rajgir is linked with both Buddha and Mahavira; Mahavira spent many rainy seasons there, and the first Buddhist council was held there.', 3],
    ['The famous Sonepur cattle fair in Bihar is held at the confluence of the Ganga and which river?', ['Gandak', 'Kosi', 'Son', 'Bagmati'], 'The Sonepur mela, one of Asia\'s largest cattle fairs, is held at Harihar Kshetra in Sonepur, where the Gandak meets the Ganga.', 3],
  ] },

  // =========================================================================
  // 5. MAHARASHTRA GK (6 items)
  // =========================================================================
  { subject: 'gk', topic: 'Maharashtra GK', sub: 'State GK', items: [
    ['The state bird of Maharashtra is the:', ['Yellow-footed green pigeon', 'Indian peafowl', 'House sparrow', 'Great Indian bustard'], 'The yellow-footed green pigeon (hariyal) is the state bird of Maharashtra.', 2],
    ['The state flower of Maharashtra is:', ['Jarul (Pride of India)', 'Lotus', 'Palash', 'Marigold'], 'Jarul (Lagerstroemia speciosa), also called Pride of India, is the state flower of Maharashtra.', 2],
    ['The state tree of Maharashtra is the:', ['Mango tree', 'Banyan tree', 'Teak tree', 'Neem tree'], 'The mango tree (Mangifera indica) is the state tree of Maharashtra.', 1],
    ['Chhatrapati Shivaji Maharaj was born in 1630 at which fort?', ['Shivneri', 'Raigad', 'Pratapgad', 'Sinhagad'], 'Shivaji was born at Shivneri fort near Junnar in Pune district; he was crowned at Raigad in 1674.', 2],
    ['The Elephanta Caves, a UNESCO World Heritage Site known for the Trimurti sculpture, are located:', ['On an island in Mumbai Harbour', 'In the Ajanta hills', 'Near Nashik on the Godavari', 'In Kolhapur city'], 'The Elephanta Caves are rock-cut Shaiva caves on Elephanta Island in Mumbai Harbour, inscribed by UNESCO in 1987.', 2],
    ['At the Battle of Pratapgad (1659), Shivaji defeated which general of the Bijapur Sultanate?', ['Afzal Khan', 'Shaista Khan', 'Mirza Raja Jai Singh', 'Diler Khan'], 'Shivaji killed Afzal Khan at Pratapgad in November 1659. Shaista Khan was later attacked by Shivaji at Pune in 1663.', 3],
  ] },

  // =========================================================================
  // 6. RAJASTHAN GK (6 items)
  // =========================================================================
  { subject: 'gk', topic: 'Rajasthan GK', sub: 'State GK', items: [
    ['The state animal of Rajasthan is the:', ['Chinkara (Indian gazelle)', 'Camel', 'Tiger', 'Blackbuck'], 'The chinkara is the state animal of Rajasthan; the camel is its state heritage animal.', 2],
    ['The state tree of Rajasthan is the:', ['Khejri', 'Rohida', 'Banyan', 'Ashoka'], 'The khejri (Prosopis cineraria) is the state tree of Rajasthan; the rohida is its state flower.', 2],
    ['The state flower of Rajasthan is:', ['Rohida', 'Palash', 'Lotus', 'Marigold'], 'Rohida (Tecomella undulata), sometimes called the desert teak, is the state flower of Rajasthan.', 2],
    ['The Khejarli sacrifice of 1730, in which Amrita Devi Bishnoi and others gave their lives to protect trees, took place in which princely state of Rajasthan?', ['Marwar (Jodhpur)', 'Mewar (Udaipur)', 'Amber (Jaipur)', 'Bikaner'], 'In 1730 villagers led by Amrita Devi Bishnoi of Khejarli, near Jodhpur in Marwar, clung to khejri trees to stop them being cut for the Maharaja\'s palace. It inspired the later Chipko movement.', 3],
    ['The Dilwara Jain temples, famous for their marble carvings, are located at:', ['Mount Abu', 'Ranakpur', 'Pushkar', 'Nathdwara'], 'The Dilwara temples on Mount Abu were built between the 11th and 13th centuries and are renowned for finely carved white marble.', 2],
    ['Which is the only major river of Rajasthan that flows west of the Aravalli range and drains into the Rann of Kutch?', ['Luni', 'Chambal', 'Banas', 'Mahi'], 'The Luni rises in the Aravallis near Ajmer and flows south-west into the Rann of Kutch; the Chambal, Banas and Mahi drain eastwards or southwards.', 3],
  ] },
];
