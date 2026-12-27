export interface ShortcutItem {
  id: string;
  topicId: string;
  topic: string;
  category: 'Quant' | 'Reasoning' | 'English';
  title: string;
  whenToUse: string;
  formula: string;
  steps: string[];
  exampleQ: string;
  exampleFast: string;
  timeSaved: string;
  keywords: string[];
}

export interface TopicMeta {
  id: string;
  label: string;
  category: 'Quant' | 'Reasoning' | 'English';
}

export const SHORTCUT_TOPICS: TopicMeta[] = [
  { id: 'percentages', label: 'Percentages', category: 'Quant' },
  { id: 'ratio', label: 'Ratio & Mixture', category: 'Quant' },
  { id: 'tsd', label: 'Time, Speed & Distance', category: 'Quant' },
  { id: 'work', label: 'Time & Work', category: 'Quant' },
  { id: 'interest', label: 'Simple & Compound Interest', category: 'Quant' },
  { id: 'profit', label: 'Profit & Loss', category: 'Quant' },
  { id: 'averages', label: 'Averages', category: 'Quant' },
  { id: 'series', label: 'Number Series', category: 'Reasoning' },
  { id: 'syllogisms', label: 'Syllogisms', category: 'Reasoning' },
  { id: 'coding', label: 'Coding-Decoding', category: 'Reasoning' },
  { id: 'blood', label: 'Blood Relations', category: 'Reasoning' },
  { id: 'seating', label: 'Seating Arrangement', category: 'Reasoning' },
  { id: 'grammar', label: 'English Grammar', category: 'English' },
];

export const SHORTCUTS: ShortcutItem[] = [
  {
    id: 'pct-successive',
    topicId: 'percentages',
    topic: 'Percentages',
    category: 'Quant',
    title: 'Successive Percentage Change (a + b + ab/100)',
    whenToUse: 'Two back-to-back % increases, decreases, or successive discounts.',
    formula: 'Net % = a + b + (a × b) / 100  (use − for decrease or discount)',
    steps: [
      'Write the first change as a and the second as b (with + or − sign).',
      'Add a + b, then add (a × b) / 100.',
      'For two discounts d1% and d2%, single equivalent discount = d1 + d2 − (d1 × d2)/100.',
    ],
    exampleQ: 'A price increases by 20% and then decreases by 10%. Find the net % change.',
    exampleFast: '20 + (−10) + (20 × −10)/100 = 10 − 2 = +8% increase (no need to assume 100).',
    timeSaved: 'Saves time',
    keywords: ['percentage', 'percent', 'successive', 'discount', 'increase', 'decrease', 'net change', 'population'],
  },
  {
    id: 'pct-consumption',
    topicId: 'percentages',
    topic: 'Percentages',
    category: 'Quant',
    title: 'Price Rise → Consumption Cut (Fraction Ladder)',
    whenToUse: 'Price rises by r%; how much % to cut consumption so expenditure stays the same.',
    formula: 'If price rises by 1/n → cut consumption by 1/(n + 1).  Formula: r / (100 + r) × 100%',
    steps: [
      'Convert the price increase % into a unit fraction 1/n (e.g. 25% = 1/4, 20% = 1/5).',
      'Add 1 to the denominator → 1/(n + 1) is the exact consumption reduction.',
      'Also remember the swap trick: x% of y = y% of x (e.g. 16% of 25 = 25% of 16 = 4).',
    ],
    exampleQ: 'Petrol price rises by 25%. By what % must usage be reduced to keep spend unchanged?',
    exampleFast: '25% = +1/4 → reduce by 1/(4 + 1) = 1/5 = 20%.',
    timeSaved: 'Saves time',
    keywords: ['price', 'consumption', 'expenditure', 'sugar', 'petrol', 'fraction', 'percent', 'percentage'],
  },
  {
    id: 'ratio-combine',
    topicId: 'ratio',
    topic: 'Ratio & Mixture',
    category: 'Quant',
    title: 'Combine A:B and B:C (N-Method) & Alligation Cross',
    whenToUse: 'Merging two ratios with a common term, or mixing two quantities to hit a mean price/concentration.',
    formula: 'A:B = a:b, B:C = c:d → A:B:C = (a×c) : (b×c) : (b×d)   |   Alligation: Cheaper qty : Dearer qty = (Dearer − Mean) : (Mean − Cheaper)',
    steps: [
      'For A:B:C, trace an inverted N: multiply left column, diagonal, then right column.',
      'For mixtures/alligation, place cheaper on left, dearer on right, mean in center, and subtract diagonally: the left difference (dearer − mean) is the cheaper quantity, the right difference (mean − cheaper) is the dearer quantity.',
    ],
    exampleQ: 'If A:B = 2:3 and B:C = 4:5, find A:B:C. Also: mix ₹40/kg & ₹65/kg rice to get ₹50/kg.',
    exampleFast: 'A:B:C = (2×4) : (3×4) : (3×5) = 8 : 12 : 15.  |  ₹40 rice : ₹65 rice = (65 − 50) : (50 − 40) = 15 : 10 = 3 : 2.',
    timeSaved: 'Saves time',
    keywords: ['ratio', 'proportion', 'combine', 'mixture', 'alligation', 'milk', 'water', 'mean price'],
  },
  {
    id: 'tsd-avg',
    topicId: 'tsd',
    topic: 'Time, Speed & Distance',
    category: 'Quant',
    title: 'Equal-Distance Average Speed & Train Crossing',
    whenToUse: 'Round-trip / equal-distance average speed, or a train crossing a pole or platform.',
    formula: 'Avg Speed = 2xy / (x + y)   |   km/h × (5/18) = m/s   |   Time = (L_train + L_platform) / Speed',
    steps: [
      'Never average two speeds as (x+y)/2 for equal distances — always use 2xy / (x + y).',
      'For trains: total distance = train length + platform length (only the train length when crossing a pole or a person); convert m/s to km/h by multiplying by 18/5.',
      'For early/late arrival: Distance = (s1 × s2 / |s1 − s2|) × time difference (in hours).',
    ],
    exampleQ: 'A train 180 m long crosses a 220 m platform in 20 s. Find its speed in km/h.',
    exampleFast: 'Total distance = 180 + 220 = 400 m → Speed = 400 / 20 = 20 m/s → 20 × (18/5) = 72 km/h.',
    timeSaved: 'Saves time',
    keywords: ['speed', 'distance', 'time', 'train', 'platform', 'average speed', 'km/h', 'm/s', 'early', 'late', 'boat', 'stream'],
  },
  {
    id: 'work-lcm',
    topicId: 'work',
    topic: 'Time & Work',
    category: 'Quant',
    title: 'LCM Unit-Work Method (Zero Fractions)',
    whenToUse: 'Any Time & Work or Pipes & Cisterns problem with 2–3 workers/taps.',
    formula: 'Total Work = LCM(days)   |   Daily Efficiency = Total Work / days   |   M1·D1·H1 / W1 = M2·D2·H2 / W2',
    steps: [
      'Take the LCM of given days as Total Work (in units).',
      'Divide Total Work by each person’s days to get their 1-day units (use − for an emptying pipe).',
      'Divide Total Work by combined daily units to get the exact answer without fractions.',
    ],
    exampleQ: 'A finishes a job in 12 days and B in 15 days. How many days together?',
    exampleFast: 'LCM(12, 15) = 60 units. A = 5 u/day, B = 4 u/day → Together = 9 u/day → 60 / 9 = 6⅔ days.',
    timeSaved: 'Saves time',
    keywords: ['time and work', 'work', 'days', 'pipes', 'cistern', 'tank', 'efficiency', 'workers', 'men', 'lcm'],
  },
  {
    id: 'interest-ci-si',
    topicId: 'interest',
    topic: 'Simple & Compound Interest',
    category: 'Quant',
    title: 'CI − SI Difference & 2:1 / 3:3:1 Ratio Method',
    whenToUse: 'Finding CI − SI difference for 2 or 3 years, or computing CI quickly without powers.',
    formula: '2 yrs CI − SI = P(r/100)²   |   3 yrs CI − SI = P(r/100)²(3 + r/100)   |   CI Ratios: 2:1 (2 yrs), 3:3:1 (3 yrs)',
    steps: [
      'For 2-year CI−SI difference, just compute P × (r/100)² in one line.',
      'For 3-year CI, take r% of P (= a), r% of a (= b), r% of b (= c), then compute 3a + 3b + c.',
    ],
    exampleQ: 'Find CI on ₹8,000 at 10% p.a. for 3 years (and 2-year CI − SI on ₹10,000 at 10%).',
    exampleFast: '10% steps: 800 → 80 → 8. Apply 3:3:1 → 3(800) + 3(80) + 1(8) = ₹2,648.  |  2-yr diff = 10,000 × 0.01 = ₹100.',
    timeSaved: 'Saves time',
    keywords: ['interest', 'compound', 'simple', 'ci', 'si', 'difference', 'principal', 'rate', 'amount', 'years'],
  },
  {
    id: 'profit-loss',
    topicId: 'profit',
    topic: 'Profit & Loss',
    category: 'Quant',
    title: 'CP:MP Direct Ratio, Same-SP Loss & False Weight',
    whenToUse: 'Marked price + discount problems, two items sold at same SP, or dishonest dealer.',
    formula: 'CP : MP = (100 − d%) : (100 + p%)   |   Same SP (+x%, −x%) = Loss of x²/100 %   |   False weight gain % = (Error / True weight given) × 100%',
    steps: [
      'Whenever discount d% and profit p% are both given, write CP:MP = (100 − d) : (100 + p) directly.',
      'If two items have the same SP with +x% profit and −x% loss, the net result is always a loss of x²/100 %.',
      'For a dishonest dealer using less weight: gain % = (short weight / actual weight given to the customer) × 100. E.g. gives 900 g for 1 kg → gain = 100/900 × 100 = 11.1%.',
    ],
    exampleQ: 'A shopkeeper gives 20% discount and still earns 20% profit. How much % above CP is MP?',
    exampleFast: 'CP : MP = (100 − 20) : (100 + 20) = 80 : 120 = 2 : 3 → MP is 1/2 = 50% above CP.',
    timeSaved: 'Saves time',
    keywords: ['profit', 'loss', 'discount', 'marked price', 'mp', 'cp', 'sp', 'cost price', 'selling price', 'dishonest', 'weight'],
  },
  {
    id: 'averages-replace',
    topicId: 'averages',
    topic: 'Averages',
    category: 'Quant',
    title: 'Replacement Shortcut & Consecutive-Series Middle Term',
    whenToUse: 'One person/item leaves and a new one joins, or average of consecutive/AP numbers.',
    formula: 'New = Old ± (n × Δavg)   |   Consecutive / AP Average = (First + Last) / 2',
    steps: [
      'Multiply total count n by the change in average (Δavg) — that equals the exact difference between new and old.',
      'Add if average increased; subtract if average decreased.',
      'For any arithmetic progression (consecutive, even, odd, multiples), average = (first + last) / 2.',
    ],
    exampleQ: 'Average weight of 8 people rises by 2.5 kg when a 50 kg person is replaced. Find the new person’s weight.',
    exampleFast: 'New = 50 + (8 × 2.5) = 50 + 20 = 70 kg (zero total-sum multiplication).',
    timeSaved: 'Saves time',
    keywords: ['average', 'averages', 'mean', 'replaced', 'replacement', 'weight', 'age', 'consecutive', 'innings', 'runs'],
  },
  {
    id: 'series-scan',
    topicId: 'series',
    topic: 'Number Series',
    category: 'Reasoning',
    title: '3-Step Difference, Ratio & Square/Cube Scan',
    whenToUse: 'Missing number or wrong-number series in Banking, SSC, Railways & Police exams.',
    formula: 'Step 1: Check 1st & 2nd differences → Step 2: If jumps > 2×, test ×a ± b → Step 3: Check n² ± 1, n³ ± n, or alternate terms',
    steps: [
      'Write differences between adjacent terms right below the series — most exam series follow a pattern in the 1st or 2nd differences.',
      'If numbers grow rapidly, divide consecutive terms mentally to spot ×2±1, ×3±2, or ×1.5, ×2, ×2.5.',
      'If numbers bounce up and down, split odd positions and even positions into two separate series.',
    ],
    exampleQ: 'Find the next number: 2, 6, 12, 20, 30, ?',
    exampleFast: '1st differences: +4, +6, +8, +10 → next difference is +12 → 30 + 12 = 42.',
    timeSaved: 'Saves time',
    keywords: ['number series', 'series', 'missing number', 'wrong number', 'sequence', 'pattern', 'next number'],
  },
  {
    id: 'syllogism-100-50',
    topicId: 'syllogisms',
    topic: 'Syllogisms',
    category: 'Reasoning',
    title: '100–50 Income-Expense Method (Zero Venn Errors)',
    whenToUse: 'All / Some / No / Some-not statement-conclusion questions.',
    formula: 'All (100, 50) · Some (50, 50) · No (100, 100) · Some not (50, 100)  |  Middle term must be 100 at least once',
    steps: [
      'Assign values: Subject of All/No = 100, Some/Some-not = 50; Predicate of Positive = 50, Negative = 100.',
      'To connect two statements, the common middle term must score 100 in at least one statement.',
      'Check signs (+ & + → +, + & − → −, − & − → no link) and ensure no conclusion spends 100 from an income of 50.',
    ],
    exampleQ: 'Statements: All pens are books. All books are bags. Conclusions: (I) All pens are bags. (II) All bags are pens.',
    exampleFast: 'Books = 50 & 100 (connects!). Pens=100, Bags=50 → (I) spends 100,50 (True). (II) needs Bags=100 from 50 (False).',
    timeSaved: 'Saves time',
    keywords: ['syllogism', 'syllogisms', 'all', 'some', 'no', 'conclusion', 'statement', 'venn', 'either or'],
  },
  {
    id: 'coding-ejoty',
    topicId: 'coding',
    topic: 'Coding-Decoding',
    category: 'Reasoning',
    title: 'EJOTY Anchor & Opposite-Letter 27 Rule',
    whenToUse: 'Letter-shift, number-coding, or reverse-alphabet coding questions.',
    formula: 'E=5, J=10, O=15, T=20, Y=25   |   Opposite letter position = 27 − pos (A↔Z, B↔Y, M↔N)',
    steps: [
      'Use EJOTY to find any letter’s rank quickly instead of counting from A.',
      'Test the first and last letters first: check constant shift (+2, −3), alternating shift, or sum = 27 (opposite pair).',
      'Eliminate options using just the 1st and last coded letters — no need to decode the middle.',
    ],
    exampleQ: 'If CAT is coded as XZG, how is DOG coded?',
    exampleFast: 'C(3)+X(24)=27, A(1)+Z(26)=27, T(20)+G(7)=27 (opposites). So D(4)→23(W), O(15)→12(L), G(7)→20(T) = WLT.',
    timeSaved: 'Saves time',
    keywords: ['coding', 'decoding', 'ejoty', 'alphabet', 'letter', 'opposite', 'code', 'shift'],
  },
  {
    id: 'blood-backwards',
    topicId: 'blood',
    topic: 'Blood Relations',
    category: 'Reasoning',
    title: 'Read Backwards from "My" + 3-Symbol Tree',
    whenToUse: 'Pointing-to-a-photo or coded blood-relation puzzles.',
    formula: '+ Male · − Female · = Married · | Parent → Child   |   Start at "my" and walk backwards',
    steps: [
      'In pointing questions, jump straight to the word "my" and resolve one link at a time moving outward.',
      'Never assume gender from a name — mark + or − only when a relation explicitly states it.',
      'Keep same generation on one horizontal line (siblings/spouses) and parents one row above.',
    ],
    exampleQ: 'Pointing to a boy, Ravi said, "He is the son of my mother’s only brother." How is the boy related to Ravi?',
    exampleFast: 'Start at "my" (Ravi) → mother → mother’s only brother (maternal uncle) → his son = Cousin.',
    timeSaved: 'Saves time',
    keywords: ['blood', 'relation', 'relations', 'pointing', 'family', 'mother', 'father', 'brother', 'sister', 'uncle', 'cousin'],
  },
  {
    id: 'seating-anchor',
    topicId: 'seating',
    topic: 'Seating Arrangement',
    category: 'Reasoning',
    title: 'Most-Constrained Anchor + Parallel Two-Case Rule',
    whenToUse: 'Circular, linear, or parallel-row seating puzzles in IBPS, SBI, SSC & RRB.',
    formula: 'Facing Center: Left = Clockwise, Right = Anti-clockwise  |  Facing Outside: reversed',
    steps: [
      'Scan all clues first and place the person with the most direct left/right links at the bottom (6 o’clock).',
      'When a clue allows 2 positions, draw 2 tiny diagrams side by side — never guess and erase.',
      'Park negative clues ("A is not next to B") as short side notes until the final elimination step.',
    ],
    exampleQ: 'Six friends sit around a circle facing center. A is 2nd to the left of B.',
    exampleFast: 'Put B at 6 o’clock. Facing center → left is clockwise → count 2 seats clockwise (6 → 7 → 8) → A sits at 8 o’clock.',
    timeSaved: 'Saves time',
    keywords: ['seating', 'arrangement', 'circle', 'circular', 'linear', 'row', 'facing center', 'puzzle', 'left', 'right'],
  },
  {
    id: 'grammar-sva',
    topicId: 'grammar',
    topic: 'English Grammar',
    category: 'English',
    title: 'Subject-Verb Agreement & Correlative Pairs',
    whenToUse: 'Error spotting, sentence improvement & fill-in-the-blanks.',
    formula: 'as well as / along with → 1st subject  |  neither…nor / either…or → nearest subject  |  No sooner…than · Hardly…when',
    steps: [
      'Cross out phrases after "as well as", "along with", "together with" — match the verb to the first subject.',
      'With "neither…nor", "either…or", "not only…but also", match the verb to the subject closest to the verb.',
      'Check correlative pairs instantly: No sooner → than; Hardly/Scarcely → when; Although → yet (never "but").',
    ],
    exampleQ: 'Spot the correct verb: "Neither the manager nor the clerks (was / were) present."',
    exampleFast: 'Nearest subject to the verb is "clerks" (plural) → use "were".',
    timeSaved: 'Saves time',
    keywords: ['grammar', 'english', 'error', 'spotting', 'subject', 'verb', 'neither', 'nor', 'either', 'no sooner', 'hardly', 'tense', 'conditional'],
  },
];

export interface LiveCalcResult {
  label: string;
  answer: string;
  detail: string;
}

/** Lightweight instant solver for common numeric queries typed into the Shortcut Finder. */
export function tryInstantCalc(query: string): LiveCalcResult | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;

  // 1. km/h to m/s
  const kmh = q.match(/(\d+(?:\.\d+)?)\s*km\/?h\s*(?:to|in)\s*m\/?s/);
  if (kmh) {
    const v = parseFloat(kmh[1]);
    const ms = (v * 5) / 18;
    return {
      label: 'Instant Conversion',
      answer: `${Number(ms.toFixed(2))} m/s`,
      detail: `${v} × (5 / 18) = ${Number(ms.toFixed(2))} m/s`,
    };
  }

  // 2. m/s to km/h
  const msToKmh = q.match(/(\d+(?:\.\d+)?)\s*m\/?s\s*(?:to|in)\s*km\/?h/);
  if (msToKmh) {
    const v = parseFloat(msToKmh[1]);
    const res = (v * 18) / 5;
    return {
      label: 'Instant Conversion',
      answer: `${Number(res.toFixed(2))} km/h`,
      detail: `${v} × (18 / 5) = ${Number(res.toFixed(2))} km/h`,
    };
  }

  // 3. Average speed for two speeds
  if (/avg|average/.test(q) && /speed/.test(q)) {
    const nums = q.match(/\d+(?:\.\d+)?/g);
    if (nums && nums.length >= 2) {
      const x = parseFloat(nums[0]);
      const y = parseFloat(nums[1]);
      if (x > 0 && y > 0) {
        const ans = (2 * x * y) / (x + y);
        return {
          label: 'Instant Average Speed',
          answer: `${Number(ans.toFixed(2))} km/h`,
          detail: `2 × ${x} × ${y} / (${x} + ${y}) = ${Number(ans.toFixed(2))}`,
        };
      }
    }
  }

  // 4. Successive discounts or % changes
  if (/successive|discount/.test(q)) {
    const nums = q.match(/-?\d+(?:\.\d+)?/g);
    if (nums && nums.length >= 2) {
      const a = parseFloat(nums[0]);
      const b = parseFloat(nums[1]);
      if (/discount/.test(q)) {
        const eq = a + b - (a * b) / 100;
        return {
          label: 'Single Equivalent Discount',
          answer: `${Number(eq.toFixed(2))}%`,
          detail: `${a} + ${b} − (${a} × ${b})/100 = ${Number(eq.toFixed(2))}%`,
        };
      } else {
        const net = a + b + (a * b) / 100;
        return {
          label: 'Net Successive Change',
          answer: `${net >= 0 ? '+' : ''}${Number(net.toFixed(2))}%`,
          detail: `${a} + ${b} + (${a} × ${b})/100 = ${Number(net.toFixed(2))}%`,
        };
      }
    }
  }

  // 5. Two workers A in X days, B in Y days
  if (/day|work/.test(q)) {
    const nums = q.match(/\d+(?:\.\d+)?/g);
    if (nums && nums.length >= 2) {
      const a = parseFloat(nums[0]);
      const b = parseFloat(nums[1]);
      if (a > 0 && b > 0 && a <= 365 && b <= 365) {
        const together = (a * b) / (a + b);
        return {
          label: 'Together Time (A + B)',
          answer: `${Number(together.toFixed(2))} days`,
          detail: `(${a} × ${b}) / (${a} + ${b}) = ${Number(together.toFixed(2))} days`,
        };
      }
    }
  }

  return null;
}

export function searchShortcuts(query: string, topicId: string | null): ShortcutItem[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    if (topicId) return SHORTCUTS.filter((s) => s.topicId === topicId);
    return SHORTCUTS.slice(0, 2);
  }
  const tokens = q.split(/[^a-z]+/).filter((t) => t.length >= 3 && !['and', 'the', 'for', 'with', 'find', 'what', 'how'].includes(t));
  const scored = SHORTCUTS.map((item) => {
    let score = 0;
    const hay = [item.topic, item.title, item.whenToUse, item.formula, ...item.keywords].join(' ').toLowerCase();
    if (hay.includes(q)) score += 10;
    for (const kw of item.keywords) {
      if (q.includes(kw)) score += 6;
    }
    for (const t of tokens) {
      if (item.topic.toLowerCase().includes(t)) score += 5;
      else if (item.keywords.some((k) => k.includes(t))) score += 4;
      else if (hay.includes(t)) score += 2;
    }
    return { item, score };
  })
    .filter((x) => x.score >= 4)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 3).map((x) => x.item);
}
