import { type GenDef, type RNG, mcq, pick, shuffle } from '../core';

interface FT { subject: string; topic: string; sub: string; d: 1 | 2 | 3; rows: [string, string][]; fwd: string; rev?: string; note?: string; tip?: string }
// fwd/rev templates use {k} and {v}
const T = (subject: string, topic: string, sub: string, d: 1 | 2 | 3, fwd: string, rev: string | undefined, rows: string, tip?: string): FT =>
  ({ subject, topic, sub, d, fwd, rev, tip, rows: rows.trim().split('\n').map((l) => l.split('|').map((x) => x.trim()) as [string, string]) });

export const TABLES: FT[] = [
  // ---------------- Static GK ----------------
  T('gk', 'Static GK', 'States & capitals', 1, 'What is the capital of {k}?', '{v} is the capital of which state?', `
Andhra Pradesh|Amaravati
Arunachal Pradesh|Itanagar
Assam|Dispur
Bihar|Patna
Chhattisgarh|Raipur
Goa|Panaji
Gujarat|Gandhinagar
Haryana|Chandigarh
Punjab|Chandigarh
Himachal Pradesh|Shimla
Jharkhand|Ranchi
Karnataka|Bengaluru
Kerala|Thiruvananthapuram
Madhya Pradesh|Bhopal
Maharashtra|Mumbai
Manipur|Imphal
Meghalaya|Shillong
Mizoram|Aizawl
Nagaland|Kohima
Odisha|Bhubaneswar
Rajasthan|Jaipur
Sikkim|Gangtok
Tamil Nadu|Chennai
Telangana|Hyderabad
Tripura|Agartala
Uttar Pradesh|Lucknow
Uttarakhand|Dehradun
West Bengal|Kolkata`),
  T('gk', 'Static GK', 'Countries & currencies', 1, 'What is the currency of {k}?', undefined, `
Japan|Yen
China|Renminbi (Yuan)
United Kingdom|Pound sterling
Russia|Rouble
Bangladesh|Taka
Nepal|Nepalese rupee
Bhutan|Ngultrum
Sri Lanka|Sri Lankan rupee
Myanmar|Kyat
Thailand|Baht
Malaysia|Ringgit
Indonesia|Rupiah
South Korea|Won
Vietnam|Dong
Saudi Arabia|Riyal
UAE|Dirham
South Africa|Rand
Brazil|Real
Mexico|Mexican peso
Switzerland|Swiss franc
Germany|Euro
Afghanistan|Afghani
Turkey|Lira
Israel|Shekel
Poland|Zloty`, 'Asian neighbours are favourite exam picks: Taka, Ngultrum, Kyat, Afghani.'),
  T('gk', 'Static GK', 'Countries & capitals', 1, 'What is the capital of {k}?', '{v} is the capital of which country?', `
Australia|Canberra
Canada|Ottawa
Brazil|Brasília
Turkey|Ankara
Nigeria|Abuja
Myanmar|Naypyidaw
Sri Lanka|Sri Jayawardenepura Kotte
Pakistan|Islamabad
Bhutan|Thimphu
Nepal|Kathmandu
Bangladesh|Dhaka
Afghanistan|Kabul
Egypt|Cairo
Kenya|Nairobi
Argentina|Buenos Aires
Switzerland|Bern
New Zealand|Wellington
South Korea|Seoul
Indonesia|Jakarta
Philippines|Manila
Maldives|Malé
Iran|Tehran
Ukraine|Kyiv`),
  T('gk', 'Art & Culture', 'Dances & states', 1, '{k} is a classical/folk dance of which state?', undefined, `
Kathakali|Kerala
Mohiniyattam|Kerala
Bharatanatyam|Tamil Nadu
Kuchipudi|Andhra Pradesh
Odissi|Odisha
Manipuri|Manipur
Sattriya|Assam
Kathak|Uttar Pradesh
Bihu|Assam
Garba|Gujarat
Ghoomar|Rajasthan
Bhangra|Punjab
Lavani|Maharashtra
Yakshagana|Karnataka
Perini Shivatandavam|Telangana
Chhau|Jharkhand
Giddha|Punjab
Kalbelia|Rajasthan`, 'India has 8 classical dances recognised by the Sangeet Natak Akademi: Bharatanatyam, Kathak, Kathakali, Kuchipudi, Odissi, Manipuri, Mohiniyattam, Sattriya.'),
  T('gk', 'Geography', 'National parks', 2, 'In which state is {k} located?', undefined, `
Jim Corbett National Park|Uttarakhand
Kaziranga National Park|Assam
Gir National Park|Gujarat
Ranthambore National Park|Rajasthan
Kanha National Park|Madhya Pradesh
Bandhavgarh National Park|Madhya Pradesh
Sundarbans National Park|West Bengal
Periyar National Park|Kerala
Bandipur National Park|Karnataka
Keibul Lamjao National Park|Manipur
Hemis National Park|Ladakh
Silent Valley National Park|Kerala
Manas National Park|Assam
Simlipal National Park|Odisha
Kasu Brahmananda Reddy National Park|Telangana
Papikonda National Park|Andhra Pradesh
Dachigam National Park|Jammu & Kashmir`, 'Keibul Lamjao is the only floating national park (on Loktak Lake). Gir is the last home of the Asiatic lion.'),
  T('gk', 'Geography', 'Dams & rivers', 2, '{k} is built on which river?', undefined, `
Bhakra Nangal Dam|Sutlej
Hirakud Dam|Mahanadi
Sardar Sarovar Dam|Narmada
Tehri Dam|Bhagirathi
Nagarjuna Sagar Dam|Krishna
Srisailam Dam|Krishna
Mettur Dam|Kaveri
Krishna Raja Sagara Dam|Kaveri
Koyna Dam|Koyna
Rihand Dam|Rihand
Idukki Dam|Periyar
Farakka Barrage|Ganga
Pong Dam|Beas
Ukai Dam|Tapi`, 'Hirakud is among the longest earthen dams in the world.'),
  T('gk', 'Geography', 'Mountain passes', 2, '{k} is located in which state/UT?', undefined, `
Shipki La|Himachal Pradesh
Rohtang Pass|Himachal Pradesh
Nathu La|Sikkim
Jelep La|Sikkim
Zoji La|Ladakh
Khardung La|Ladakh
Bomdi La|Arunachal Pradesh
Banihal Pass|Jammu & Kashmir
Lipulekh Pass|Uttarakhand
Palghat Gap|Kerala`),
  T('gk', 'Static GK', 'International organisations HQ', 2, 'Where is the headquarters of {k}?', undefined, `
World Health Organization (WHO)|Geneva
UNESCO|Paris
International Monetary Fund (IMF)|Washington, D.C.
World Bank|Washington, D.C.
World Trade Organization (WTO)|Geneva
UNICEF|New York
Food and Agriculture Organization (FAO)|Rome
International Labour Organization (ILO)|Geneva
International Atomic Energy Agency (IAEA)|Vienna
NATO|Brussels
ASEAN Secretariat|Jakarta
SAARC Secretariat|Kathmandu
OPEC|Vienna
International Court of Justice|The Hague
Asian Development Bank (ADB)|Manila
New Development Bank (BRICS)|Shanghai
Asian Infrastructure Investment Bank (AIIB)|Beijing
Interpol|Lyon`, 'Geneva hosts many UN agencies: WHO, WTO, ILO, UNHCR.'),
  T('gk', 'Static GK', 'Books & authors', 2, 'Who wrote "{k}"?', undefined, `
Gitanjali|Rabindranath Tagore
The Discovery of India|Jawaharlal Nehru
Wings of Fire|A. P. J. Abdul Kalam
Godan|Munshi Premchand
Arthashastra|Kautilya (Chanakya)
The Guide|R. K. Narayan
Midnight's Children|Salman Rushdie
The God of Small Things|Arundhati Roy
Anandamath|Bankim Chandra Chattopadhyay
India Wins Freedom|Maulana Abul Kalam Azad
The Story of My Experiments with Truth|Mahatma Gandhi
Train to Pakistan|Khushwant Singh
The White Tiger|Aravind Adiga
Abhijnanashakuntalam|Kalidasa
Ramcharitmanas|Tulsidas
Annihilation of Caste|B. R. Ambedkar
Poverty and Un-British Rule in India|Dadabhai Naoroji
Hind Swaraj|Mahatma Gandhi
Malgudi Days|R. K. Narayan`),
  T('gk', 'Science & Technology', 'Inventions & discoveries', 1, 'Who is credited with {k}?', undefined, `
inventing the telephone|Alexander Graham Bell
discovering penicillin|Alexander Fleming
discovering X-rays|Wilhelm Röntgen
discovering the electron|J. J. Thomson
discovering the neutron|James Chadwick
discovering radioactivity|Henri Becquerel
proposing the theory of relativity|Albert Einstein
the Raman effect|C. V. Raman
the periodic table (1869)|Dmitri Mendeleev
electromagnetic induction|Michael Faraday
the smallpox vaccine|Edward Jenner
the first polio vaccine (injected)|Jonas Salk
inventing dynamite|Alfred Nobel
inventing the World Wide Web|Tim Berners-Lee
the gold-foil experiment showing the atomic nucleus|Ernest Rutherford
the laws of planetary motion|Johannes Kepler
the three laws of motion|Isaac Newton
the improved steam engine|James Watt`),
  // ---------------- Polity ----------------
  T('gk', 'Indian Polity', 'Constitution articles', 2, 'Article {k} of the Indian Constitution deals with:', 'Which Article of the Indian Constitution deals with {v}?', `
14|Equality before law
15|Prohibition of discrimination on grounds of religion, race, caste, sex or place of birth
17|Abolition of untouchability
19|Protection of certain rights regarding freedom of speech, etc.
21|Protection of life and personal liberty
21A|Right to education
32|Right to constitutional remedies
44|Uniform civil code for citizens
51A|Fundamental duties
61|Procedure for impeachment of the President
72|Power of the President to grant pardons
76|Attorney General for India
110|Definition of Money Bills
112|Annual financial statement (Union Budget)
123|Power of the President to promulgate ordinances
148|Comptroller and Auditor General of India
280|Finance Commission
312|All-India Services
324|Election Commission
352|Proclamation of National Emergency
356|President's rule in States
360|Financial Emergency
368|Power of Parliament to amend the Constitution`, 'Dr B. R. Ambedkar called Article 32 the "heart and soul" of the Constitution.'),
  T('gk', 'Indian Polity', 'Schedules', 2, 'The {k} Schedule of the Constitution deals with:', 'Which Schedule of the Constitution deals with {v}?', `
First|Names of States and Union Territories
Third|Forms of oaths and affirmations
Seventh|Union, State and Concurrent Lists
Eighth|Recognised languages
Tenth|Anti-defection law
Eleventh|Powers of Panchayats
Twelfth|Powers of Municipalities
Fourth|Allocation of seats in the Rajya Sabha
Fifth|Administration of Scheduled Areas and Scheduled Tribes
Sixth|Tribal areas of Assam, Meghalaya, Tripura and Mizoram`),
  T('gk', 'Indian Polity', 'Constitutional amendments', 3, 'The {k} Constitutional Amendment is known for:', 'Which Constitutional Amendment is known for {v}?', `
42nd (1976)|Adding "Socialist", "Secular" and "Integrity" to the Preamble
44th (1978)|Removing the Right to Property from Fundamental Rights
61st (1988)|Lowering the voting age from 21 to 18
73rd (1992)|Constitutional status for Panchayati Raj
74th (1992)|Constitutional status for urban local bodies
86th (2002)|Making elementary education a Fundamental Right (Article 21A)
101st (2016)|Introducing the Goods and Services Tax (GST)
103rd (2019)|10% reservation for economically weaker sections (EWS)
52nd (1985)|The anti-defection law (Tenth Schedule)
7th (1956)|Reorganisation of States on linguistic lines`),
  // ---------------- History ----------------
  T('gk', 'Indian History', 'Battles', 2, 'In which year was {k} fought?', undefined, `
the Battle of Plassey|1757
the Battle of Buxar|1764
the First Battle of Panipat|1526
the Second Battle of Panipat|1556
the Third Battle of Panipat|1761
the Battle of Haldighati|1576
the Battle of Talikota|1565
the First Battle of Tarain|1191
the Second Battle of Tarain|1192
the Battle of Khanwa|1527
the Battle of Wandiwash|1760`, 'Plassey (1757) and Buxar (1764) laid the foundation of British power in Bengal.'),
  T('gk', 'Indian History', 'Freedom struggle events', 1, 'In which year did {k} take place?', undefined, `
the Revolt (First War of Independence)|1857
the founding of the Indian National Congress|1885
the Partition of Bengal|1905
the Jallianwala Bagh massacre|1919
the launch of the Non-Cooperation Movement|1920
the Chauri Chaura incident|1922
the Purna Swaraj resolution at Lahore|1929
the Dandi (Salt) March|1930
the Quit India Movement|1942
India's independence|1947
the Constitution of India coming into force|1950`),
  T('gk', 'Indian History', 'Reformers & organisations', 2, 'Who founded {k}?', undefined, `
the Brahmo Samaj|Raja Ram Mohan Roy
the Arya Samaj|Swami Dayanand Saraswati
the Ramakrishna Mission|Swami Vivekananda
the Servants of India Society|Gopal Krishna Gokhale
the Satyashodhak Samaj|Jyotirao Phule
the Ghadar Party|Lala Har Dayal
the Forward Bloc|Subhas Chandra Bose
the Aligarh movement (MAO College)|Sir Syed Ahmed Khan
the Self-Respect Movement|E. V. Ramasamy (Periyar)
the Indian National Army's revival (Azad Hind Fauj, 1943)|Subhas Chandra Bose`),
  // ---------------- Economy & Banking ----------------
  T('banking', 'Banking Awareness', 'Bank headquarters', 1, 'Where is the headquarters of {k}?', undefined, `
State Bank of India|Mumbai
Punjab National Bank|New Delhi
Bank of Baroda|Vadodara
Canara Bank|Bengaluru
Union Bank of India|Mumbai
Indian Bank|Chennai
Bank of India|Mumbai
Indian Overseas Bank|Chennai
UCO Bank|Kolkata
Bank of Maharashtra|Pune
Punjab & Sind Bank|New Delhi
Central Bank of India|Mumbai
HDFC Bank|Mumbai
ICICI Bank|Mumbai
Federal Bank|Aluva
South Indian Bank|Thrissur
Karur Vysya Bank|Karur
NABARD|Mumbai
SIDBI|Lucknow
EXIM Bank|Mumbai
NPCI|Mumbai`),
  T('banking', 'Banking Awareness', 'Banking terms', 2, 'In banking, what does "{k}" refer to?', undefined, `
CRR|Share of deposits banks must keep with the RBI as cash
SLR|Share of deposits banks must keep in liquid assets like gold and government securities
Repo rate|Rate at which the RBI lends short-term money to banks against securities
Reverse repo rate|Rate at which the RBI borrows money from banks
Bank rate|Rate at which the RBI lends long-term funds to banks without collateral
NPA|A loan whose interest or principal is overdue for more than 90 days
KYC|Process of verifying a customer's identity and address
RTGS|Real-time gross settlement for high-value transfers (minimum ₹2 lakh)
NEFT|Electronic funds transfer settled in half-hourly batches
IMPS|Instant 24×7 interbank transfer via mobile/internet banking
UPI|NPCI's instant payment system linking bank accounts to a mobile app
CASA|Current Account and Savings Account deposits
MSF|Emergency overnight borrowing window for banks from the RBI
IFSC|11-character code identifying a bank branch for electronic transfers
MICR|Magnetic ink code on cheques used for cheque processing`, 'Remember: CRR is cash with RBI (earns nothing); SLR is held by the bank itself in liquid assets.'),
  T('banking', 'Banking Awareness', 'Establishment years', 2, 'In which year was {k} established/introduced?', undefined, `
the Reserve Bank of India|1935
NABARD|1982
SIDBI|1990
the first bank nationalisation (14 banks)|1969
the second bank nationalisation (6 banks)|1980
SEBI as a statutory body|1992
NITI Aayog (replacing the Planning Commission)|2015
GST|2017
the State Bank of India (from Imperial Bank)|1955
NPCI|2008`),
  T('banking', 'Insurance Awareness', 'Insurance companies & regulators', 2, 'Where is the headquarters of {k}?', undefined, `
Life Insurance Corporation of India (LIC)|Mumbai
The New India Assurance Co. (NIACL)|Mumbai
General Insurance Corporation of India (GIC Re)|Mumbai
United India Insurance|Chennai
National Insurance Company|Kolkata
The Oriental Insurance Company|New Delhi
IRDAI|Hyderabad`, 'IRDAI, the insurance regulator, is headquartered in Hyderabad.'),
  // ---------------- Biology ----------------
  T('biology', 'Human Health & Disease', 'Vitamins & deficiency', 1, 'Deficiency of {k} causes:', 'Which deficiency causes {v}?', `
Vitamin A|Night blindness
Vitamin B1 (thiamine)|Beriberi
Vitamin B3 (niacin)|Pellagra
Vitamin B12|Pernicious anaemia
Vitamin C|Scurvy
Vitamin D|Rickets
Vitamin K|Delayed blood clotting
Iodine|Goitre
Iron|Anaemia`),
  T('biology', 'Human Health & Disease', 'Diseases & pathogens', 1, '{k} is caused by:', undefined, `
Malaria|Protozoan (Plasmodium)
Tuberculosis|Bacterium (Mycobacterium tuberculosis)
Typhoid|Bacterium (Salmonella typhi)
Cholera|Bacterium (Vibrio cholerae)
Polio|Virus (poliovirus)
Measles|Virus
AIDS|Virus (HIV)
Ringworm|Fungus
Dengue|Virus (spread by Aedes mosquito)
Tetanus|Bacterium (Clostridium tetani)
Kala-azar|Protozoan (Leishmania)
Plague|Bacterium (Yersinia pestis)
Amoebiasis|Protozoan (Entamoeba histolytica)
Ascariasis|Roundworm (Ascaris)
Filariasis (elephantiasis)|Roundworm (Wuchereria)`),
  T('biology', 'Human Physiology', 'Hormones & glands', 2, '{k} is secreted by:', undefined, `
Insulin|β-cells of the pancreas (islets of Langerhans)
Glucagon|α-cells of the pancreas
Thyroxine|Thyroid gland
Adrenaline|Adrenal medulla
Cortisol|Adrenal cortex
Growth hormone|Anterior pituitary
Melatonin|Pineal gland
Parathormone|Parathyroid glands
Testosterone|Leydig cells of the testes
Thymosin|Thymus
Oxytocin|Posterior pituitary (made in the hypothalamus)`),
  T('biology', 'Cell Biology', 'Cell organelles', 1, 'Which function is carried out by the {k}?', 'Which organelle is responsible for {v}?', `
mitochondria|Aerobic respiration and ATP production
ribosomes|Protein synthesis
lysosomes|Intracellular digestion ("suicide bags")
Golgi apparatus|Packaging and secretion of materials
chloroplasts|Photosynthesis
smooth endoplasmic reticulum|Lipid and steroid synthesis
centrioles|Forming spindle fibres in animal cell division
nucleolus|Synthesis of ribosomal RNA`),
  T('biology', 'Plant Physiology', 'Plant hormones', 2, 'The main role of {k} is:', 'Which plant hormone is mainly responsible for {v}?', `
Auxin|Apical dominance and cell elongation
Gibberellin|Stem elongation and bolting
Cytokinin|Cell division and delaying leaf senescence
Abscisic acid|Stomatal closure and dormancy (stress hormone)
Ethylene|Fruit ripening`),
  T('biology', 'Biomolecules & Digestion', 'Enzymes & substrates', 2, 'The enzyme {k} acts on:', undefined, `
Salivary amylase|Starch
Pepsin|Proteins (in the stomach)
Trypsin|Proteins (in the small intestine)
Lipase|Fats
Lactase|Lactose
Maltase|Maltose
Sucrase|Sucrose
Rennin|Milk protein (casein)
Nuclease|Nucleic acids`),
  T('biology', 'Human Physiology', 'Body numbers', 1, '{k}?', undefined, `
How many bones are there in an adult human body|206
How many chambers does the human heart have|4
How many chromosomes are in a normal human body cell|46
How many permanent teeth does an adult have|32
What is the average lifespan of a red blood cell|About 120 days
What is normal human body temperature|About 37 °C
What is normal adult blood pressure|About 120/80 mm Hg
How many pairs of cranial nerves do humans have|12
How many pairs of spinal nerves do humans have|31`),
  // ---------------- Chemistry ----------------
  T('chemistry', 'Periodic Table', 'Symbols from Latin names', 1, 'What is the chemical symbol of {k}?', '{v} is the symbol of which element?', `
Sodium|Na
Potassium|K
Iron|Fe
Copper|Cu
Silver|Ag
Gold|Au
Lead|Pb
Mercury|Hg
Tin|Sn
Tungsten|W
Antimony|Sb`),
  T('chemistry', 'Everyday Chemistry', 'Common names & formulae', 1, 'What is the chemical formula of {k}?', '{v} is commonly known as:', `
Baking soda|NaHCO₃
Washing soda|Na₂CO₃·10H₂O
Common salt|NaCl
Quicklime|CaO
Slaked lime|Ca(OH)₂
Plaster of Paris|CaSO₄·½H₂O
Gypsum|CaSO₄·2H₂O
Bleaching powder|CaOCl₂
Laughing gas|N₂O
Marsh gas|CH₄
Blue vitriol|CuSO₄·5H₂O
Green vitriol|FeSO₄·7H₂O
Caustic soda|NaOH`),
  T('chemistry', 'Chemical Bonding', 'Shapes of molecules (VSEPR)', 2, 'What is the shape of {k}?', undefined, `
CH₄|Tetrahedral
NH₃|Trigonal pyramidal
H₂O|Bent (V-shaped)
CO₂|Linear
BF₃|Trigonal planar
PCl₅|Trigonal bipyramidal
SF₆|Octahedral
XeF₄|Square planar
SF₄|See-saw
ClF₃|T-shaped`),
  T('chemistry', 'Chemical Bonding', 'Hybridisation', 2, 'What is the hybridisation of the central atom in {k}?', undefined, `
CH₄|sp³
BF₃|sp²
BeCl₂|sp
PCl₅|sp³d
SF₆|sp³d²
C₂H₂ (each carbon)|sp
C₂H₄ (each carbon)|sp²
NH₃|sp³`),
  T('chemistry', 'Metallurgy', 'Ores', 2, '{k} is an ore of:', undefined, `
Bauxite|Aluminium
Haematite|Iron
Magnetite|Iron
Galena|Lead
Cinnabar|Mercury
Zinc blende|Zinc
Calamine|Zinc
Chalcopyrite|Copper
Pitchblende|Uranium
Cassiterite|Tin`),
  T('chemistry', 'Organic Chemistry', 'Functional groups', 1, 'In IUPAC naming, which suffix is used for {k}?', undefined, `
an alcohol (–OH)|-ol
an aldehyde (–CHO)|-al
a ketone (>C=O)|-one
a carboxylic acid (–COOH)|-oic acid
an amine (–NH₂)|-amine
an alkene (C=C)|-ene
an alkyne (C≡C)|-yne`),
  // ---------------- Physics ----------------
  T('physics', 'Units & Measurement', 'SI units', 1, 'What is the SI unit of {k}?', '{v} is the SI unit of:', `
force|Newton
energy|Joule
power|Watt
pressure|Pascal
electric charge|Coulomb
electric current|Ampere
potential difference|Volt
resistance|Ohm
capacitance|Farad
inductance|Henry
magnetic flux|Weber
magnetic field (flux density)|Tesla
frequency|Hertz
luminous intensity|Candela
amount of substance|Mole
temperature|Kelvin
radioactivity|Becquerel`),
  T('physics', 'Units & Measurement', 'Instruments', 1, 'A {k} is used to measure:', 'Which instrument measures {v}?', `
barometer|Atmospheric pressure
hygrometer|Relative humidity
ammeter|Electric current
voltmeter|Potential difference
anemometer|Wind speed
seismograph|Earthquake waves
lactometer|Purity of milk
hydrometer|Relative density of liquids
pyrometer|Very high temperatures
sphygmomanometer|Blood pressure
altimeter|Altitude
tachometer|Rotational speed (rpm)
odometer|Distance travelled by a vehicle`),
  T('physics', 'Units & Measurement', 'Dimensional formulae', 3, 'What is the dimensional formula of {k}?', undefined, `
force|[M L T⁻²]
work/energy|[M L² T⁻²]
power|[M L² T⁻³]
pressure|[M L⁻¹ T⁻²]
momentum|[M L T⁻¹]
impulse|[M L T⁻¹]
gravitational constant G|[M⁻¹ L³ T⁻²]
Planck's constant|[M L² T⁻¹]
surface tension|[M T⁻²]
coefficient of viscosity|[M L⁻¹ T⁻¹]`),
  // ---------------- Computers ----------------
  T('computer', 'Computer Awareness', 'Abbreviations', 1, 'What does {k} stand for?', undefined, `
RAM|Random Access Memory
ROM|Read Only Memory
CPU|Central Processing Unit
ALU|Arithmetic Logic Unit
BIOS|Basic Input/Output System
URL|Uniform Resource Locator
HTML|HyperText Markup Language
HTTP|HyperText Transfer Protocol
LAN|Local Area Network
WAN|Wide Area Network
VPN|Virtual Private Network
DBMS|Database Management System
SQL|Structured Query Language
GUI|Graphical User Interface
OCR|Optical Character Recognition
USB|Universal Serial Bus
PDF|Portable Document Format
ISP|Internet Service Provider
DNS|Domain Name System
SSD|Solid-State Drive
GPU|Graphics Processing Unit
ASCII|American Standard Code for Information Interchange`),
  T('computer', 'Computer Awareness', 'Keyboard shortcuts', 1, 'In most Windows applications, what does {k} do?', 'Which shortcut is used to {v}?', `
Ctrl + C|Copy
Ctrl + V|Paste
Ctrl + X|Cut
Ctrl + Z|Undo
Ctrl + Y|Redo
Ctrl + A|Select all
Ctrl + P|Print
Ctrl + S|Save
Ctrl + F|Find
Ctrl + B|Bold
Ctrl + I|Italic
Ctrl + U|Underline
Alt + F4|Close the active window
F5|Refresh / reload`),
  T('computer', 'Computer Awareness', 'Generations of computers', 2, 'The {k} generation of computers used:', undefined, `
first|Vacuum tubes
second|Transistors
third|Integrated circuits
fourth|Microprocessors (VLSI)
fifth|Artificial-intelligence-oriented ULSI technology`),
  T('cs', 'Computer Networks', 'Ports & protocols', 2, 'Which default port does {k} use?', 'Port {v} is the default for:', `
HTTP|80
HTTPS|443
FTP (control)|21
SSH|22
Telnet|23
SMTP|25
DNS|53
POP3|110
IMAP|143
MySQL|3306
RDP|3389`),
  T('cs', 'Computer Networks', 'OSI layers', 2, 'At which OSI layer does {k} operate?', undefined, `
HTTP|Application layer
FTP|Application layer
DNS|Application layer
TCP|Transport layer
UDP|Transport layer
IP|Network layer
ICMP|Network layer
a router|Network layer
a switch|Data link layer
Ethernet frames / MAC addressing|Data link layer
a hub|Physical layer`),
  T('cs', 'Algorithms & Complexity', 'Sorting complexities', 2, 'What is the worst-case time complexity of {k}?', undefined, `
Bubble sort|O(n²)
Insertion sort|O(n²)
Selection sort|O(n²)
Merge sort|O(n log n)
Quick sort|O(n²)
Heap sort|O(n log n)
Binary search|O(log n)
Linear search|O(n)
Counting sort (range k)|O(n + k)`, 'Quick sort averages O(n log n) but degrades to O(n²) with bad pivots (e.g. sorted input with first-element pivot).'),
];

/** English vocabulary: word | synonym | antonym */
export const VOCAB: [string, string, string][] = `
Abundant|Plentiful|Scarce
Benevolent|Kind|Cruel
Candid|Frank|Evasive
Diligent|Hardworking|Lazy
Eminent|Distinguished|Obscure
Frugal|Thrifty|Extravagant
Gregarious|Sociable|Reserved
Hostile|Unfriendly|Friendly
Immense|Huge|Tiny
Jubilant|Joyful|Sorrowful
Lucid|Clear|Confusing
Meticulous|Careful|Careless
Novice|Beginner|Expert
Obstinate|Stubborn|Flexible
Prudent|Wise|Foolish
Querulous|Complaining|Contented
Reluctant|Unwilling|Eager
Serene|Calm|Agitated
Tranquil|Peaceful|Turbulent
Ubiquitous|Omnipresent|Rare
Vivid|Bright|Dull
Wary|Cautious|Reckless
Zealous|Enthusiastic|Apathetic
Adversity|Hardship|Prosperity
Brevity|Conciseness|Verbosity
Cordial|Warm|Hostile
Deter|Discourage|Encourage
Elated|Overjoyed|Depressed
Feeble|Weak|Strong
Genuine|Authentic|Fake
Humble|Modest|Arrogant
Impartial|Fair|Biased
Lethargic|Sluggish|Energetic
Mitigate|Lessen|Aggravate
Notorious|Infamous|Reputed
Opulent|Wealthy|Poor
Placid|Calm|Excitable
Rigid|Stiff|Pliable
Scanty|Meagre|Ample
Tedious|Boring|Interesting
Valiant|Brave|Cowardly
Vindicate|Clear|Accuse
Wane|Decline|Wax
Ambiguous|Unclear|Explicit
Augment|Increase|Decrease
Concur|Agree|Disagree
Dearth|Scarcity|Abundance
Enormous|Gigantic|Minute
Fragile|Delicate|Sturdy
Gloomy|Dismal|Cheerful
Hasty|Hurried|Deliberate
Inevitable|Unavoidable|Avoidable
Jeopardy|Danger|Safety
Lenient|Tolerant|Strict
Morose|Sullen|Cheerful
Negligent|Careless|Careful
Obsolete|Outdated|Modern
Pristine|Untouched|Polluted
Rebuke|Reprimand|Praise
Sagacious|Shrewd|Foolish
Taciturn|Reticent|Talkative
Unanimous|United|Divided
Vacillate|Waver|Decide
Affluent|Rich|Impoverished
Belligerent|Aggressive|Peaceful
Cease|Stop|Begin
Docile|Obedient|Unruly
Exonerate|Acquit|Convict
Fervent|Passionate|Indifferent
Harmony|Accord|Discord
Innate|Inborn|Acquired
Laudable|Praiseworthy|Shameful
Malevolent|Spiteful|Benevolent
Nascent|Emerging|Mature
Ostentatious|Showy|Modest
Perpetual|Everlasting|Temporary
Resilient|Tough|Fragile
Spurious|Fake|Genuine
Trivial|Petty|Significant`.trim().split('\n').map((l) => l.split('|') as [string, string, string]);

export const IDIOMS: [string, string][] = `
A blessing in disguise|Something good that first seemed bad
Bite the bullet|Face a difficult situation bravely
Break the ice|Start a conversation in an awkward situation
Burn the midnight oil|Work late into the night
Call it a day|Stop working for the day
Cry over spilt milk|Regret something that cannot be undone
Hit the nail on the head|Describe exactly what is causing a problem
Let the cat out of the bag|Reveal a secret by mistake
Once in a blue moon|Very rarely
Under the weather|Feeling ill
A piece of cake|Something very easy
Beat around the bush|Avoid coming to the point
Cost an arm and a leg|Be very expensive
Spill the beans|Reveal secret information
The ball is in your court|It is your decision or turn now
Add fuel to the fire|Make a bad situation worse
At the eleventh hour|At the last possible moment
Bury the hatchet|Make peace
Cut corners|Do something poorly to save time or money
Get cold feet|Become nervous before a big step
Hit the sack|Go to bed
In hot water|In trouble
Keep one's fingers crossed|Hope for a good result
Miss the boat|Lose an opportunity
Pull someone's leg|Tease or joke with someone
Throw in the towel|Give up
Turn a deaf ear|Refuse to listen
A white elephant|A costly possession that is of little use
Achilles' heel|A weak point
Red-letter day|A memorable, important day
Bell the cat|Undertake a dangerous task
Feather in one's cap|An achievement to be proud of
Hand in glove|Working closely together (often secretly)
Leave no stone unturned|Try every possible way
By hook or by crook|By any means, fair or unfair`.trim().split('\n').map((l) => l.split('|') as [string, string]);

export const ONEWORD: [string, string][] = `
One who knows everything|Omniscient
One who is present everywhere|Omnipresent
One who can do anything|Omnipotent
A person who does not believe in God|Atheist
A person who loves mankind|Philanthropist
A person who hates mankind|Misanthrope
A speech made without preparation|Extempore
A list of items to be discussed at a meeting|Agenda
Fear of heights|Acrophobia
Fear of water|Hydrophobia
A person who walks in sleep|Somnambulist
Killing of one's own father|Patricide
A government by the people|Democracy
Rule by a few|Oligarchy
One who eats too much|Glutton
A place where bees are kept|Apiary
A place where birds are kept|Aviary
A place where fish are kept|Aquarium
Study of birds|Ornithology
Study of insects|Entomology
Study of the human mind|Psychology
A word that is the opposite in meaning|Antonym
A life history written by oneself|Autobiography
Something that cannot be read|Illegible
Something that cannot be corrected|Incorrigible
Something that cannot be avoided|Inevitable
One who is new to a profession|Novice
A medicine that counters poison|Antidote
One who retires from society to live alone|Hermit
A person who speaks many languages|Polyglot
Handwriting that is difficult to read|Illegible
A woman whose husband has died|Widow
Words written on a tomb|Epitaph
The art of beautiful handwriting|Calligraphy
Murder of a king|Regicide`.trim().split('\n').map((l) => l.split('|') as [string, string]);

export const SPELL: [string, string[]][] = [
  ['Accommodation', ['Accomodation', 'Acommodation', 'Accommadation']], ['Occurrence', ['Occurence', 'Ocurrence', 'Occurrance']], ['Necessary', ['Neccessary', 'Necesary', 'Neccesary']],
  ['Embarrass', ['Embarass', 'Embarras', 'Emberrass']], ['Conscientious', ['Consciencious', 'Conscientous', 'Concientious']], ['Millennium', ['Millenium', 'Milennium', 'Millenniun']],
  ['Recommend', ['Reccommend', 'Recomend', 'Reccomend']], ['Maintenance', ['Maintainance', 'Maintenence', 'Mantenance']], ['Privilege', ['Priviledge', 'Privelege', 'Privilage']],
  ['Separate', ['Seperate', 'Separete', 'Saparate']], ['Definitely', ['Definately', 'Definitly', 'Defenitely']], ['Questionnaire', ['Questionaire', 'Questionnair', 'Questionnere']],
  ['Entrepreneur', ['Entreprenuer', 'Enterpreneur', 'Entrepreneure']], ['Bureaucracy', ['Beauracracy', 'Bureaucrasy', 'Burocracy']], ['Committee', ['Commitee', 'Comittee', 'Committe']],
  ['Pronunciation', ['Pronounciation', 'Pronunciaton', 'Prononciation']], ['Guarantee', ['Gaurantee', 'Guarentee', 'Garantee']], ['Rhythm', ['Rythm', 'Rhythem', 'Rhytm']],
  ['Acquaintance', ['Aquaintance', 'Acquaintence', 'Acquintance']], ['Liaison', ['Liasion', 'Liason', 'Laison']], ['Exaggerate', ['Exagerate', 'Exaggarate', 'Exagerrate']],
  ['Hierarchy', ['Heirarchy', 'Hierarcy', 'Hiearchy']], ['Tomorrow', ['Tommorow', 'Tomorow', 'Tommorrow']], ['Achievement', ['Acheivement', 'Achievment', 'Acheivment']],
];


/** Natural-language explanations for generated fact-table questions, keyed by table sub-topic.
 *  Placeholders: {k} key, {v} value, {K} key with capital first letter, {lv} value with lower-case first letter.
 *  Only the explanation text is built here; questions, options and the random sequence are untouched. */
interface ExplainSpec { s?: string; more?: string; rows?: Record<string, string>; full?: Record<string, string> }
const EXPLAIN: Record<string, ExplainSpec> = {
  // ---------------- Static GK, art, geography, books, inventions ----------------
  'States & capitals': { s: '{v} is the capital of {k}.', rows: {
    'Andhra Pradesh': 'Amaravati, on the banks of the Krishna river, was chosen as the capital of Andhra Pradesh after Telangana was formed in 2014.',
    'Telangana': 'Hyderabad has been the capital of Telangana since the state was formed on 2 June 2014.',
    'Haryana': 'Chandigarh is a Union Territory and serves as the capital of both Haryana and Punjab.',
    'Punjab': 'Chandigarh is a Union Territory and serves as the capital of both Punjab and Haryana.',
    'Himachal Pradesh': 'Shimla was the summer capital of British India.',
    'West Bengal': 'Kolkata was the capital of British India until 1911.',
    'Bihar': 'Patna was known as Pataliputra in ancient times.',
    'Rajasthan': 'Jaipur is called the Pink City.',
    'Maharashtra': 'Mumbai is also known as the financial capital of India.',
    'Assam': 'Dispur is a part of Guwahati.',
    'Karnataka': 'Bengaluru was earlier spelt Bangalore.',
    'Tamil Nadu': 'Chennai was earlier called Madras.',
    'Uttar Pradesh': 'Lucknow is known as the City of Nawabs.',
    'Odisha': 'Bhubaneswar is known as the Temple City of India.',
  } },
  'Countries & currencies': { s: 'The currency of {k} is the {v}.', rows: {
    'Bhutan': 'The ngultrum is pegged to the Indian rupee.',
    'Bangladesh': 'Among India\'s neighbours, the taka (Bangladesh), ngultrum (Bhutan) and kyat (Myanmar) are frequent exam questions.',
    'Germany': 'Germany is part of the eurozone, so it uses the euro.',
    'Switzerland': 'Switzerland is not in the eurozone, so it keeps its own currency, the Swiss franc.',
    'Sri Lanka': 'Sri Lanka\'s currency is also called the rupee, but it is different from the Indian rupee.',
    'Myanmar': 'Myanmar was earlier known as Burma.',
  } },
  'Countries & capitals': { s: '{v} is the capital of {k}.', rows: {
    'Australia': 'Canberra is the capital of Australia, not Sydney.',
    'Canada': 'Ottawa is the capital of Canada, not Toronto.',
    'Brazil': 'Brasília is the capital of Brazil, not Rio de Janeiro.',
    'Turkey': 'Ankara is the capital of Turkey, not Istanbul.',
    'Nigeria': 'Abuja replaced Lagos as the capital of Nigeria.',
    'Myanmar': 'Naypyidaw replaced Yangon as the capital of Myanmar.',
    'Sri Lanka': 'Sri Jayawardenepura Kotte is the administrative capital, while Colombo is the commercial capital.',
    'Pakistan': 'Islamabad replaced Karachi as the capital of Pakistan.',
    'Switzerland': 'Bern is the capital of Switzerland, not Zurich or Geneva.',
    'New Zealand': 'Wellington is the capital of New Zealand, not Auckland.',
  } },
  'Dances & states': { s: '{k} is a dance form of {v}.', rows: {
    'Kuchipudi': 'Kuchipudi is one of the eight classical dances of India; it began in Kuchipudi village in Andhra Pradesh.',
    'Perini Shivatandavam': 'Perini Shivatandavam is a dance from Telangana performed in honour of Lord Shiva.',
    'Kathakali': 'Kathakali is a classical dance-drama of Kerala known for its colourful face make-up.',
    'Mohiniyattam': 'Mohiniyattam is a classical dance of Kerala.',
    'Bharatanatyam': 'Bharatanatyam is one of the oldest classical dance forms of India.',
    'Sattriya': 'Sattriya was introduced by the saint Srimanta Sankardev in Assam.',
    'Bihu': 'Bihu is performed during the Bihu festival of Assam.',
    'Garba': 'Garba is popular during the Navratri festival in Gujarat.',
    'Bhangra': 'Bhangra is a lively folk dance linked with the harvest season in Punjab.',
    'Kathak': 'Kathak is a classical dance of North India.',
  } },
  'National parks': { s: '{k} is located in {v}.', rows: {
    'Jim Corbett National Park': 'Jim Corbett, set up in 1936, was India\'s first national park.',
    'Kaziranga National Park': 'Kaziranga is famous for the one-horned rhinoceros and is a UNESCO World Heritage Site.',
    'Gir National Park': 'Gir is the last home of the Asiatic lion.',
    'Sundarbans National Park': 'The Sundarbans is famous for the Royal Bengal tiger and its mangrove forests.',
    'Keibul Lamjao National Park': 'Keibul Lamjao is the only floating national park in the world; it lies on Loktak Lake.',
    'Kasu Brahmananda Reddy National Park': 'It is located in the middle of Hyderabad, Telangana.',
    'Papikonda National Park': 'Papikonda National Park lies along the Godavari river in Andhra Pradesh.',
    'Hemis National Park': 'Hemis is the largest national park in India and is known for the snow leopard.',
    'Manas National Park': 'Manas is a UNESCO World Heritage Site and a tiger reserve.',
    'Periyar National Park': 'Periyar is famous for its elephants and a lake inside the park.',
  } },
  'Dams & rivers': { s: '{k} is built on the {v} river.', rows: {
    'Nagarjuna Sagar Dam': 'Nagarjuna Sagar, on the border of Telangana and Andhra Pradesh, is one of the largest masonry dams in the world.',
    'Srisailam Dam': 'The Srisailam dam is built across the Krishna river in the Nallamala hills.',
    'Hirakud Dam': 'Hirakud is one of the longest earthen dams in the world.',
    'Tehri Dam': 'Tehri is the highest dam in India.',
    'Sardar Sarovar Dam': 'Sardar Sarovar is a major dam of Gujarat on the Narmada.',
    'Bhakra Nangal Dam': 'Bhakra is one of the highest gravity dams in the world.',
    'Farakka Barrage': 'The Farakka Barrage diverts Ganga water towards the Hooghly river.',
    'Mettur Dam': 'Mettur Dam supplies water for irrigation in Tamil Nadu.',
  } },
  'Mountain passes': { s: '{k} is located in {v}.', rows: {
    'Nathu La': 'Nathu La connects Sikkim with Tibet.',
    'Jelep La': 'Jelep La connects Sikkim with Tibet and was part of the old trade route to Lhasa.',
    'Zoji La': 'Zoji La connects Srinagar with Ladakh.',
    'Rohtang Pass': 'Rohtang Pass connects the Kullu valley with Lahaul and Spiti.',
    'Shipki La': 'The Sutlej river enters India through Shipki La.',
    'Banihal Pass': 'Banihal Pass connects the Kashmir valley with the Jammu region.',
    'Lipulekh Pass': 'Lipulekh is a pass on the route to Kailash Mansarovar.',
    'Palghat Gap': 'Palghat Gap is a break in the Western Ghats between Kerala and Tamil Nadu.',
    'Bomdi La': 'Bomdi La connects Arunachal Pradesh with Tibet.',
    'Khardung La': 'Khardung La is one of the highest motorable passes in the world.',
  } },
  'International organisations HQ': { s: 'The headquarters of {k} is in {v}.', rows: {
    'World Health Organization (WHO)': 'Geneva also hosts the WTO and the ILO.',
    'SAARC Secretariat': 'SAARC is the South Asian Association for Regional Cooperation.',
    'ASEAN Secretariat': 'ASEAN is the Association of Southeast Asian Nations.',
    'International Court of Justice': 'The International Court of Justice is the main judicial organ of the United Nations.',
    'New Development Bank (BRICS)': 'The New Development Bank was set up by the BRICS countries.',
    'UNESCO': 'UNESCO works for education, science and culture.',
    'Interpol': 'Interpol helps police forces of different countries work together.',
  } },
  'Books & authors': { s: '"{k}" was written by {v}.', rows: {
    'Gitanjali': 'Rabindranath Tagore won the Nobel Prize in Literature in 1913, mainly for Gitanjali.',
    'Wings of Fire': 'Wings of Fire is the autobiography of A. P. J. Abdul Kalam.',
    'The Discovery of India': 'Jawaharlal Nehru wrote it while he was in Ahmednagar Fort prison.',
    'Anandamath': 'The national song Vande Mataram comes from the novel Anandamath.',
    'Poverty and Un-British Rule in India': 'In this book Dadabhai Naoroji explained the drain of wealth from India.',
    'The Story of My Experiments with Truth': 'This book is the autobiography of Mahatma Gandhi.',
    'Arthashastra': 'The Arthashastra is an ancient treatise on statecraft and economy.',
    'Godan': 'Godan is a famous Hindi novel about the life of peasants.',
  } },
  'Inventions & discoveries': { s: '{v} is credited with {k}.', rows: {
    'the Raman effect': 'C. V. Raman received the Nobel Prize in Physics in 1930 for the Raman effect.',
    'discovering penicillin': 'Penicillin was the first antibiotic.',
    'inventing the World Wide Web': 'Tim Berners-Lee invented the World Wide Web in 1989.',
    'inventing the telephone': 'Alexander Graham Bell patented the telephone in 1876.',
    'discovering X-rays': 'Wilhelm Röntgen received the first Nobel Prize in Physics, in 1901.',
    'the smallpox vaccine': 'Edward Jenner developed the first vaccine, against smallpox.',
    'the three laws of motion': 'Newton\'s laws of motion were published in his book Principia.',
    'discovering the electron': 'J. J. Thomson discovered the electron using cathode ray experiments.',
  } },
  // ---------------- Polity, history, economy & banking ----------------
  'Constitution articles': { s: 'Article {k} of the Indian Constitution deals with: {v}.', rows: {
    '32': 'Dr B. R. Ambedkar called Article 32 the "heart and soul" of the Constitution.',
    '21': 'The Supreme Court has read Article 21 widely, and it now includes the right to privacy.',
    '21A': 'Article 21A was added by the 86th Amendment in 2002.',
    '14': 'Articles 14 to 18 together give the Right to Equality.',
    '19': 'Article 19 gives six freedoms, including freedom of speech and expression.',
    '51A': 'Fundamental duties were added by the 42nd Amendment in 1976; there are now 11 duties.',
    '368': 'A constitutional amendment needs a special majority in Parliament.',
    '356': "President's rule is imposed when the constitutional machinery in a state fails.",
    '112': 'The Union Budget is presented to Parliament as the annual financial statement.',
    '324': 'The Election Commission conducts elections to Parliament, the state legislatures and the offices of President and Vice-President.',
    '280': 'The Finance Commission is set up by the President every five years.',
    '17': 'The practice of untouchability is an offence punishable by law.',
  } },
  'Schedules': { s: 'The {k} Schedule of the Constitution deals with: {v}.', more: 'The Constitution originally had 8 Schedules; it now has 12.', rows: {
    'Eighth': 'The Eighth Schedule originally had 14 languages; it now lists 22.',
    'Tenth': 'The anti-defection law was added by the 52nd Amendment in 1985.',
    'Seventh': 'The Seventh Schedule divides subjects among the Union, State and Concurrent Lists.',
    'Eleventh': 'The Eleventh Schedule was added by the 73rd Amendment in 1992.',
    'Twelfth': 'The Twelfth Schedule was added by the 74th Amendment in 1992.',
  } },
  'Constitutional amendments': { s: 'The {k} Constitutional Amendment is known for {lv}.', rows: {
    '42nd (1976)': 'The 42nd Amendment is often called the "Mini-Constitution" because of its many changes.',
    '44th (1978)': 'The Right to Property is now a legal right under Article 300A.',
    '73rd (1992)': 'The 73rd Amendment added Part IX and the Eleventh Schedule to the Constitution.',
    '74th (1992)': 'The 74th Amendment added Part IXA and the Twelfth Schedule to the Constitution.',
    '86th (2002)': 'It made free and compulsory education for children aged 6 to 14 a Fundamental Right.',
    '101st (2016)': 'GST came into force on 1 July 2017.',
    '61st (1988)': 'Because of this amendment, every Indian citizen aged 18 or above can vote.',
    '52nd (1985)': 'The anti-defection law decides when a legislator loses the seat for switching parties.',
    '7th (1956)': 'The States Reorganisation Act, 1956 redrew state boundaries mainly on the basis of language.',
    '103rd (2019)': 'The EWS quota applies to people who are not covered by existing reservations.',
  } },
  'Battles': { s: '{K} was fought in {v}.', rows: {
    'the Battle of Plassey': 'The British, led by Robert Clive, defeated Siraj-ud-Daulah, the Nawab of Bengal.',
    'the Battle of Buxar': 'The British defeated the combined forces of Mir Qasim, Shuja-ud-Daulah and Shah Alam II.',
    'the First Battle of Panipat': 'Babur defeated Ibrahim Lodi and laid the foundation of the Mughal Empire.',
    'the Second Battle of Panipat': "Akbar's army, led by Bairam Khan, defeated Hemu.",
    'the Third Battle of Panipat': 'Ahmad Shah Abdali defeated the Marathas.',
    'the Battle of Haldighati': 'Maharana Pratap of Mewar fought the Mughal army led by Man Singh.',
    'the Battle of Talikota': 'The combined Deccan sultanates defeated the Vijayanagara Empire.',
    'the First Battle of Tarain': 'Prithviraj Chauhan defeated Muhammad Ghori.',
    'the Second Battle of Tarain': 'Muhammad Ghori defeated Prithviraj Chauhan.',
    'the Battle of Khanwa': 'Babur defeated Rana Sanga of Mewar.',
    'the Battle of Wandiwash': 'The British defeated the French, ending French hopes in India.',
  } },
  'Freedom struggle events': { s: '{K} took place in {v}.', full: {
    'the founding of the Indian National Congress': 'The Indian National Congress was founded in {v}.',
    'the launch of the Non-Cooperation Movement': 'The Non-Cooperation Movement was launched in {v}.',
    "India's independence": 'India won independence in {v}.',
    'the Constitution of India coming into force': 'The Constitution of India came into force in {v}.',
  }, rows: {
    'the Revolt (First War of Independence)': 'The revolt began at Meerut in May 1857.',
    'the founding of the Indian National Congress': 'The first session was held in Bombay, and A. O. Hume played a key role in founding it.',
    'the Partition of Bengal': 'Lord Curzon announced the partition, which led to the Swadeshi movement.',
    'the Jallianwala Bagh massacre': 'The massacre took place in Amritsar on 13 April 1919.',
    'the launch of the Non-Cooperation Movement': 'Gandhi launched it after the Jallianwala Bagh massacre and in support of the Khilafat cause.',
    'the Chauri Chaura incident': 'After this incident, Gandhi called off the Non-Cooperation Movement.',
    'the Purna Swaraj resolution at Lahore': '26 January was chosen as Republic Day to remember the Purna Swaraj declaration.',
    'the Dandi (Salt) March': 'Gandhi started the march from Sabarmati Ashram on 12 March 1930.',
    'the Quit India Movement': 'The Quit India Movement was launched with the call "Do or Die".',
    "India's independence": 'India became independent on 15 August 1947.',
    'the Constitution of India coming into force': 'The Constitution came into force on 26 January 1950, which is celebrated as Republic Day.',
  } },
  'Reformers & organisations': { s: '{K} was founded by {v}.', full: {
    "the Indian National Army's revival (Azad Hind Fauj, 1943)": 'The Indian National Army (Azad Hind Fauj) was revived under {v} in 1943.',
    'the Aligarh movement (MAO College)': 'The Aligarh movement was started by {v}, who founded the Muhammadan Anglo-Oriental (MAO) College.',
  }, rows: {
    'the Brahmo Samaj': 'Raja Ram Mohan Roy founded the Brahmo Samaj in 1828.',
    'the Arya Samaj': 'Swami Dayanand Saraswati founded the Arya Samaj in 1875 and gave the call "Back to the Vedas".',
    'the Ramakrishna Mission': 'Swami Vivekananda founded the Ramakrishna Mission in 1897.',
    'the Servants of India Society': 'Gopal Krishna Gokhale founded the Servants of India Society in 1905.',
    'the Satyashodhak Samaj': 'Jyotirao Phule founded the Satyashodhak Samaj in 1873 to fight caste discrimination.',
    'the Forward Bloc': 'Subhas Chandra Bose founded the Forward Bloc in 1939.',
    'the Self-Respect Movement': 'Periyar started the Self-Respect Movement in Tamil Nadu.',
    'the Aligarh movement (MAO College)': 'The college later became Aligarh Muslim University.',
    "the Indian National Army's revival (Azad Hind Fauj, 1943)": 'In 1943 Subhas Chandra Bose took charge of the INA in Singapore.',
    'the Ghadar Party': 'The Ghadar Party was formed by Indians living abroad, mainly in North America.',
  } },
  'Bank headquarters': { s: 'The headquarters of {k} is in {v}.', rows: {
    'State Bank of India': 'The State Bank of India is the largest public sector bank in India.',
    'NABARD': 'NABARD provides credit for agriculture and rural development.',
    'SIDBI': 'SIDBI is the main financial institution for the development of small industries.',
    'NPCI': 'NPCI operates UPI, RuPay and other retail payment systems.',
    'Bank of Baroda': 'Bank of Baroda was founded in 1908 by Maharaja Sayajirao Gaekwad III.',
    'Indian Bank': 'Indian Bank and Indian Overseas Bank are both headquartered in Chennai.',
  } },
  'Banking terms': { s: 'In banking, {k} refers to: {v}.', rows: {
    'CRR': 'CRR is kept as cash with the RBI, and banks earn no interest on it.',
    'SLR': 'SLR is kept by the bank itself in liquid assets such as gold and government securities.',
    'Repo rate': 'When the repo rate rises, borrowing from the RBI becomes costlier for banks.',
    'Reverse repo rate': 'A higher reverse repo rate encourages banks to park more money with the RBI.',
    'NPA': 'NPA stands for non-performing asset.',
    'UPI': 'UPI was developed by the NPCI.',
    'RTGS': 'RTGS transfers are settled one by one in real time, unlike NEFT, which settles in batches.',
    'KYC': 'KYC stands for Know Your Customer.',
    'IFSC': 'IFSC stands for Indian Financial System Code.',
  } },
  'Establishment years': { s: '{K} was established in {v}.', full: {
    'the first bank nationalisation (14 banks)': 'The first bank nationalisation, covering 14 banks, took place in {v}.',
    'the second bank nationalisation (6 banks)': 'The second bank nationalisation, covering 6 banks, took place in {v}.',
    'SEBI as a statutory body': 'SEBI became a statutory body in {v}.',
    'NITI Aayog (replacing the Planning Commission)': 'NITI Aayog was set up in {v}, replacing the Planning Commission.',
    'GST': 'GST was introduced in {v}.',
    'the State Bank of India (from Imperial Bank)': 'The State Bank of India was formed from the Imperial Bank of India in {v}.',
  }, rows: {
    'the Reserve Bank of India': 'The RBI started its operations on 1 April 1935.',
    'GST': 'GST came into force on 1 July 2017.',
    'NITI Aayog (replacing the Planning Commission)': 'NITI Aayog stands for National Institution for Transforming India.',
    'the first bank nationalisation (14 banks)': '14 major commercial banks were nationalised in July 1969.',
    'the second bank nationalisation (6 banks)': '6 more commercial banks were nationalised in 1980.',
    'the State Bank of India (from Imperial Bank)': 'The Imperial Bank of India was renamed the State Bank of India in 1955.',
    'NABARD': 'NABARD was set up on the recommendation of the B. Sivaraman Committee.',
    'SEBI as a statutory body': 'SEBI was first set up in 1988 and became a statutory body in 1992.',
  } },
  'Insurance companies & regulators': { s: 'The headquarters of {k} is in {v}.', rows: {
    'IRDAI': 'IRDAI is the Insurance Regulatory and Development Authority of India, the regulator of the insurance sector.',
    'Life Insurance Corporation of India (LIC)': 'LIC was formed in 1956 when life insurance was nationalised.',
    'General Insurance Corporation of India (GIC Re)': 'GIC Re is the national reinsurance company of India.',
  } },
  // ---------------- Biology & chemistry ----------------
  'Vitamins & deficiency': { s: 'Deficiency of {k} causes {lv}.', rows: {
    'Vitamin A': 'Vitamin A is found in foods such as carrots and green leafy vegetables.',
    'Vitamin C': 'Vitamin C is found in citrus fruits such as oranges and lemons.',
    'Vitamin D': 'Vitamin D is made in the skin with the help of sunlight, and it helps the body absorb calcium.',
    'Vitamin K': 'Vitamin K is needed to make the proteins that clot blood.',
    'Iodine': 'Iodised salt helps prevent goitre.',
    'Iron': 'Iron is needed to make haemoglobin, the oxygen-carrying part of blood.',
    'Vitamin B1 (thiamine)': 'Beriberi affects the nerves and muscles.',
    'Vitamin B3 (niacin)': 'Pellagra causes skin problems, diarrhoea and other symptoms; niacin is also called vitamin B3.',
    'Vitamin B12': 'Vitamin B12 is needed to make healthy red blood cells.',
  } },
  'Diseases & pathogens': { s: '{k} is caused by a {lv}.', rows: {
    'Malaria': 'Malaria is spread by the bite of an infected female Anopheles mosquito.',
    'Dengue': 'Dengue is spread by the Aedes mosquito.',
    'Tuberculosis': 'Tuberculosis mainly affects the lungs.',
    'AIDS': 'HIV attacks the immune system, which makes the body weak against infections.',
    'Cholera': 'Cholera spreads through contaminated water and food.',
    'Typhoid': 'Typhoid spreads through contaminated food and water.',
    'Ringworm': 'Ringworm is a fungal infection of the skin, even though its name suggests a worm.',
    'Polio': 'Polio mainly affects children and can cause paralysis.',
    'Tetanus': 'Tetanus is often called lockjaw because it causes muscle stiffness.',
  } },
  'Hormones & glands': { s: '{k} is secreted by the {lv}.', full: {
    'Testosterone': 'Testosterone is secreted by the Leydig cells of the testes.',
  }, rows: {
    'Insulin': 'Insulin lowers the blood sugar level; too little insulin leads to diabetes mellitus.',
    'Glucagon': 'Glucagon raises the blood sugar level, the opposite of insulin.',
    'Thyroxine': 'Thyroxine controls the metabolic rate of the body and needs iodine to be made.',
    'Adrenaline': 'Adrenaline is called the emergency hormone because it prepares the body for fight or flight.',
    'Melatonin': 'Melatonin helps regulate sleep.',
    'Growth hormone': 'Too little growth hormone in childhood causes dwarfism, and too much causes gigantism.',
    'Parathormone': 'Parathormone controls the calcium level in the blood.',
    'Oxytocin': 'Oxytocin helps in childbirth and in the flow of milk.',
  } },
  'Cell organelles': { s: '{K} carry out {lv}.', full: {
    'Golgi apparatus': 'The Golgi apparatus carries out {lv}.',
    'smooth endoplasmic reticulum': 'The smooth endoplasmic reticulum carries out {lv}.',
    'nucleolus': 'The nucleolus carries out {lv}.',
    'centrioles': 'Centrioles form the spindle fibres during cell division in animal cells.',
  }, rows: {
    'mitochondria': 'Mitochondria are called the powerhouse of the cell because they produce ATP, the energy currency.',
    'ribosomes': 'Ribosomes are made of RNA and protein.',
    'lysosomes': 'Lysosomes are called suicide bags because their enzymes can digest the cell itself.',
    'chloroplasts': 'Chloroplasts contain chlorophyll, the green pigment that traps sunlight.',
    'Golgi apparatus': 'The Golgi apparatus was discovered by Camillo Golgi.',
    'nucleolus': 'The nucleolus is found inside the nucleus.',
  } },
  'Plant hormones': { s: 'The main role of {k} is {lv}.', rows: {
    'Ethylene': 'Ethylene is a gas and is used to ripen fruits.',
    'Abscisic acid': 'Abscisic acid is called the stress hormone of plants.',
    'Auxin': 'Auxin is mainly made at the tip of the shoot.',
    'Cytokinin': 'Cytokinins promote cell division, which is how they got their name.',
    'Gibberellin': 'Gibberellins were first found in a fungus that caused rice plants to grow unusually tall.',
  } },
  'Enzymes & substrates': { s: 'The enzyme {k} acts on {lv}.', rows: {
    'Salivary amylase': 'Salivary amylase, also called ptyalin, starts the digestion of starch in the mouth.',
    'Pepsin': 'Pepsin works in the acidic conditions of the stomach.',
    'Trypsin': 'Trypsin is released by the pancreas into the small intestine.',
    'Lipase': 'Lipase breaks fats into fatty acids and glycerol.',
    'Rennin': 'Rennin curdles milk, which helps digest milk protein.',
  } },
  'Body numbers': { full: {
    'How many bones are there in an adult human body': 'An adult human body has {v} bones. A newborn baby has about 300 bones, and some fuse together as the child grows.',
    'How many chambers does the human heart have': 'The human heart has {v} chambers: two atria and two ventricles.',
    'How many chromosomes are in a normal human body cell': 'A normal human body cell has {v} chromosomes, arranged in 23 pairs.',
    'How many permanent teeth does an adult have': 'An adult has {v} permanent teeth, including the wisdom teeth.',
    'What is the average lifespan of a red blood cell': 'The average lifespan of a red blood cell is {lv}. Old red blood cells are broken down in the spleen.',
    'What is normal human body temperature': 'Normal human body temperature is {lv}.',
    'What is normal adult blood pressure': 'Normal adult blood pressure is {lv}; the first number is the systolic pressure and the second is the diastolic pressure.',
    'How many pairs of cranial nerves do humans have': 'Humans have {v} pairs of cranial nerves, which come from the brain.',
    'How many pairs of spinal nerves do humans have': 'Humans have {v} pairs of spinal nerves, which come from the spinal cord.',
  } },
  'Symbols from Latin names': { s: 'The chemical symbol of {k} is {v}.', rows: {
    'Sodium': 'Na comes from the Latin name natrium.',
    'Potassium': 'K comes from the Latin name kalium.',
    'Iron': 'Fe comes from the Latin name ferrum.',
    'Copper': 'Cu comes from the Latin name cuprum.',
    'Silver': 'Ag comes from the Latin name argentum.',
    'Gold': 'Au comes from the Latin name aurum.',
    'Lead': 'Pb comes from the Latin name plumbum.',
    'Mercury': 'Hg comes from hydrargyrum, which means liquid silver.',
    'Tin': 'Sn comes from the Latin name stannum.',
    'Tungsten': 'W comes from wolfram, another name for tungsten.',
    'Antimony': 'Sb comes from the Latin name stibium.',
  } },
  'Common names & formulae': { s: 'The chemical formula of {k} is {v}.', rows: {
    'Baking soda': 'Baking soda is sodium hydrogen carbonate (sodium bicarbonate).',
    'Washing soda': 'Washing soda is sodium carbonate with 10 molecules of water of crystallisation.',
    'Common salt': 'Common salt is sodium chloride.',
    'Quicklime': 'Quicklime is calcium oxide; adding water to it gives slaked lime.',
    'Slaked lime': 'Slaked lime is calcium hydroxide.',
    'Plaster of Paris': 'Plaster of Paris is made by heating gypsum.',
    'Gypsum': 'Gypsum is calcium sulphate with 2 molecules of water.',
    'Bleaching powder': 'Bleaching powder is calcium oxychloride.',
    'Laughing gas': 'Laughing gas is nitrous oxide.',
    'Marsh gas': 'Marsh gas is methane.',
    'Blue vitriol': 'Blue vitriol is copper sulphate with 5 molecules of water.',
    'Green vitriol': 'Green vitriol is ferrous sulphate with 7 molecules of water.',
    'Caustic soda': 'Caustic soda is sodium hydroxide.',
  } },
  'Shapes of molecules (VSEPR)': { s: 'The shape of {k} is {lv}.', rows: {
    'H₂O': 'Water is bent because the oxygen atom has two lone pairs.',
    'NH₃': 'Ammonia is pyramidal because the nitrogen atom has one lone pair.',
    'CO₂': 'Carbon dioxide is linear because the central carbon atom has no lone pair.',
    'CH₄': 'In methane, the four bonds point to the corners of a tetrahedron, with bond angles of about 109.5°.',
    'BF₃': 'In BF₃, the three bonds lie in one plane with bond angles of 120°.',
    'SF₆': 'In SF₆, six fluorine atoms surround the central sulphur atom.',
  } },
  'Hybridisation': { s: 'The central atom in {k} is {v} hybridised.', rows: {
    'CH₄': 'With sp³ hybridisation, the molecule is tetrahedral.',
    'BF₃': 'With sp² hybridisation, the molecule is trigonal planar.',
    'BeCl₂': 'With sp hybridisation, the molecule is linear.',
    'PCl₅': 'With sp³d hybridisation, the molecule is trigonal bipyramidal.',
    'SF₆': 'With sp³d² hybridisation, the molecule is octahedral.',
    'NH₃': 'NH₃ is sp³ hybridised, but its shape is trigonal pyramidal because of the lone pair.',
    'C₂H₂ (each carbon)': 'Ethyne has a carbon-carbon triple bond and is linear.',
    'C₂H₄ (each carbon)': 'Ethene has a carbon-carbon double bond and is planar.',
  } },
  'Ores': { s: '{k} is an ore of {lv}.', rows: {
    'Bauxite': 'Bauxite is the main ore of aluminium.',
    'Haematite': 'Haematite is an oxide ore of iron.',
    'Magnetite': 'Magnetite is an iron ore that is magnetic.',
    'Galena': 'Galena is lead sulphide (PbS).',
    'Cinnabar': 'Cinnabar is mercury sulphide (HgS).',
    'Zinc blende': 'Zinc blende is zinc sulphide (ZnS).',
    'Calamine': 'Calamine is zinc carbonate (ZnCO₃).',
    'Chalcopyrite': 'Chalcopyrite is a copper iron sulphide and the main ore of copper.',
    'Pitchblende': 'Pitchblende is an ore of uranium.',
    'Cassiterite': 'Cassiterite is tin oxide (SnO₂).',
  } },
  'Functional groups': { s: 'In IUPAC naming, {k} is shown by the suffix {v}.', rows: {
    'an alcohol (–OH)': 'For example, ethanol is an alcohol.',
    'an aldehyde (–CHO)': 'For example, ethanal is an aldehyde.',
    'a ketone (>C=O)': 'For example, propanone is a ketone.',
    'a carboxylic acid (–COOH)': 'For example, ethanoic acid is a carboxylic acid.',
    'an amine (–NH₂)': 'For example, methanamine is an amine.',
    'an alkene (C=C)': 'For example, ethene is an alkene.',
    'an alkyne (C≡C)': 'For example, ethyne is an alkyne.',
  } },
  // ---------------- Physics, computers & computer science ----------------
  'SI units': { s: 'The SI unit of {k} is the {lv}.', rows: {
    'force': 'One newton is the force needed to give a mass of 1 kg an acceleration of 1 m/s².',
    'energy': 'The joule is also the SI unit of work.',
    'power': 'One watt is one joule of energy used per second.',
    'pressure': 'One pascal is a force of one newton acting on an area of one square metre.',
    'electric current': 'The ampere is one of the seven SI base units.',
    'temperature': 'The kelvin is the SI base unit of temperature.',
    'frequency': 'One hertz means one cycle per second.',
    'luminous intensity': 'The candela is one of the seven SI base units.',
    'amount of substance': 'The mole is one of the seven SI base units.',
    'electric charge': 'The coulomb is named after Charles-Augustin de Coulomb.',
    'resistance': 'The ohm is named after Georg Simon Ohm.',
  } },
  'Instruments': { s: '{kA} is used to measure {lv}.', rows: {
    'barometer': 'Changes in atmospheric pressure help in forecasting weather.',
    'sphygmomanometer': 'Blood pressure is written as systolic pressure over diastolic pressure, normally about 120/80 mm Hg.',
    'lactometer': 'A lactometer checks the purity of milk by measuring its density.',
    'seismograph': 'The readings of a seismograph are used to find the strength of an earthquake.',
    'anemometer': 'Anemometers are used at weather stations.',
    'altimeter': 'Altimeters are used in aircraft to show height above sea level.',
    'tachometer': 'Tachometers are fitted in vehicles to show engine speed.',
    'odometer': 'The odometer reading shows how far a vehicle has travelled.',
  } },
  'Dimensional formulae': { s: 'The dimensional formula of {k} is {v}.', rows: {
    'force': 'Force = mass × acceleration, so its dimensions are [M L T⁻²].',
    'work/energy': 'Work and energy have the same dimensional formula.',
    'momentum': 'Momentum and impulse have the same dimensional formula.',
    'impulse': 'Impulse equals the change in momentum, so both have the same dimensions.',
    'power': 'Power = work / time, so its dimensions are [M L² T⁻³].',
    'pressure': 'Pressure = force / area, so its dimensions are [M L⁻¹ T⁻²].',
    "Planck's constant": "Planck's constant has the same dimensions as angular momentum.",
  } },
  'Abbreviations': { s: '{k} stands for {v}.', rows: {
    'RAM': 'RAM is volatile memory: its data is lost when the power is switched off.',
    'ROM': 'ROM is non-volatile memory: it keeps its data even when the power is off.',
    'CPU': 'The CPU is often called the brain of the computer.',
    'ALU': 'The ALU is the part of the CPU that does arithmetic and logic operations.',
    'URL': 'A URL is the address of a web page.',
    'DNS': 'DNS converts domain names, such as website names, into IP addresses.',
    'HTML': 'HTML is used to create the structure of web pages.',
    'HTTP': 'HTTP is the protocol used to transfer web pages.',
    'LAN': 'A LAN connects computers in a small area, such as a building.',
    'WAN': 'A WAN connects computers over a large area, such as across cities or countries.',
    'USB': 'USB is used to connect devices such as pen drives, keyboards and mice.',
    'SSD': 'An SSD stores data on flash memory and is faster than a hard disk drive.',
  } },
  'Keyboard shortcuts': { s: '{k} is used to {lv}.', full: {
    'Ctrl + B': 'Ctrl + B is used to make the selected text bold.',
    'Ctrl + I': 'Ctrl + I is used to make the selected text italic.',
    'Ctrl + U': 'Ctrl + U is used to underline the selected text.',
  }, rows: {
    'Ctrl + Z': 'Undo reverses the last action.',
    'Ctrl + Y': 'Redo repeats an action that was undone.',
    'Ctrl + X': 'Cut removes the selected item and places it on the clipboard.',
    'Ctrl + C': 'Copy places a copy of the selected item on the clipboard.',
    'Ctrl + V': 'Paste inserts the contents of the clipboard.',
    'Alt + F4': 'Alt + F4 closes the active window.',
    'F5': 'F5 reloads the current page or window.',
  } },
  'Generations of computers': { s: 'The {k} generation of computers used {lv}.', rows: {
    'first': 'Vacuum tubes made first-generation computers large, hot and power-hungry.',
    'second': 'Transistors replaced vacuum tubes and made computers smaller and more reliable.',
    'third': 'Integrated circuits put many transistors on a single chip.',
    'fourth': 'Microprocessors made personal computers possible.',
    'fifth': 'The fifth generation focuses on artificial intelligence.',
  } },
  'Ports & protocols': { s: '{k} uses port {v} by default.', rows: {
    'HTTP': 'HTTPS, the secure version of HTTP, uses port 443.',
    'HTTPS': 'HTTPS protects web traffic by encrypting it with TLS.',
    'SSH': 'SSH is used for secure remote login.',
    'Telnet': 'Telnet is not secure because it sends data, including passwords, without encryption.',
    'SMTP': 'SMTP is used to send email.',
    'POP3': 'POP3 and IMAP are used to receive email.',
    'IMAP': 'IMAP keeps email on the server, so it can be read from many devices.',
    'DNS': 'DNS translates domain names into IP addresses.',
    'FTP (control)': 'FTP is used to transfer files between computers.',
  } },
  'OSI layers': { s: '{K} operates at the {lv}.', rows: {
    'a router': 'A router forwards packets using IP addresses.',
    'a switch': 'A switch forwards frames using MAC addresses.',
    'a hub': 'A hub simply repeats incoming signals to all its ports.',
    'TCP': 'TCP is connection-oriented and reliable.',
    'UDP': 'UDP is connectionless and fast, but it does not guarantee delivery.',
    'IP': 'IP handles addressing and routing of packets.',
    'HTTP': 'The application layer is the top layer, layer 7, of the OSI model.',
    'Ethernet frames / MAC addressing': 'The data link layer is layer 2 of the OSI model.',
  } },
  'Sorting complexities': { s: 'The worst-case time complexity of {k} is {v}.', rows: {
    'Quick sort': 'Quick sort is O(n log n) on average, but it becomes O(n²) with bad pivots, for example on already sorted input.',
    'Merge sort': 'Merge sort is O(n log n) in the best, average and worst cases.',
    'Heap sort': 'Heap sort uses a heap and is O(n log n) in the worst case.',
    'Binary search': 'Binary search works only on a sorted list.',
    'Bubble sort': 'Bubble sort repeatedly swaps neighbouring elements that are in the wrong order.',
    'Linear search': 'Linear search checks elements one by one.',
    'Insertion sort': 'Insertion sort is fast on small or nearly sorted lists.',
    'Selection sort': 'Selection sort repeatedly selects the smallest remaining element.',
  } },
};
const fillTpl = (tpl: string, k: string, v: string) => {
  const up = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
  const low = (x: string) => (/^[A-Z]-/.test(x) ? x : x.charAt(0).toLowerCase() + x.slice(1));
  return tpl.split('{kA}').join((/^[aeiou]/i.test(k) ? 'An ' : 'A ') + k).split('{K}').join(up(k)).split('{lv}').join(low(v)).split('{k}').join(k).split('{v}').join(v);
};
/** Explanation lines for a fact row: a natural sentence, plus a related fact when one is known. */
function factExp(t: FT, k: string, v: string): string[] {
  const e = EXPLAIN[t.sub];
  if (!e) return [`${k} → ${v}.`];
  const main = e.full?.[k] ? fillTpl(e.full[k], k, v) : (e.s ? fillTpl(e.s, k, v) : `${k} → ${v}.`);
  const more = e.rows?.[k] ?? e.more;
  const clean = (x: string) => x.replace(/\.\s*\.$/, '.');
  return more ? [clean(main), clean(fillTpl(more, k, v))] : [clean(main)];
}

function tableGens(t: FT): GenDef[] {
  const out: GenDef[] = [];
  const values = Array.from(new Set(t.rows.map((x) => x[1])));
  out.push({ subject: t.subject, topic: t.topic, sub: t.sub, gen: (r: RNG, d) => {
    const unique = t.rows.filter(([, v]) => t.rows.filter((x) => x[1] === v).length === 1);
    const useRev = !!t.rev && unique.length > 3 && r() < 0.4;
    if (useRev) {
      const [k, v] = pick(r, unique); const others = shuffle(r, t.rows.filter((x) => x[1] !== v).map((x) => x[0])).filter((x, i, a) => a.indexOf(x) === i);
      return mcq(r, { subject: t.subject, topic: t.topic, sub: t.sub, d: Math.max(t.d, d === 3 ? 2 : 1) as 1 | 2 | 3, q: t.rev!.replace('{v}', v).replace('{k}', k), exp: factExp(t, k, v), tip: t.tip }, k, others, 4, 'fact');
    }
    const [k, v] = pick(r, t.rows); const others = shuffle(r, values.filter((x) => x !== v));
    return mcq(r, { subject: t.subject, topic: t.topic, sub: t.sub, d: t.d, q: t.fwd.replace('{k}', k), exp: factExp(t, k, v), tip: t.tip }, v, others, 4, 'fact');
  } });
  return out;
}

const CLUSTERS = [['Serene', 'Tranquil', 'Placid'], ['Hostile', 'Belligerent'], ['Benevolent', 'Cordial'], ['Immense', 'Enormous'], ['Affluent', 'Opulent'], ['Jubilant', 'Elated'], ['Prudent', 'Sagacious'], ['Obstinate', 'Rigid'], ['Gloomy', 'Morose'], ['Genuine', 'Spurious'], ['Lucid', 'Ambiguous'], ['Zealous', 'Fervent'], ['Exonerate', 'Vindicate'], ['Scanty', 'Dearth', 'Abundant'], ['Feeble', 'Fragile'], ['Harmony', 'Concur', 'Unanimous'], ['Meticulous', 'Negligent'], ['Diligent', 'Lethargic']];
const sameCluster = (a: string, b: string) => CLUSTERS.some((c) => c.includes(a) && c.includes(b));
const E = (topic: string, sub: string) => ({ subject: 'english', topic, sub });
export const FACTS: GenDef[] = [
  ...TABLES.flatMap(tableGens),
  { ...E('Vocabulary', 'Synonyms'), gen: (r, d) => { const [w, s, a] = pick(r, VOCAB); const others = shuffle(r, VOCAB.filter((x) => x[0] !== w && x[1] !== s && x[1] !== a && !sameCluster(x[0], w))).slice(0, 2).map((x) => x[1]);
    return mcq(r, { ...E('Vocabulary', 'Synonyms'), d: d >= 2 ? 2 : 1, q: `Choose the word most similar in meaning to: ${w.toUpperCase()}`, exp: [`${w} means "${s.toLowerCase()}".`, `"${a}" is its opposite — a common trap.`], tip: 'Read all options; the antonym is often placed as a trap.' }, s, [a, ...others], 4, 'fact'); } },
  { ...E('Vocabulary', 'Antonyms'), gen: (r, d) => { const [w, s, a] = pick(r, VOCAB); const others = shuffle(r, VOCAB.filter((x) => x[0] !== w && x[2] !== a && x[2] !== s && x[1] !== a && !sameCluster(x[0], w))).slice(0, 2).map((x) => x[2]);
    return mcq(r, { ...E('Vocabulary', 'Antonyms'), d: d >= 2 ? 2 : 1, q: `Choose the word most OPPOSITE in meaning to: ${w.toUpperCase()}`, exp: [`${w} means "${s.toLowerCase()}"; its opposite is "${a.toLowerCase()}".`], trap: `"${s}" is a synonym, not an antonym.` }, a, [s, ...others], 4, 'fact'); } },
  { ...E('Vocabulary', 'Idioms & phrases'), gen: (r, d) => { const [i, m] = pick(r, IDIOMS); const others = shuffle(r, IDIOMS.filter((x) => x[0] !== i)).slice(0, 3).map((x) => x[1]);
    return mcq(r, { ...E('Vocabulary', 'Idioms & phrases'), d: d >= 2 ? 2 : 1, q: `What is the meaning of the idiom "${i}"?`, exp: [`"${i}" means: ${m.toLowerCase()}.`] }, m, others, 4, 'fact'); } },
  { ...E('Vocabulary', 'One-word substitution'), gen: (r, d) => { const [p, w] = pick(r, ONEWORD); const others = shuffle(r, ONEWORD.filter((x) => x[1] !== w)).map((x) => x[1]).filter((x, i, a) => a.indexOf(x) === i).slice(0, 3);
    return mcq(r, { ...E('Vocabulary', 'One-word substitution'), d: d >= 2 ? 2 : 1, q: `Choose the one word for: "${p}"`, exp: [`${p} → ${w}.`] }, w, others, 4, 'fact'); } },
  { ...E('Vocabulary', 'Spelling'), gen: (r, d) => { const [c, w] = pick(r, SPELL);
    return mcq(r, { ...E('Vocabulary', 'Spelling'), d: d >= 2 ? 2 : 1, q: 'Choose the correctly spelt word.', exp: [`Correct spelling: ${c}.`] }, c, w, 4, 'fact'); } },
];
