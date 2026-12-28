/**
 * Telugu / Hindi versions of generated quant and reasoning questions.
 * Quant and reasoning questions are produced by generators (bank/quant.ts, bank/reasoning.ts, bank/hard.ts), so they have no
 * fixed English text to key a translation on. Instead each supported template is matched by a pattern, and the captured
 * numbers, letters, words and expressions are copied unchanged into a Telugu / Hindi sentence in exam-paper style.
 * Options are translated one by one (directions, days, relations, conclusion phrases, units); numbers, letters, codes and
 * formulas stay exactly as they are, and the option order (hence the correct answer) is never changed.
 */
import type { TrLang } from './i18nQ';

type L = Record<TrLang, string>;
const both = (te: string, hi: string): L => ({ te, hi });

/** Options the paper builder or generators use as text. */
const OPT: Record<string, L> = {
  'None of these': both('పైవేవీ కావు', 'इनमें से कोई नहीं'),
  'All of the above': both('పైవన్నీ', 'उपर्युक्त सभी'),
  'Cannot be determined': both('నిర్ధారించలేము', 'निर्धारित नहीं किया जा सकता'),
  'North': both('ఉత్తరం', 'उत्तर'), 'South': both('దక్షిణం', 'दक्षिण'), 'East': both('తూర్పు', 'पूर्व'), 'West': both('పడమర', 'पश्चिम'),
  'North-East': both('ఈశాన్యం', 'उत्तर-पूर्व'), 'North-West': both('వాయవ్యం', 'उत्तर-पश्चिम'), 'South-East': both('ఆగ్నేయం', 'दक्षिण-पूर्व'), 'South-West': both('నైరుతి', 'दक्षिण-पश्चिम'),
  'Sunday': both('ఆదివారం', 'रविवार'), 'Monday': both('సోమవారం', 'सोमवार'), 'Tuesday': both('మంగళవారం', 'मंगलवार'), 'Wednesday': both('బుధవారం', 'बुधवार'),
  'Thursday': both('గురువారం', 'गुरुवार'), 'Friday': both('శుక్రవారం', 'शुक्रवार'), 'Saturday': both('శనివారం', 'शनिवार'),
  'Father': both('తండ్రి', 'पिता'), 'Mother': both('తల్లి', 'माता'), 'Brother': both('సోదరుడు', 'भाई'), 'Sister': both('సోదరి', 'बहन'),
  'Son': both('కుమారుడు', 'पुत्र'), 'Daughter': both('కుమార్తె', 'पुत्री'), 'Uncle': both('మామ', 'चाचा'), 'Aunt': both('అత్త', 'चाची'),
  'Nephew': both('మేనల్లుడు', 'भतीजा'), 'Niece': both('మేనకోడలు', 'भतीजी'), 'Cousin': both('బంధువు (కజిన్)', 'चचेरा/ममेरा भाई-बहन'),
  'Grandfather': both('తాత', 'दादा/नाना'), 'Grandmother': both('అమ్మమ్మ/నాయనమ్మ', 'दादी/नानी'),
  'Maternal uncle': both('మేనమామ', 'मामा'), 'Paternal uncle': both('బాబాయి/పెదనాన్న', 'चाचा'),
  'Maternal aunt': both('మేనత్త (తల్లి సోదరి)', 'मौसी'), 'Paternal aunt': both('మేనత్త (తండ్రి సోదరి)', 'बुआ'),
  'Maternal grandfather': both('మాతామహుడు (తల్లి తండ్రి)', 'नाना'), 'Paternal grandfather': both('పితామహుడు (తండ్రి తండ్రి)', 'दादा'),
  'Maternal grandmother': both('మాతామహి (తల్లి తల్లి)', 'नानी'), 'Paternal grandmother': both('పితామహి (తండ్రి తల్లి)', 'दादी'),
  'Brother-in-law': both('బావమరిది/బావ', 'साला/बहनोई'), 'Sister-in-law': both('వదిన/మరదలు', 'भाभी/साली'), 'Daughter-in-law': both('కోడలు', 'बहू'), 'Father-in-law': both('మామగారు', 'ससुर'),
  'Only I follows': both('I మాత్రమే అనుసరిస్తుంది', 'केवल I अनुसरण करता है'),
  'Only II follows': both('II మాత్రమే అనుసరిస్తుంది', 'केवल II अनुसरण करता है'),
  'Either I or II follows': both('I లేదా II లో ఏదో ఒకటి అనుసరిస్తుంది', 'या तो I या II अनुसरण करता है'),
  'Both I and II follow': both('I మరియు II రెండూ అనుసరిస్తాయి', 'I और II दोनों अनुसरण करते हैं'),
  'Neither I nor II follows': both('I గానీ II గానీ అనుసరించదు', 'न तो I और न ही II अनुसरण करता है'),
  'Yes, it follows': both('అవును, ఇది అనుసరిస్తుంది', 'हाँ, यह अनुसरण करता है'),
  'No, it does not follow': both('లేదు, ఇది అనుసరించదు', 'नहीं, यह अनुसरण नहीं करता'),
  'Only if all signs are strict': both('అన్ని గుర్తులు ఖచ్చితమైనవి అయితే మాత్రమే', 'केवल तभी जब सभी चिह्न निश्चित हों'),
  'Cannot be determined from any statement': both('ఏ ప్రవచనం నుండీ నిర్ధారించలేము', 'किसी भी कथन से निर्धारित नहीं किया जा सकता'),
  'Quantity I > Quantity II': both('పరిమాణం I > పరిమాణం II', 'मात्रा I > मात्रा II'),
  'Quantity I < Quantity II': both('పరిమాణం I < పరిమాణం II', 'मात्रा I < मात्रा II'),
  'Quantity I = Quantity II': both('పరిమాణం I = పరిమాణం II', 'मात्रा I = मात्रा II'),
  'Quantity I ≥ Quantity II': both('పరిమాణం I ≥ పరిమాణం II', 'मात्रा I ≥ मात्रा II'),
  'Quantity I ≤ Quantity II': both('పరిమాణం I ≤ పరిమాణం II', 'मात्रा I ≤ मात्रा II'),
  'The relationship cannot be established': both('సంబంధాన్ని నిర్ధారించలేము', 'संबंध स्थापित नहीं किया जा सकता'),
  'x = y or the relationship cannot be established': both('x = y లేదా సంబంధాన్ని నిర్ధారించలేము', 'x = y या संबंध स्थापित नहीं किया जा सकता'),
};
const UNIT: Record<string, L> = {
  years: both('సంవత్సరాలు', 'वर्ष'), year: both('సంవత్సరం', 'वर्ष'), days: both('రోజులు', 'दिन'), hours: both('గంటలు', 'घंटे'),
};

/** Translate one option; unknown text (numbers, letters, codes, formulas) is returned unchanged. */
export function trOption(lang: TrLang, o: string): string {
  const t = OPT[o]; if (t) return t[lang];
  const u = /^(-?[\d.,\/]+)\s+(years|year|days|hours)$/.exec(o); if (u) return u[1] + ' ' + UNIT[u[2]][lang];
  const dm = /^(\d+(?:\.\d+)?)\s*m\s+(North|South|East|West|North-East|North-West|South-East|South-West)$/.exec(o);
  if (dm) return dm[1] + (lang === 'te' ? ' మీ. ' : ' मी ') + OPT[dm[2]][lang] + (lang === 'te' ? ' వైపు' : '');
  return o;
}

const ITEM: Record<string, L> = {
  'commodity price': both('ఒక వస్తువు ధర', 'एक वस्तु का मूल्य'), 'town population': both('ఒక పట్టణ జనాభా', 'एक शहर की जनसंख्या'),
  'monthly salary': both('నెలవారీ జీతం', 'मासिक वेतन'), 'stock value': both('షేరు విలువ', 'शेयर का मूल्य'),
  'factory output': both('ఒక కర్మాగారం ఉత్పత్తి', 'एक कारखाने का उत्पादन'), 'ticket fare': both('టికెట్ ఛార్జీ', 'टिकट का किराया'),
};
const DIRW: Record<string, L> = { North: OPT.North, South: OPT.South, East: OPT.East, West: OPT.West };
const SYL_NOUN: Record<string, L> = {
  pens: both('పెన్నులు', 'पेन'), books: both('పుస్తకాలు', 'किताबें'), cups: both('కప్పులు', 'कप'), birds: both('పక్షులు', 'पक्षियाँ'), trees: both('చెట్లు', 'पेड़'),
  cars: both('కార్లు', 'कारें'), doctors: both('వైద్యులు', 'डॉक्टर'), rings: both('ఉంగరాలు', 'अँगूठियाँ'), boxes: both('పెట్టెలు', 'डिब्बे'), chairs: both('కుర్చీలు', 'कुर्सियाँ'),
};

export interface GenTemplate { id: string; subject: 'quant' | 'reasoning' | 'bank'; re: RegExp; tr: (m: RegExpExecArray, lang: TrLang) => string | null }

/** Bank-pattern simplification / approximation expressions: translate the English words inside ("of", "increased by" ...), keep every number and symbol. */
function bankExpr(e: string, l: TrLang): string | null {
  let x = e.replace(/((?:\?|\d+(?:\.\d+)?)%|\d+\s+\d+\/\d+|\d+\/\d+) of (\d+(?:\.\d+)?)/g, (_m, a: string, b: string) => l === 'te' ? `${b}లో ${a} వంతు` : `${b} का ${a}`);
  const w = /^(\d+) increased by (\d+)% and then (increased|decreased) by (\d+)%, (minus|plus) (\d+)[²³], equals \?$/.exec(x);
  if (w) {
    const pw = /[²³]/.exec(x)![0];
    x = l === 'te'
      ? `${w[1]}ను ${w[2]}% పెంచి, తర్వాత ${w[4]}% ${w[3] === 'increased' ? 'పెంచి' : 'తగ్గించి'}, అందులో నుండి ${w[6]}${pw} ${w[5] === 'minus' ? 'తీసివేస్తే' : 'కలిపితే'} వచ్చేది ?`
      : `${w[1]} को ${w[2]}% बढ़ाने और फिर ${w[4]}% ${w[3] === 'increased' ? 'बढ़ाने' : 'घटाने'} के बाद, उसमें से ${w[6]}${pw} ${w[5] === 'minus' ? 'घटाने' : 'जोड़ने'} पर ?`;
  }
  return /[A-Za-z]/.test(x) ? null : x;
}

/** Quantity-comparison lines (bank pattern): translate the worded quantities, keep expressions as they are. */
function qtyLine(e: string, l: TrLang): string | null {
  let m: RegExpExecArray | null;
  if ((m = /^Days taken by A and B together (?:to finish a work, )?if A (?:alone )?takes (\d+) days and B (?:alone )?takes (\d+) days$/.exec(e)))
    return l === 'te' ? `A ఒంటరిగా ${m[1]} రోజులు, B ఒంటరిగా ${m[2]} రోజులు తీసుకుంటే, A మరియు B కలిసి పని పూర్తి చేయడానికి పట్టే రోజులు`
      : `यदि A अकेले ${m[1]} दिन और B अकेले ${m[2]} दिन लेता है, तो A और B मिलकर काम पूरा करने में लगने वाले दिन`;
  if ((m = /^Simple interest on Rs (\d+) at (\d+)% p\.a\. for (\d+) years$/.exec(e)))
    return l === 'te' ? `Rs ${m[1]}పై సంవత్సరానికి ${m[2]}% చొప్పున ${m[3]} సంవత్సరాలకు సాధారణ వడ్డీ` : `Rs ${m[1]} पर ${m[2]}% वार्षिक दर से ${m[3]} वर्ष का साधारण ब्याज`;
  if (/^Compound interest on the same sum, rate and time \(annual compounding\)$/.test(e))
    return l === 'te' ? 'అదే మొత్తం, రేటు మరియు కాలానికి చక్రవడ్డీ (సంవత్సరానికి ఒకసారి లెక్కింపు)' : 'उसी राशि, दर और समय पर चक्रवृद्धि ब्याज (वार्षिक संयोजन)';
  return bankExpr(e, l);
}

/** Bank-pattern syllogism nouns (plural and singular), exam-style. */
const BANK_SYL: Record<string, L> = {
  banks: both('బ్యాంకులు', 'बैंक'), bank: both('బ్యాంకు', 'बैंक'), clerks: both('గుమస్తాలు', 'क्लर्क'), clerk: both('గుమస్తా', 'क्लर्क'),
  deposits: both('డిపాజిట్లు', 'जमा'), deposit: both('డిపాజిట్', 'जमा'), loans: both('రుణాలు', 'ऋण'), loan: both('రుణం', 'ऋण'),
  branches: both('శాఖలు', 'शाखाएँ'), branch: both('శాఖ', 'शाखा'), accounts: both('ఖాతాలు', 'खाते'), account: both('ఖాతా', 'खाता'),
  managers: both('మేనేజర్లు', 'प्रबंधक'), manager: both('మేనేజర్', 'प्रबंधक'), officers: both('అధికారులు', 'अधिकारी'), officer: both('అధికారి', 'अधिकारी'),
  bonds: both('బాండ్లు', 'बॉन्ड'), bond: both('బాండ్', 'बॉन्ड'), ledgers: both('లెడ్జర్లు', 'बहीखाते'), ledger: both('లెడ్జర్', 'बहीखाता'),
  coins: both('నాణేలు', 'सिक्के'), coin: both('నాణెం', 'सिक्का'), files: both('ఫైళ్లు', 'फाइलें'), file: both('ఫైల్', 'फाइल'),
  offices: both('కార్యాలయాలు', 'कार्यालय'), office: both('కార్యాలయం', 'कार्यालय'), wallets: both('పర్సులు', 'बटुए'), wallet: both('పర్సు', 'बटुआ'),
  shares: both('షేర్లు', 'शेयर'), share: both('షేర్', 'शेयर'), cheques: both('చెక్కులు', 'चेक'), cheque: both('చెక్కు', 'चेक'),
  lockers: both('లాకర్లు', 'लॉकर'), locker: both('లాకర్', 'लॉकर'), vaults: both('ఖజానాలు', 'तिजोरियाँ'), vault: both('ఖజానా', 'तिजोरी'),
  cards: both('కార్డులు', 'कार्ड'), card: both('కార్డు', 'कार्ड'), notes: both('నోట్లు', 'नोट'), note: both('నోటు', 'नोट'),
};
function bankSylLine(s: string, l: TrLang): string | null {
  const n = (w: string) => BANK_SYL[w]?.[l] ?? null;
  let x: RegExpExecArray | null;
  if ((x = /^All ([a-z]+) are ([a-z]+)\.$/.exec(s))) { const a = n(x[1]), b = n(x[2]); return a && b ? (l === 'te' ? `అన్ని ${a} ${b}.` : `सभी ${a} ${b} हैं।`) : null; }
  if ((x = /^Only a few ([a-z]+) are ([a-z]+)\.$/.exec(s))) { const a = n(x[1]), b = n(x[2]); return a && b ? (l === 'te' ? `కొన్ని ${a} మాత్రమే ${b}.` : `केवल कुछ ${a} ही ${b} हैं।`) : null; }
  if ((x = /^Some ([a-z]+) are not ([a-z]+)\.$/.exec(s))) { const a = n(x[1]), b = n(x[2]); return a && b ? (l === 'te' ? `కొన్ని ${a} ${b} కావు.` : `कुछ ${a} ${b} नहीं हैं।`) : null; }
  if ((x = /^Some ([a-z]+) are ([a-z]+)\.$/.exec(s))) { const a = n(x[1]), b = n(x[2]); return a && b ? (l === 'te' ? `కొన్ని ${a} ${b}.` : `कुछ ${a} ${b} हैं।`) : null; }
  if ((x = /^No ([a-z]+) is (?:an? )?([a-z]+)\.$/.exec(s))) { const a = n(x[1]), b = n(x[2]); const pl = x[1].endsWith('s'); return a && b ? (l === 'te' ? `ఏ ${a} ${b} ${pl ? 'కావు' : 'కాదు'}.` : `कोई ${a} ${b} नहीं ${pl ? 'हैं' : 'है'}।`) : null; }
  if ((x = /^(All|Some) ([a-z]+) being ([a-z]+) is a possibility\.$/.exec(s))) {
    const a = n(x[2]), b = n(x[3]); if (!a || !b) return null;
    if (l === 'te') return `${x[1] === 'All' ? 'అన్ని' : 'కొన్ని'} ${a} ${b} అయ్యే అవకాశం ఉంది.`;
    return `${x[1] === 'All' ? 'सभी' : 'कुछ'} ${a} के ${b} होने की संभावना है।`;
  }
  return null;
}

const rise = (w: string, lang: TrLang) => (w === 'rises' ? (lang === 'te' ? 'పెరిగింది' : 'बढ़ा') : (lang === 'te' ? 'తగ్గింది' : 'घटा'));

export const GEN_TEMPLATES: GenTemplate[] = [
  // ---------------- Quant ----------------
  { id: 'pct-of', subject: 'quant', re: /^What is ([\d.⅓⅔²⁄₇]+)% of (\d+)\?$/, tr: (m, l) => l === 'te' ? `${m[2]}లో ${m[1]}% ఎంత?` : `${m[2]} का ${m[1]}% कितना है?` },
  { id: 'pct-successive-2', subject: 'quant', re: /^A (.+) rises by (\d+)% and then (rises|falls) by (\d+)%\. What is the net percentage change\? \(\+ = increase, − = decrease\)$/, tr: (m, l) => {
    const it = ITEM[m[1]]; if (!it) return null;
    return l === 'te' ? `${it.te} ${m[2]}% పెరిగి, ఆ తర్వాత ${m[4]}% ${rise(m[3], l)}. నికర శాతం మార్పు ఎంత? (+ = పెరుగుదల, − = తగ్గుదల)`
      : `${it.hi} ${m[2]}% बढ़ा और फिर ${m[4]}% ${rise(m[3], l)}। शुद्ध प्रतिशत परिवर्तन कितना है? (+ = वृद्धि, − = कमी)`;
  } },
  { id: 'pct-successive-3', subject: 'quant', re: /^A (.+) rises by (\d+)%, then (rises|falls) by (\d+)%, and finally (rises|falls) by (\d+)%\. What is the net percentage change\? \(\+ = increase, − = decrease\)$/, tr: (m, l) => {
    const it = ITEM[m[1]]; if (!it) return null;
    return l === 'te' ? `${it.te} ${m[2]}% పెరిగి, ఆ తర్వాత ${m[4]}% ${rise(m[3], l)}, చివరగా ${m[6]}% ${rise(m[5], l)}. నికర శాతం మార్పు ఎంత? (+ = పెరుగుదల, − = తగ్గుదల)`
      : `${it.hi} ${m[2]}% बढ़ा, फिर ${m[4]}% ${rise(m[3], l)}, और अंत में ${m[6]}% ${rise(m[5], l)}। शुद्ध प्रतिशत परिवर्तन कितना है? (+ = वृद्धि, − = कमी)`;
  } },
  { id: 'pct-change', subject: 'quant', re: /^A value changes from (\d+) to (\d+)\. What is the percentage (increase|decrease)\?$/, tr: (m, l) => l === 'te'
    ? `ఒక విలువ ${m[1]} నుండి ${m[2]}కి మారింది. శాతం ${m[3] === 'increase' ? 'పెరుగుదల' : 'తగ్గుదల'} ఎంత?`
    : `एक मान ${m[1]} से बदलकर ${m[2]} हो जाता है। प्रतिशत ${m[3] === 'increase' ? 'वृद्धि' : 'कमी'} कितनी है?` },
  { id: 'profit-loss', subject: 'quant', re: /^An article bought for ₹(\d+) is sold for ₹(\d+)\. Find the (profit|loss) percentage\.$/, tr: (m, l) => l === 'te'
    ? `₹${m[1]}కు కొన్న ఒక వస్తువును ₹${m[2]}కు అమ్మారు. ${m[3] === 'profit' ? 'లాభ' : 'నష్ట'} శాతాన్ని కనుగొనండి.`
    : `₹${m[1]} में खरीदी गई एक वस्तु ₹${m[2]} में बेची गई। ${m[3] === 'profit' ? 'लाभ' : 'हानि'} प्रतिशत ज्ञात कीजिए।` },
  { id: 'discount-sp', subject: 'quant', re: /^The marked price of a bag is ₹(\d+)\. A discount of (\d+)% is given\. Find the selling price\.$/, tr: (m, l) => l === 'te'
    ? `ఒక బ్యాగ్ ప్రకటిత ధర ₹${m[1]}. దానిపై ${m[2]}% తగ్గింపు ఇచ్చారు. అమ్మకపు ధరను కనుగొనండి.`
    : `एक बैग का अंकित मूल्य ₹${m[1]} है। उस पर ${m[2]}% की छूट दी गई है। विक्रय मूल्य ज्ञात कीजिए।` },
  { id: 'markup-discount', subject: 'quant', re: /^A shopkeeper marks (?:goods|an article) (\d+)% above (?:cost price|its cost price) and allows a discount of (\d+)%\. Find his profit percentage\.$/, tr: (m, l) => l === 'te'
    ? `ఒక దుకాణదారుడు వస్తువులపై కొన్న ధర కంటే ${m[1]}% ఎక్కువగా ధర వేసి, ${m[2]}% తగ్గింపు ఇస్తాడు. అతని లాభ శాతాన్ని కనుగొనండి.`
    : `एक दुकानदार वस्तुओं पर क्रय मूल्य से ${m[1]}% अधिक मूल्य अंकित करता है और ${m[2]}% की छूट देता है। उसका लाभ प्रतिशत ज्ञात कीजिए।` },
  { id: 'successive-discount-2', subject: 'quant', re: /^Two successive discounts of (\d+)% and (\d+)% are equivalent to a single discount of:$/, tr: (m, l) => l === 'te'
    ? `${m[1]}% మరియు ${m[2]}% అనే రెండు వరుస తగ్గింపులు ఏ ఒకే తగ్గింపుతో సమానం?` : `${m[1]}% और ${m[2]}% की दो क्रमिक छूटें किस एक छूट के बराबर हैं?` },
  { id: 'successive-discount-3', subject: 'quant', re: /^Three successive discounts of (\d+)%, (\d+)% and (\d+)% are equivalent to a single discount of:$/, tr: (m, l) => l === 'te'
    ? `${m[1]}%, ${m[2]}% మరియు ${m[3]}% అనే మూడు వరుస తగ్గింపులు ఏ ఒకే తగ్గింపుతో సమానం?` : `${m[1]}%, ${m[2]}% और ${m[3]}% की तीन क्रमिक छूटें किस एक छूट के बराबर हैं?` },
  { id: 'simple-interest', subject: 'quant', re: /^Find the simple interest on ₹(\d+) at (\d+)% per annum for (\d+) years\.$/, tr: (m, l) => l === 'te'
    ? `₹${m[1]}పై సంవత్సరానికి ${m[2]}% చొప్పున ${m[3]} సంవత్సరాలకు సాధారణ వడ్డీని కనుగొనండి.` : `₹${m[1]} पर ${m[2]}% वार्षिक दर से ${m[3]} वर्षों का साधारण ब्याज ज्ञात कीजिए।` },
  { id: 'simple-interest-sum', subject: 'quant', re: /^A sum amounts to ₹(\d+) in (\d+) years at (\d+)% p\.a\. simple interest\. Find the sum\.$/, tr: (m, l) => l === 'te'
    ? `ఒక మొత్తం సంవత్సరానికి ${m[3]}% సాధారణ వడ్డీ చొప్పున ${m[2]} సంవత్సరాలలో ₹${m[1]} అవుతుంది. ఆ మొత్తాన్ని కనుగొనండి.` : `एक राशि ${m[3]}% वार्षिक साधारण ब्याज की दर से ${m[2]} वर्षों में ₹${m[1]} हो जाती है। वह राशि ज्ञात कीजिए।` },
  { id: 'compound-interest', subject: 'quant', re: /^Find the compound interest on ₹(\d+) at (\d+)% per annum for ([\d.]+ years?), compounded (annually|half-yearly)\.$/, tr: (m, l) => {
    const yrs = m[3].replace(/ years?$/, '');
    return l === 'te' ? `₹${m[1]}పై సంవత్సరానికి ${m[2]}% చొప్పున ${yrs} సంవత్సరాలకు, ${m[4] === 'annually' ? 'సంవత్సరానికి ఒకసారి' : 'అర్ధ సంవత్సరానికి ఒకసారి'} లెక్కిస్తే, చక్రవడ్డీని కనుగొనండి.`
      : `₹${m[1]} पर ${m[2]}% वार्षिक दर से ${yrs} वर्ष का चक्रवृद्धि ब्याज ज्ञात कीजिए, जबकि ब्याज ${m[4] === 'annually' ? 'वार्षिक' : 'अर्धवार्षिक'} रूप से संयोजित होता है।`;
  } },
  { id: 'ci-si-diff', subject: 'quant', re: /^What is the difference between compound and simple interest on ₹(\d+) for 2 years at (\d+)% p\.a\.\?$/, tr: (m, l) => l === 'te'
    ? `₹${m[1]}పై సంవత్సరానికి ${m[2]}% చొప్పున 2 సంవత్సరాలకు చక్రవడ్డీకి, సాధారణ వడ్డీకి మధ్య భేదం ఎంత?` : `₹${m[1]} पर ${m[2]}% वार्षिक दर से 2 वर्षों के चक्रवृद्धि ब्याज और साधारण ब्याज का अंतर कितना है?` },
  { id: 'ratio-share', subject: 'quant', re: /^₹(\d+) is divided among (A and B|A, B and C) in the ratio ([\d :]+)\. What is ([ABC])'s share\?$/, tr: (m, l) => l === 'te'
    ? `₹${m[1]}ను ${m[2].replace('A and B', 'A మరియు B').replace('A, B and C', 'A, B మరియు C')}లకు ${m[3]} నిష్పత్తిలో పంచారు. ${m[4]} వాటా ఎంత?`
    : `₹${m[1]} को ${m[2].replace('A and B', 'A और B').replace('A, B and C', 'A, B और C')} में ${m[3]} के अनुपात में बाँटा गया। ${m[4]} का हिस्सा कितना है?` },
  { id: 'average-new', subject: 'quant', re: /^The average age of (\d+) students is (\d+) years\. When the teacher's age is included, the average becomes (\d+) years\. Find the teacher's age\.$/, tr: (m, l) => l === 'te'
    ? `${m[1]} మంది విద్యార్థుల సగటు వయస్సు ${m[2]} సంవత్సరాలు. ఉపాధ్యాయుడి వయస్సును కలిపినప్పుడు సగటు ${m[3]} సంవత్సరాలు అవుతుంది. ఉపాధ్యాయుడి వయస్సును కనుగొనండి.`
    : `${m[1]} विद्यार्थियों की औसत आयु ${m[2]} वर्ष है। जब अध्यापक की आयु भी शामिल की जाती है, तो औसत ${m[3]} वर्ष हो जाता है। अध्यापक की आयु ज्ञात कीजिए।` },
  { id: 'average-consecutive', subject: 'quant', re: /^Find the average of (\d+) consecutive (odd |even )?numbers starting from (\d+)\.$/, tr: (m, l) => {
    const k = m[2]?.trim() ?? '';
    return l === 'te' ? `${m[3]} నుండి మొదలయ్యే ${m[1]} వరుస ${k === 'odd' ? 'బేసి ' : k === 'even' ? 'సరి ' : ''}సంఖ్యల సగటును కనుగొనండి.`
      : `${m[3]} से शुरू होने वाली ${m[1]} क्रमागत ${k === 'odd' ? 'विषम ' : k === 'even' ? 'सम ' : ''}संख्याओं का औसत ज्ञात कीजिए।`;
  } },
  { id: 'ages-ratio', subject: 'quant', re: /^The ages of P and Q are in the ratio (\d+) : (\d+)\. After (\d+) years, the ratio becomes (\d+) : (\d+)\. What is Q's present age\?$/, tr: (m, l) => l === 'te'
    ? `P మరియు Q వయస్సులు ${m[1]} : ${m[2]} నిష్పత్తిలో ఉన్నాయి. ${m[3]} సంవత్సరాల తర్వాత ఆ నిష్పత్తి ${m[4]} : ${m[5]} అవుతుంది. Q ప్రస్తుత వయస్సు ఎంత?`
    : `P और Q की आयु का अनुपात ${m[1]} : ${m[2]} है। ${m[3]} वर्ष बाद यह अनुपात ${m[4]} : ${m[5]} हो जाता है। Q की वर्तमान आयु कितनी है?` },
  { id: 'work-together', subject: 'quant', re: /^A can do a piece of work in (\d+) days and B in (\d+) days\. How long will they take working together\?$/, tr: (m, l) => l === 'te'
    ? `A ఒక పనిని ${m[1]} రోజులలో, B ${m[2]} రోజులలో చేయగలరు. ఇద్దరూ కలిసి పనిచేస్తే ఆ పనికి ఎంత సమయం పడుతుంది?`
    : `A किसी काम को ${m[1]} दिनों में और B ${m[2]} दिनों में कर सकता है। दोनों मिलकर काम करें तो उन्हें कितना समय लगेगा?` },
  { id: 'work-three', subject: 'quant', re: /^A, B and C can finish a job alone in (\d+), (\d+) and (\d+) days\. In how many days will they finish it working together\?$/, tr: (m, l) => l === 'te'
    ? `A, B మరియు C ఒక పనిని ఒంటరిగా వరుసగా ${m[1]}, ${m[2]} మరియు ${m[3]} రోజులలో పూర్తి చేయగలరు. ముగ్గురూ కలిసి పనిచేస్తే దాన్ని ఎన్ని రోజులలో పూర్తి చేస్తారు?`
    : `A, B और C अकेले किसी काम को क्रमशः ${m[1]}, ${m[2]} और ${m[3]} दिनों में पूरा कर सकते हैं। तीनों मिलकर काम करें तो उसे कितने दिनों में पूरा करेंगे?` },
  { id: 'work-leaves', subject: 'quant', re: /^A can finish a task in (\d+) days and B in (\d+) days\. Both work together for (\d+) days, after which A leaves\. In how many more days will B finish the remaining work\?$/, tr: (m, l) => l === 'te'
    ? `A ఒక పనిని ${m[1]} రోజులలో, B ${m[2]} రోజులలో పూర్తి చేయగలరు. ఇద్దరూ కలిసి ${m[3]} రోజులు పనిచేశాక A వెళ్ళిపోయాడు. మిగిలిన పనిని B ఇంకా ఎన్ని రోజులలో పూర్తి చేస్తాడు?`
    : `A किसी काम को ${m[1]} दिनों में और B ${m[2]} दिनों में पूरा कर सकता है। दोनों ${m[3]} दिन साथ काम करते हैं, फिर A चला जाता है। शेष काम को B और कितने दिनों में पूरा करेगा?` },
  { id: 'pipes-two', subject: 'quant', re: /^Pipe A fills a tank in (\d+) hours; pipe B empties it in (\d+) hours\. If both are opened together, how long to fill the empty tank\?$/, tr: (m, l) => l === 'te'
    ? `A అనే పైపు ఒక తొట్టిని ${m[1]} గంటలలో నింపుతుంది; B అనే పైపు దాన్ని ${m[2]} గంటలలో ఖాళీ చేస్తుంది. రెండింటినీ ఒకేసారి తెరిస్తే, ఖాళీ తొట్టి నిండటానికి ఎంత సమయం పడుతుంది?`
    : `पाइप A एक टंकी को ${m[1]} घंटे में भरता है; पाइप B उसे ${m[2]} घंटे में खाली करता है। यदि दोनों को एक साथ खोल दिया जाए, तो खाली टंकी को भरने में कितना समय लगेगा?` },
  { id: 'pipes-three', subject: 'quant', re: /^Inlet pipes A and B can fill a tank in (\d+) hours and (\d+) hours respectively, while outlet pipe C can empty the full tank in (\d+) hours\. If all three pipes are opened together, how long will it take to fill the empty tank\?$/, tr: (m, l) => l === 'te'
    ? `నీటిని నింపే A, B పైపులు ఒక తొట్టిని వరుసగా ${m[1]} గంటలలో, ${m[2]} గంటలలో నింపగలవు. నీటిని బయటకు పంపే C పైపు నిండిన తొట్టిని ${m[3]} గంటలలో ఖాళీ చేయగలదు. మూడు పైపులను ఒకేసారి తెరిస్తే, ఖాళీ తొట్టి నిండటానికి ఎంత సమయం పడుతుంది?`
    : `भरने वाले पाइप A और B एक टंकी को क्रमशः ${m[1]} घंटे और ${m[2]} घंटे में भर सकते हैं, जबकि निकालने वाला पाइप C भरी टंकी को ${m[3]} घंटे में खाली कर सकता है। यदि तीनों पाइप एक साथ खोल दिए जाएँ, तो खाली टंकी को भरने में कितना समय लगेगा?` },
  { id: 'avg-speed-return', subject: 'quant', re: /^A car goes from P to Q at (\d+) km\/h and returns at (\d+) km\/h\. What is the average speed for the whole journey\?$/, tr: (m, l) => l === 'te'
    ? `ఒక కారు P నుండి Qకి గంటకు ${m[1]} కి.మీ. వేగంతో వెళ్ళి, గంటకు ${m[2]} కి.మీ. వేగంతో తిరిగి వస్తుంది. మొత్తం ప్రయాణానికి సగటు వేగం ఎంత?`
    : `एक कार P से Q तक ${m[1]} किमी/घंटा की चाल से जाती है और ${m[2]} किमी/घंटा की चाल से लौटती है। पूरी यात्रा की औसत चाल कितनी है?` },
  { id: 'avg-speed-two', subject: 'quant', re: /^A vehicle covers (\d+) km at (\d+) km\/h and the next (\d+) km at (\d+) km\/h\. What is its average speed for the entire journey\?$/, tr: (m, l) => l === 'te'
    ? `ఒక వాహనం ${m[1]} కి.మీ. దూరాన్ని గంటకు ${m[2]} కి.మీ. వేగంతో, తర్వాతి ${m[3]} కి.మీ. దూరాన్ని గంటకు ${m[4]} కి.మీ. వేగంతో ప్రయాణిస్తుంది. మొత్తం ప్రయాణానికి దాని సగటు వేగం ఎంత?`
    : `एक वाहन ${m[1]} किमी की दूरी ${m[2]} किमी/घंटा की चाल से और अगली ${m[3]} किमी की दूरी ${m[4]} किमी/घंटा की चाल से तय करता है। पूरी यात्रा के लिए उसकी औसत चाल कितनी है?` },
  { id: 'train-platform', subject: 'quant', re: /^A (\d+) m long train running at (\d+) km\/h crosses a (\d+) m long platform\. How long does it take\?$/, tr: (m, l) => l === 'te'
    ? `గంటకు ${m[2]} కి.మీ. వేగంతో వెళ్తున్న ${m[1]} మీ. పొడవున్న రైలు, ${m[3]} మీ. పొడవున్న ప్లాట్‌ఫారమ్‌ను దాటటానికి ఎంత సమయం పడుతుంది?`
    : `${m[2]} किमी/घंटा की चाल से चल रही ${m[1]} मी लंबी रेलगाड़ी ${m[3]} मी लंबे प्लेटफॉर्म को पार करने में कितना समय लेती है?` },
  { id: 'train-pole', subject: 'quant', re: /^A (\d+) m long train running at (\d+) km\/h crosses a pole\. How long does it take\?$/, tr: (m, l) => l === 'te'
    ? `గంటకు ${m[2]} కి.మీ. వేగంతో వెళ్తున్న ${m[1]} మీ. పొడవున్న రైలు, ఒక స్తంభాన్ని దాటటానికి ఎంత సమయం పడుతుంది?`
    : `${m[2]} किमी/घंटा की चाल से चल रही ${m[1]} मी लंबी रेलगाड़ी एक खंभे को पार करने में कितना समय लेती है?` },
  { id: 'boat-stream', subject: 'quant', re: /^A boat goes (\d+) km\/h downstream and (\d+) km\/h upstream\. Find the speed of the stream\.$/, tr: (m, l) => l === 'te'
    ? `ఒక పడవ ప్రవాహ దిశలో గంటకు ${m[1]} కి.మీ., ప్రవాహానికి ఎదురుగా గంటకు ${m[2]} కి.మీ. వేగంతో వెళ్తుంది. ప్రవాహ వేగాన్ని కనుగొనండి.`
    : `एक नाव धारा की दिशा में ${m[1]} किमी/घंटा और धारा के विपरीत ${m[2]} किमी/घंटा की चाल से चलती है। धारा की चाल ज्ञात कीजिए।` },
  { id: 'boat-round', subject: 'quant', re: /^A boat with speed (\d+) km\/h in still water goes (\d+) km downstream and comes back\. The stream flows at (\d+) km\/h\. Find the total time taken\.$/, tr: (m, l) => l === 'te'
    ? `నిలకడ నీటిలో గంటకు ${m[1]} కి.మీ. వేగం ఉన్న ఒక పడవ ప్రవాహ దిశలో ${m[2]} కి.మీ. వెళ్ళి తిరిగి వస్తుంది. ప్రవాహం గంటకు ${m[3]} కి.మీ. వేగంతో ప్రవహిస్తుంది. మొత్తం పట్టిన సమయాన్ని కనుగొనండి.`
    : `शांत जल में ${m[1]} किमी/घंटा की चाल वाली एक नाव धारा की दिशा में ${m[2]} किमी जाती है और वापस आती है। धारा ${m[3]} किमी/घंटा की चाल से बहती है। कुल लगा समय ज्ञात कीजिए।` },
  { id: 'alligation', subject: 'quant', re: /^In what ratio must rice at ₹(\d+)\/kg be mixed with rice at ₹(\d+)\/kg so that the mixture costs ₹([\d.]+)\/kg\?$/, tr: (m, l) => l === 'te'
    ? `మిశ్రమం ధర కిలోకు ₹${m[3]} అయ్యేలా, కిలో ₹${m[1]} ఉన్న బియ్యాన్ని కిలో ₹${m[2]} ఉన్న బియ్యంతో ఏ నిష్పత్తిలో కలపాలి?`
    : `₹${m[1]}/किग्रा वाले चावल को ₹${m[2]}/किग्रा वाले चावल के साथ किस अनुपात में मिलाया जाए कि मिश्रण का मूल्य ₹${m[3]}/किग्रा हो जाए?` },
  { id: 'partnership', subject: 'quant', re: /^A invests ₹(\d+) for 12 months and B invests ₹(\d+) for (\d+) months\. Out of a profit of ₹(\d+), what is B's share\?$/, tr: (m, l) => l === 'te'
    ? `A 12 నెలల పాటు ₹${m[1]}, B ${m[3]} నెలల పాటు ₹${m[2]} పెట్టుబడి పెట్టారు. ₹${m[4]} లాభంలో B వాటా ఎంత?`
    : `A ने 12 महीने के लिए ₹${m[1]} और B ने ${m[3]} महीने के लिए ₹${m[2]} का निवेश किया। ₹${m[4]} के लाभ में B का हिस्सा कितना है?` },
  { id: 'unit-digit', subject: 'quant', re: /^What is the unit digit of (\d+)\^(\d+)\?$/, tr: (m, l) => l === 'te' ? `${m[1]}^${m[2]} యొక్క ఒకట్ల స్థానంలోని అంకె ఏది?` : `${m[1]}^${m[2]} का इकाई अंक क्या है?` },
  { id: 'hcf-lcm', subject: 'quant', re: /^Find the (HCF|LCM) of (\d+) and (\d+)\.$/, tr: (m, l) => l === 'te'
    ? `${m[2]} మరియు ${m[3]}ల ${m[1] === 'HCF' ? 'గ.సా.భా. (HCF)' : 'క.సా.గు. (LCM)'} కనుగొనండి.` : `${m[2]} और ${m[3]} का ${m[1] === 'HCF' ? 'म.स. (HCF)' : 'ल.स. (LCM)'} ज्ञात कीजिए।` },
  { id: 'hcf-lcm-other', subject: 'quant', re: /^The HCF of two numbers is (\d+) and their LCM is (\d+)\. If one number is (\d+), find the other\.$/, tr: (m, l) => l === 'te'
    ? `రెండు సంఖ్యల గ.సా.భా. (HCF) ${m[1]}, వాటి క.సా.గు. (LCM) ${m[2]}. ఒక సంఖ్య ${m[3]} అయితే, రెండవ సంఖ్యను కనుగొనండి.`
    : `दो संख्याओं का म.स. (HCF) ${m[1]} है और उनका ल.स. (LCM) ${m[2]} है। यदि एक संख्या ${m[3]} है, तो दूसरी संख्या ज्ञात कीजिए।` },
  { id: 'remainder', subject: 'quant', re: /^What is the remainder when (\d+) is divided by (\d+)\?$/, tr: (m, l) => l === 'te' ? `${m[1]}ను ${m[2]}తో భాగిస్తే వచ్చే శేషం ఎంత?` : `${m[1]} को ${m[2]} से भाग देने पर शेषफल क्या होगा?` },
  { id: 'remainder-multiple', subject: 'quant', re: /^A number leaves remainder (\d+) when divided by (\d+)\. What is the remainder when (\d+) times the number is divided by (\d+)\?$/, tr: (m, l) => l === 'te'
    ? `ఒక సంఖ్యను ${m[2]}తో భాగిస్తే శేషం ${m[1]} వస్తుంది. ఆ సంఖ్యను ${m[3]}తో గుణిస్తే వచ్చే సంఖ్యను ${m[4]}తో భాగిస్తే శేషం ఎంత?`
    : `किसी संख्या को ${m[2]} से भाग देने पर ${m[1]} शेष बचता है। उस संख्या के ${m[3]} गुने को ${m[4]} से भाग देने पर शेषफल क्या होगा?` },
  { id: 'simplify', subject: 'quant', re: /^Simplify: (.+) = \?$/, tr: (m, l) => l === 'te' ? `సూక్ష్మీకరించండి: ${m[1]} = ?` : `सरल कीजिए: ${m[1]} = ?` },
  { id: 'square', subject: 'quant', re: /^(\d+)² = \?$/, tr: (m) => `${m[1]}² = ?` },
  { id: 'sqrt', subject: 'quant', re: /^√(\d+) = \?$/, tr: (m) => `√${m[1]} = ?` },
  { id: 'cbrt', subject: 'quant', re: /^∛(\d+) = \?$/, tr: (m) => `∛${m[1]} = ?` },
  { id: 'fractions', subject: 'quant', re: /^(\d+\/\d+ [+−\-×÷] \d+\/\d+) = \?$/, tr: (m) => `${m[1]} = ?` },
  { id: 'mens-circle', subject: 'quant', re: /^Find the area of a circle of radius (\d+) cm\. \(Use π = 22\/7\)$/, tr: (m, l) => l === 'te' ? `${m[1]} సెం.మీ. వ్యాసార్థం ఉన్న వృత్తం వైశాల్యాన్ని కనుగొనండి. (π = 22/7)` : `${m[1]} सेमी त्रिज्या वाले वृत्त का क्षेत्रफल ज्ञात कीजिए। (π = 22/7)` },
  { id: 'mens-triangle', subject: 'quant', re: /^A right triangle has legs (\d+) cm and (\d+) cm\. Find its area\.$/, tr: (m, l) => l === 'te' ? `ఒక లంబకోణ త్రిభుజం లంబ భుజాలు ${m[1]} సెం.మీ., ${m[2]} సెం.మీ. దాని వైశాల్యాన్ని కనుగొనండి.` : `एक समकोण त्रिभुज की लंब भुजाएँ ${m[1]} सेमी और ${m[2]} सेमी हैं। इसका क्षेत्रफल ज्ञात कीजिए।` },
  { id: 'mens-square', subject: 'quant', re: /^Find the (perimeter|area) of a square of side (\d+) m\.$/, tr: (m, l) => l === 'te'
    ? `${m[2]} మీ. భుజం ఉన్న చతురస్రం ${m[1] === 'perimeter' ? 'చుట్టుకొలతను' : 'వైశాల్యాన్ని'} కనుగొనండి.` : `${m[2]} मी भुजा वाले वर्ग का ${m[1] === 'perimeter' ? 'परिमाप' : 'क्षेत्रफल'} ज्ञात कीजिए।` },
  { id: 'mens-rectangle', subject: 'quant', re: /^Find the (perimeter|area) of a rectangle (\d+) m × (\d+) m\.$/, tr: (m, l) => l === 'te'
    ? `${m[2]} మీ. × ${m[3]} మీ. కొలతలున్న దీర్ఘచతురస్రం ${m[1] === 'perimeter' ? 'చుట్టుకొలతను' : 'వైశాల్యాన్ని'} కనుగొనండి.` : `${m[2]} मी × ${m[3]} मी वाले आयत का ${m[1] === 'perimeter' ? 'परिमाप' : 'क्षेत्रफल'} ज्ञात कीजिए।` },
  { id: 'mens-cube', subject: 'quant', re: /^Find the total surface area of a cube with edge (\d+) cm\.$/, tr: (m, l) => l === 'te' ? `${m[1]} సెం.మీ. అంచు ఉన్న సమఘనం యొక్క మొత్తం ఉపరితల వైశాల్యాన్ని కనుగొనండి.` : `${m[1]} सेमी किनारे (भुजा) वाले घन का कुल पृष्ठीय क्षेत्रफल ज्ञात कीजिए।` },
  { id: 'mens-cuboid', subject: 'quant', re: /^Find the volume of a cuboid (\d+) cm × (\d+) cm × (\d+) cm\.$/, tr: (m, l) => l === 'te' ? `${m[1]} సెం.మీ. × ${m[2]} సెం.మీ. × ${m[3]} సెం.మీ. కొలతలున్న దీర్ఘఘనం ఘనపరిమాణాన్ని కనుగొనండి.` : `${m[1]} सेमी × ${m[2]} सेमी × ${m[3]} सेमी वाले घनाभ का आयतन ज्ञात कीजिए।` },
  { id: 'mens-solid', subject: 'quant', re: /^Find the volume of a (cylinder|cone|sphere) with radius (\d+) cm(?: and height (\d+) cm)?\. \(π = 22\/7\)$/, tr: (m, l) => {
    const te: Record<string, string> = { cylinder: 'స్థూపం', cone: 'శంకువు', sphere: 'గోళం' }; const hi: Record<string, string> = { cylinder: 'बेलन', cone: 'शंकु', sphere: 'गोले' };
    return l === 'te' ? `${m[2]} సెం.మీ. వ్యాసార్థం${m[3] ? `, ${m[3]} సెం.మీ. ఎత్తు` : ''} ఉన్న ${te[m[1]]} ఘనపరిమాణాన్ని కనుగొనండి. (π = 22/7)`
      : `${m[2]} सेमी त्रिज्या${m[3] ? ` और ${m[3]} सेमी ऊँचाई` : ''} वाले ${hi[m[1]]} का आयतन ज्ञात कीजिए। (π = 22/7)`;
  } },
  { id: 'prob-dice', subject: 'quant', re: /^Two fair dice are thrown\. What is the probability that the sum is (\d+)\?$/, tr: (m, l) => l === 'te' ? `రెండు నిష్పాక్షిక పాచికలను దొర్లించారు. వాటిపై వచ్చిన సంఖ్యల మొత్తం ${m[1]} అయ్యే సంభావ్యత ఎంత?` : `दो निष्पक्ष पासे फेंके जाते हैं। उन पर आई संख्याओं का योग ${m[1]} होने की प्रायिकता क्या है?` },
  { id: 'prob-coins', subject: 'quant', re: /^(\d+) fair coins are tossed\. What is the probability of getting exactly (\d+) heads?\?$/, tr: (m, l) => l === 'te' ? `${m[1]} నిష్పాక్షిక నాణేలను ఎగురవేశారు. సరిగ్గా ${m[2]} బొమ్మ${m[2] === '1' ? '' : 'లు'} (heads) పడే సంభావ్యత ఎంత?` : `${m[1]} निष्पक्ष सिक्के उछाले जाते हैं। ठीक ${m[2]} चित (heads) आने की प्रायिकता क्या है?` },
  { id: 'pc-committee', subject: 'quant', re: /^In how many ways can a committee of (\d+) be chosen from (\d+) people\?$/, tr: (m, l) => l === 'te' ? `${m[2]} మంది వ్యక్తుల నుండి ${m[1]} మందితో ఒక కమిటీని ఎన్ని విధాలుగా ఎంపిక చేయవచ్చు?` : `${m[2]} व्यक्तियों में से ${m[1]} की एक समिति कितने तरीकों से चुनी जा सकती है?` },
  { id: 'pc-seating', subject: 'quant', re: /^In how many ways can (\d+) people from (\d+) be seated in a row of (\d+) chairs\?$/, tr: (m, l) => l === 'te' ? `${m[2]} మందిలో నుండి ${m[1]} మందిని ${m[3]} కుర్చీల వరుసలో ఎన్ని విధాలుగా కూర్చోబెట్టవచ్చు?` : `${m[2]} में से ${m[1]} व्यक्तियों को ${m[3]} कुर्सियों की एक पंक्ति में कितने तरीकों से बैठाया जा सकता है?` },
  { id: 'number-series', subject: 'quant', re: /^Find the missing number: ([\d\s,?]+)$/, tr: (m, l) => l === 'te' ? `లోపించిన సంఖ్యను కనుగొనండి: ${m[1]}` : `लुप्त संख्या ज्ञात कीजिए: ${m[1]}` },
  { id: 'di-total', subject: 'quant', re: /^What is the total sale of product ([ABC]) over the five years\?$/, tr: (m, l) => l === 'te' ? `ఐదు సంవత్సరాలలో ${m[1]} ఉత్పత్తి మొత్తం అమ్మకం ఎంత?` : `पाँच वर्षों में उत्पाद ${m[1]} की कुल बिक्री कितनी है?` },
  { id: 'di-average', subject: 'quant', re: /^What is the average sale of the three products in (\d{4})\?$/, tr: (m, l) => l === 'te' ? `${m[1]}లో మూడు ఉత్పత్తుల సగటు అమ్మకం ఎంత?` : `${m[1]} में तीनों उत्पादों की औसत बिक्री कितनी है?` },
  { id: 'di-ratio', subject: 'quant', re: /^What is the ratio of sales of ([ABC]) to ([ABC]) in (\d{4})\?$/, tr: (m, l) => l === 'te' ? `${m[3]}లో ${m[1]}, ${m[2]} ఉత్పత్తుల అమ్మకాల నిష్పత్తి ఎంత?` : `${m[3]} में ${m[1]} और ${m[2]} उत्पादों की बिक्री का अनुपात क्या है?` },
  { id: 'di-change', subject: 'quant', re: /^By what percent did the sale of ([ABC]) change from (\d{4}) to (\d{4})\? \(\+ increase \/ − decrease\)$/, tr: (m, l) => l === 'te' ? `${m[2]} నుండి ${m[3]}కి ${m[1]} ఉత్పత్తి అమ్మకం ఎంత శాతం మారింది? (+ పెరుగుదల / − తగ్గుదల)` : `${m[2]} से ${m[3]} तक उत्पाद ${m[1]} की बिक्री में कितने प्रतिशत परिवर्तन हुआ? (+ वृद्धि / − कमी)` },

  // ---------------- Reasoning ----------------
  { id: 'coding-shift', subject: 'reasoning', re: /^In a certain code, ([A-Z]+) is written as ([A-Z]+)\. How is ([A-Z]+) written in that code\?$/, tr: (m, l) => l === 'te'
    ? `ఒక సంకేత భాషలో ${m[1]}ను ${m[2]}గా రాస్తారు. అదే సంకేతంలో ${m[3]}ను ఎలా రాస్తారు?` : `एक निश्चित कूट भाषा में ${m[1]} को ${m[2]} लिखा जाता है। उसी कूट में ${m[3]} को कैसे लिखा जाएगा?` },
  { id: 'coding-position', subject: 'reasoning', re: /^If A = (\d+), B = (\d+) … Z = (\d+), how is ([A-Z]+) coded\?$/, tr: (m, l) => l === 'te'
    ? `A = ${m[1]}, B = ${m[2]} … Z = ${m[3]} అయితే, ${m[4]}ను ఏ సంకేతంతో రాస్తారు?` : `यदि A = ${m[1]}, B = ${m[2]} … Z = ${m[3]} है, तो ${m[4]} को किस कूट में लिखा जाएगा?` },
  { id: 'coding-sum', subject: 'reasoning', re: /^If each letter is coded as its position in the alphabet \(A = 1 … Z = 26\) and a word's code is the sum of its letters, what is the code for ([A-Z]+)\?$/, tr: (m, l) => l === 'te'
    ? `ప్రతి అక్షరాన్ని ఆంగ్ల అక్షరమాలలో దాని స్థానంతో (A = 1 … Z = 26) సంకేతీకరిస్తే, ఒక పదం సంకేతం దాని అక్షరాల మొత్తం అయితే, ${m[1]} సంకేతం ఎంత?`
    : `यदि प्रत्येक अक्षर को वर्णमाला में उसके स्थान (A = 1 … Z = 26) से कूटबद्ध किया जाए और किसी शब्द का कूट उसके अक्षरों का योग हो, तो ${m[1]} का कूट क्या है?` },
  { id: 'alphabet-nth', subject: 'reasoning', re: /^Which is the (\d+)(?:st|nd|rd|th) letter from the (left|right) end of the English alphabet\?$/, tr: (m, l) => l === 'te'
    ? `ఆంగ్ల అక్షరమాలలో ${m[2] === 'left' ? 'ఎడమ' : 'కుడి'} చివర నుండి ${m[1]}వ అక్షరం ఏది?` : `अंग्रेज़ी वर्णमाला के ${m[2] === 'left' ? 'बाएँ' : 'दाएँ'} छोर से ${m[1]}वाँ अक्षर कौन-सा है?` },
  { id: 'alphabet-move', subject: 'reasoning', re: /^In the English alphabet, which letter is (\d+)(?:st|nd|rd|th) to the (left|right) of the (\d+)(?:st|nd|rd|th) letter from the (left|right)\?$/, tr: (m, l) => l === 'te'
    ? `ఆంగ్ల అక్షరమాలలో, ${m[4] === 'left' ? 'ఎడమ' : 'కుడి'} వైపు నుండి ${m[3]}వ అక్షరానికి ${m[2] === 'left' ? 'ఎడమ' : 'కుడి'} వైపున ${m[1]}వ అక్షరం ఏది?`
    : `अंग्रेज़ी वर्णमाला में, ${m[4] === 'left' ? 'बाएँ' : 'दाएँ'} से ${m[3]}वें अक्षर के ${m[2] === 'left' ? 'बाएँ' : 'दाएँ'} ओर ${m[1]}वाँ अक्षर कौन-सा है?` },
  { id: 'analogy-number', subject: 'reasoning', re: /^(\d+) : (\d+) :: (\d+) : \?$/, tr: (m) => `${m[1]} : ${m[2]} :: ${m[3]} : ?` },
  { id: 'analogy-letter', subject: 'reasoning', re: /^([A-Z]+) : ([A-Z]+) :: ([A-Z]+) : \?$/, tr: (m) => `${m[1]} : ${m[2]} :: ${m[3]} : ?` },
  { id: 'odd-one', subject: 'reasoning', re: /^Find the odd one out: ([\d\s,]+)$/, tr: (m, l) => l === 'te' ? `వేరుగా ఉన్న దాన్ని కనుగొనండి: ${m[1]}` : `भिन्न को चुनिए: ${m[1]}` },
  { id: 'direction', subject: 'reasoning', re: /^Ravi walks (\d+) m (North|South|East|West)((?:, then turns (?:right|left) and walks \d+ m)*)\. (In which direction is he now from the starting point\?|How far is he from the starting point\?)$/, tr: (m, l) => {
    const steps = [...m[3].matchAll(/, then turns (right|left) and walks (\d+) m/g)];
    let s: string;
    if (l === 'te') {
      s = `రవి ${DIRW[m[2]].te} వైపు ${m[1]} మీ. నడిచాడు` + steps.map((x) => `, తర్వాత ${x[1] === 'right' ? 'కుడి' : 'ఎడమ'} వైపు తిరిగి ${x[2]} మీ. నడిచాడు`).join('') + '. ';
      s += m[4].startsWith('How far') ? 'బయలుదేరిన స్థానం నుండి అతను ఎంత దూరంలో ఉన్నాడు?' : 'బయలుదేరిన స్థానం నుండి అతను ఇప్పుడు ఏ దిశలో ఉన్నాడు?';
    } else {
      s = `रवि ${m[1]} मी ${DIRW[m[2]].hi} की ओर चलता है` + steps.map((x) => `, फिर ${x[1] === 'right' ? 'दाएँ' : 'बाएँ'} मुड़कर ${x[2]} मी चलता है`).join('') + '। ';
      s += m[4].startsWith('How far') ? 'वह प्रारंभिक बिंदु से कितनी दूर है?' : 'वह प्रारंभिक बिंदु से अब किस दिशा में है?';
    }
    return s;
  } },
  { id: 'clock-angle', subject: 'reasoning', re: /^What is the smaller angle between the hour and minute hands at (\d+):(\d\d)\?$/, tr: (m, l) => l === 'te'
    ? `${m[1]}:${m[2]} గంటలకు గడియారంలో గంటల ముల్లు, నిమిషాల ముల్లు మధ్య ఉండే చిన్న కోణం ఎంత?` : `${m[1]}:${m[2]} बजे घड़ी की घंटे और मिनट की सुइयों के बीच का छोटा कोण कितना होगा?` },
  { id: 'day-of-week', subject: 'reasoning', re: /^If today is (Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday), what day will it be after (\d+) days\?$/, tr: (m, l) => l === 'te'
    ? `ఈ రోజు ${OPT[m[1]].te} అయితే, ${m[2]} రోజుల తర్వాత ఏ వారం అవుతుంది?` : `यदि आज ${OPT[m[1]].hi} है, तो ${m[2]} दिन बाद कौन-सा दिन होगा?` },
  { id: 'rank-right', subject: 'reasoning', re: /^In a row of (\d+) students, Arjun is (\d+)(?:st|nd|rd|th) from the left\. What is his position from the right\?$/, tr: (m, l) => l === 'te'
    ? `${m[1]} మంది విద్యార్థుల వరుసలో అర్జున్ ఎడమ వైపు నుండి ${m[2]}వ స్థానంలో ఉన్నాడు. కుడి వైపు నుండి అతని స్థానం ఎంత?`
    : `${m[1]} विद्यार्थियों की एक पंक्ति में अर्जुन बाएँ से ${m[2]}वें स्थान पर है। दाएँ से उसका स्थान कौन-सा है?` },
  { id: 'rank-total', subject: 'reasoning', re: /^In a row, Riya is (\d+)(?:st|nd|rd|th) from the left and (\d+)(?:st|nd|rd|th) from the right\. How many people are in the row\?$/, tr: (m, l) => l === 'te'
    ? `ఒక వరుసలో రియా ఎడమ వైపు నుండి ${m[1]}వ స్థానంలో, కుడి వైపు నుండి ${m[2]}వ స్థానంలో ఉంది. ఆ వరుసలో ఎంత మంది ఉన్నారు?`
    : `एक पंक्ति में रिया बाएँ से ${m[1]}वें और दाएँ से ${m[2]}वें स्थान पर है। पंक्ति में कितने लोग हैं?` },
  { id: 'symbol-sub', subject: 'reasoning', re: /^If '×' means '\+', '÷' means '−', '\+' means '÷' and '−' means '×', find: (.+) = \?$/, tr: (m, l) => l === 'te'
    ? `'×' అంటే '+', '÷' అంటే '−', '+' అంటే '÷', '−' అంటే '×' అయితే, విలువ కనుగొనండి: ${m[1]} = ?`
    : `यदि '×' का अर्थ '+' है, '÷' का अर्थ '−' है, '+' का अर्थ '÷' है और '−' का अर्थ '×' है, तो ज्ञात कीजिए: ${m[1]} = ?` },
  { id: 'letter-series', subject: 'reasoning', re: /^Find the next\/missing term: ([A-Z?,\s]+)$/, tr: (m, l) => l === 'te' ? `తర్వాతి / లోపించిన పదాన్ని కనుగొనండి: ${m[1]}` : `अगला / लुप्त पद ज्ञात कीजिए: ${m[1]}` },
  { id: 'syllogism', subject: 'reasoning', re: /^Statements:\n(.+)\n(.+)\n\nConclusions:\nI\. (.+)\nII\. (.+)$/, tr: (m, l) => {
    const st = (s: string): string | null => {
      let x: RegExpExecArray | null;
      const n = (w: string) => SYL_NOUN[w]?.[l] ?? null;
      if ((x = /^All ([a-z]+) are ([a-z]+)\.$/.exec(s))) { const a = n(x[1]), b = n(x[2]); return a && b ? (l === 'te' ? `అన్ని ${a} ${b}.` : `सभी ${a} ${b} हैं।`) : null; }
      if ((x = /^Some ([a-z]+) are not ([a-z]+)\.$/.exec(s))) { const a = n(x[1]), b = n(x[2]); return a && b ? (l === 'te' ? `కొన్ని ${a} ${b} కావు.` : `कुछ ${a} ${b} नहीं हैं।`) : null; }
      if ((x = /^Some ([a-z]+) are ([a-z]+)\.$/.exec(s))) { const a = n(x[1]), b = n(x[2]); return a && b ? (l === 'te' ? `కొన్ని ${a} ${b}.` : `कुछ ${a} ${b} हैं।`) : null; }
      if ((x = /^No ([a-z]+) is ([a-z]+)\.$/.exec(s))) { const a = n(x[1]), b = n(x[2]); return a && b ? (l === 'te' ? `ఏ ${a} ${b} కావు.` : `कोई ${a} ${b} नहीं है।`) : null; }
      return null;
    };
    const parts = [m[1], m[2], m[3], m[4]].map(st); if (parts.some((p) => !p)) return null;
    return l === 'te' ? `ప్రవచనాలు:\n${parts[0]}\n${parts[1]}\n\nనిర్ధారణలు:\nI. ${parts[2]}\nII. ${parts[3]}` : `कथन:\n${parts[0]}\n${parts[1]}\n\nनिष्कर्ष:\nI. ${parts[2]}\nII. ${parts[3]}`;
  } },
  { id: 'inequality', subject: 'reasoning', re: /^Statement: ([A-Z ≥≤><=]+)\n\nConclusion: ([A-Z ≥≤><=]+)\nDoes the conclusion definitely follow\?$/, tr: (m, l) => l === 'te'
    ? `ప్రవచనం: ${m[1]}\n\nనిర్ధారణ: ${m[2]}\nఈ నిర్ధారణ ఖచ్చితంగా సరైనదేనా?` : `कथन: ${m[1]}\n\nनिष्कर्ष: ${m[2]}\nक्या यह निष्कर्ष निश्चित रूप से सत्य है?` },
  // ---------------- Bank pattern (IBPS) ----------------
  { id: 'bank-simplify', subject: 'bank', re: /^Find the value of \?\n\n(.+)$/, tr: (m, l) => {
    const e = bankExpr(m[1], l); if (!e) return null;
    return (l === 'te' ? '? విలువను కనుగొనండి.' : '? का मान ज्ञात कीजिए।') + '\n\n' + e;
  } },
  { id: 'bank-approx', subject: 'bank', re: /^Find the approximate value of \?\n\n(.+)$/, tr: (m, l) => {
    const e = bankExpr(m[1], l); if (!e) return null;
    return (l === 'te' ? '? యొక్క సుమారు విలువను కనుగొనండి.' : '? का लगभग मान ज्ञात कीजिए।') + '\n\n' + e;
  } },
  { id: 'bank-series-wrong', subject: 'bank', re: /^Find the wrong number in the following series\.\n\n([\d\s,.?\-]+)$/, tr: (m, l) => (l === 'te' ? 'కింది శ్రేణిలో తప్పు సంఖ్యను కనుగొనండి.' : 'निम्नलिखित श्रृंखला में गलत संख्या ज्ञात कीजिए।') + '\n\n' + m[1] },
  { id: 'bank-series-missing', subject: 'bank', re: /^What will come in place of the question mark \(\?\) in the following series\?\n\n([\d\s,.?\-]+)$/, tr: (m, l) => (l === 'te' ? 'కింది శ్రేణిలో ప్రశ్నార్థక గుర్తు (?) స్థానంలో ఏమి వస్తుంది?' : 'निम्नलिखित श्रृंखला में प्रश्नवाचक चिह्न (?) के स्थान पर क्या आएगा?') + '\n\n' + m[1] },
  { id: 'bank-quadratic', subject: 'bank', re: /^In the following question, two equations numbered I and II are given\. Solve both the equations and mark the correct relation between x and y\.\n\nI\. ([^\n]+)\nII\. ([^\n]+)$/, tr: (m, l) => (l === 'te'
    ? 'కింది ప్రశ్నలో I మరియు II అనే రెండు సమీకరణాలు ఇవ్వబడ్డాయి. రెండు సమీకరణాలను సాధించి, x మరియు y మధ్య సరైన సంబంధాన్ని గుర్తించండి.'
    : 'निम्नलिखित प्रश्न में I और II से अंकित दो समीकरण दिए गए हैं। दोनों समीकरणों को हल कीजिए और x तथा y के बीच सही संबंध बताइए।') + `\n\nI. ${m[1]}\nII. ${m[2]}` },
  { id: 'bank-quantity', subject: 'bank', re: /^Quantity I: ([^\n]+)\nQuantity II: ([^\n]+)\n\nCompare the two quantities\.$/, tr: (m, l) => {
    const a = qtyLine(m[1], l), b = qtyLine(m[2], l); if (!a || !b) return null;
    return l === 'te' ? `పరిమాణం I: ${a}\nపరిమాణం II: ${b}\n\nరెండు పరిమాణాలను పోల్చండి.` : `मात्रा I: ${a}\nमात्रा II: ${b}\n\nदोनों मात्राओं की तुलना कीजिए।`;
  } },
  { id: 'bank-inequality', subject: 'bank', re: /^Statement: ([^\n]+)\n\nConclusions:\nI\. ([^\n]+)\nII\. ([^\n]+)$/, tr: (m, l) => l === 'te'
    ? `ప్రవచనం: ${m[1]}\n\nనిర్ధారణలు:\nI. ${m[2]}\nII. ${m[3]}` : `कथन: ${m[1]}\n\nनिष्कर्ष:\nI. ${m[2]}\nII. ${m[3]}` },
  { id: 'bank-inequality-coded', subject: 'bank', re: /^In the following questions, the symbols ([^\n]+?) are used with the following meanings:\n([^\n]+)\n\nStatement: ([^\n]+)\n\nConclusions:\nI\. ([^\n]+)\nII\. ([^\n]+)$/, tr: (m, l) => {
    const mean = m[2].replace(/\.$/, '').split(', ').map((p) => { const x = /^(\S+) means (\S+)$/.exec(p); return x ? (l === 'te' ? `${x[1]} అంటే ${x[2]}` : `${x[1]} का अर्थ ${x[2]} है`) : null; });
    if (mean.some((x) => !x) || mean.length < 2) return null;
    return l === 'te'
      ? `కింది ప్రశ్నలలో ${m[1]} గుర్తులను ఈ అర్థాలతో వాడారు:\n${mean.join(', ')}.\n\nప్రవచనం: ${m[3]}\n\nనిర్ధారణలు:\nI. ${m[4]}\nII. ${m[5]}`
      : `निम्नलिखित प्रश्नों में ${m[1]} चिह्नों का प्रयोग इन अर्थों में किया गया है:\n${mean.join(', ')}।\n\nकथन: ${m[3]}\n\nनिष्कर्ष:\nI. ${m[4]}\nII. ${m[5]}`;
  } },
  { id: 'bank-syllogism', subject: 'bank', re: /^Statements:\n([^\n]+(?:\n[^\n]+){1,3})\n\nConclusions:\nI\. ([^\n]+)\nII\. ([^\n]+)$/, tr: (m, l) => {
    const sts = m[1].split('\n').map((x) => bankSylLine(x, l)); const c1 = bankSylLine(m[2], l), c2 = bankSylLine(m[3], l);
    if (sts.some((x) => !x) || !c1 || !c2) return null;
    return l === 'te' ? `ప్రవచనాలు:\n${sts.join('\n')}\n\nనిర్ధారణలు:\nI. ${c1}\nII. ${c2}` : `कथन:\n${sts.join('\n')}\n\nनिष्कर्ष:\nI. ${c1}\nII. ${c2}`;
  } },
];

export interface GenTr { id: string; q: string; opts: string[] }

/** Telugu / Hindi version of a generated quant / reasoning question, or null when no template matches (question stays English). */
export function genTrOf(lang: TrLang, q: { q: string; opts: string[]; subject?: string; passage?: string }): GenTr | null {
  if (q.passage) return null;
  if (q.subject && !['quant', 'reasoning', 'bankq', 'bankr'].includes(q.subject)) return null;
  for (const t of GEN_TEMPLATES) {
    const m = t.re.exec(q.q); if (!m) continue;
    const text = t.tr(m, lang); if (!text) continue; // this template cannot translate it cleanly: try the next one
    return { id: t.id, q: text, opts: q.opts.map((o) => trOption(lang, o)) };
  }
  return null;
}
