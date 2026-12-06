// Learn content: simple-language lessons with several methods per topic.
export interface Lesson { concept: string; formulas?: string[]; methods: { name: string; how: string[] }[]; tricks?: string[]; mistakes?: string[] }
const L = (concept: string, methods: [string, string[]][], formulas: string[] = [], tricks: string[] = [], mistakes: string[] = []): Lesson => ({ concept, methods: methods.map(([name, how]) => ({ name, how })), formulas, tricks, mistakes });

export const LESSONS: Record<string, Lesson> = {
  // ---------------- Quant ----------------
  'quant/Percentages': L('Percent means "out of 100". 25% of something is 25 parts out of every 100 parts. Most percentage questions are really fraction questions in disguise.', [
    ['Standard method', ['Write the percent as p/100.', 'Multiply by the quantity.', 'For change: (new − old) ÷ old × 100.']],
    ['Fraction shortcut', ['Learn the table: 50% = 1/2, 25% = 1/4, 20% = 1/5, 12.5% = 1/8, 16⅔% = 1/6, 33⅓% = 1/3, 37.5% = 3/8, 62.5% = 5/8.', 'Then 37.5% of 640 = 3/8 × 640 = 240 — no long multiplication.']],
    ['Take-100 (visual) method', ['Assume the starting value is 100.', 'Apply each change step by step (100 → 120 → 108).', 'The final number minus 100 is the net % change.']],
  ], ['x% of y = y% of x', 'Successive change: a + b + ab/100', '% change = change ÷ original × 100', 'If A is r% more than B, B is r/(100 + r) × 100% less than A'], ['10% of anything: move the decimal one place left. 5% is half of that.', 'Population/price after n years: P(1 ± r/100)ⁿ.'], ['Dividing by the new value instead of the original value.', 'Adding successive percentages directly.']),
  'quant/Profit & Loss': L('Profit = Selling Price − Cost Price. Profit % is always calculated on the cost price unless the question says otherwise. Discount is always calculated on the marked price.', [
    ['Standard method', ['Find CP and SP.', 'Profit % = (SP − CP) ÷ CP × 100.', 'For discounts: SP = MP × (100 − d)/100.']],
    ['Multiplier method', ['A 20% profit means SP = 1.2 × CP; a 10% loss means SP = 0.9 × CP.', 'Chain multipliers: mark up 25% then 10% discount → 1.25 × 0.9 = 1.125 → 12.5% profit.']],
    ['Take CP = 100', ['Let CP = 100. Then MP, SP and profit follow directly as plain numbers.', 'Scale up at the end if actual values are needed.']],
  ], ['Profit % = P/CP × 100', 'SP = CP(100 + P%)/100', 'Two discounts a%, b% = a + b − ab/100', 'False weight gain % = error/(true − error) × 100'], ['Selling two items at the same SP, one at x% profit and one at x% loss, always gives a loss of x²/100 %.'], ['Calculating profit % on SP.', 'Treating discount as percentage of CP.']),
  'quant/Simple & Compound Interest': L('Simple interest is the same every year because it is always calculated on the original principal. Compound interest grows faster because each year\'s interest also earns interest.', [
    ['Standard method', ['SI = P × R × T / 100.', 'CI: A = P(1 + R/100)^T, then CI = A − P.']],
    ['Year-by-year method', ['For 2–3 years, write each year\'s interest: year 1 on P, year 2 on (P + year 1 interest)…', 'Add them up — easy with round rates like 10%.']],
    ['Difference shortcut', ['2 years: CI − SI = P(R/100)².', '3 years: CI − SI = P(R/100)²(3 + R/100).']],
  ], ['SI = PRT/100', 'A = P(1 + R/100)^T', 'Half-yearly: rate R/2, time 2T', 'Effective rate for 2 years at R%: 2R + R²/100'], ['At 10% CI the amount multiplies by 1.1, 1.21, 1.331 for 1, 2, 3 years.'], ['Giving the amount when the question asks for interest.', 'Using SI formula for CI questions.']),
  'quant/Ratio & Proportion': L('A ratio compares two quantities by division. 3 : 5 means for every 3 parts of the first there are 5 parts of the second. Treat each "part" as an unknown unit.', [
    ['Unit (parts) method', ['Add the ratio terms to get total parts.', 'One part = total ÷ parts.', 'Multiply each term by one part.']],
    ['Fraction method', ['A\'s share = A\'s term ÷ sum of terms × total.']],
    ['Option elimination', ['Each person\'s share must be a multiple of their ratio term — drop options that are not.']],
  ], ['a : b = c : d ⇔ ad = bc', 'Compound ratio of a:b and c:d = ac : bd', 'Mean proportional of a and b = √(ab)'], ['To combine A:B = 2:3 and B:C = 4:5, make B equal: 8:12:15.'], ['Adding a number to both terms does not keep the ratio the same.']),
  'quant/Averages': L('Average = total ÷ number of items. It is the "balancing point" of the data. Most average questions become easy if you work with totals instead of averages.', [
    ['Totals method', ['Convert every average into a total (average × count).', 'Add or subtract totals as needed, then divide.']],
    ['Deviation shortcut', ['When one item joins or leaves, compare it with the old average.', 'New item = new average + (change in average × old count).']],
  ], ['Average = Sum/n', 'Average of first n natural numbers = (n + 1)/2', 'Average speed for equal distances = 2xy/(x + y)'], ['For evenly spaced numbers the average is simply the middle term or (first + last)/2.'], ['Averaging averages of groups with different sizes.']),
  'quant/Ages': L('Age problems use one fact: everyone gets older by the same number of years. The difference between two people\'s ages never changes.', [
    ['Algebra method', ['Let present ages be ax and bx from the ratio.', 'Form the equation after/before n years and solve for x.']],
    ['Option checking', ['Present age must fit the given ratio; add n years to test the second ratio.']],
  ], ['Age difference is constant', 'If ratio a:b becomes c:d after n years: x = n(d − c)/(ad − bc)'], [], ['Forgetting that both ages change by the same n years.']),
  'quant/Time & Work': L('Think of work as a quantity of "units". If A finishes a job in 10 days, A does 1/10 of the job each day. Rates add when people work together.', [
    ['Fraction method', ['Daily work of A = 1/a, of B = 1/b.', 'Together = 1/a + 1/b; time = 1 ÷ that.']],
    ['LCM (units) method', ['Take total work = LCM of the days (e.g. 10 and 15 → 30 units).', 'A does 3 units/day, B does 2 units/day → together 5 units/day → 6 days.']],
    ['Product-over-sum shortcut', ['Two people: time together = ab/(a + b).']],
  ], ['Together time = ab/(a + b)', 'Work = rate × time', 'Pipes: filling +, emptying −'], ['LCM method avoids fractions completely — use it in the exam hall.'], ['Averaging the number of days.', 'Forgetting to subtract the emptying pipe.']),
  'quant/Speed, Time & Distance': L('Distance = Speed × Time. When two objects move, use relative speed: add speeds if moving towards each other, subtract if moving in the same direction.', [
    ['Formula method', ['Write D = S × T and convert units first (km/h × 5/18 = m/s).']],
    ['Ratio method', ['For the same distance, time is inversely proportional to speed.', 'If speeds are 3 : 4, times are 4 : 3.']],
    ['Assume a distance', ['For average speed, assume a distance equal to the LCM of the speeds and compute total time.']],
  ], ['km/h → m/s: × 5/18', 'Train crossing pole: length/speed; platform: (train + platform)/speed', 'Downstream = b + s, upstream = b − s', 'Average speed (equal distances) = 2xy/(x + y)'], ['Memorise 36 km/h = 10 m/s, 54 = 15, 72 = 20, 90 = 25, 108 = 30.'], ['Taking the simple mean of two speeds.', 'Forgetting to add the platform/other train length.']),
  'quant/Mixtures & Alligation': L('Alligation is a quick way to find the ratio in which two things at different prices (or concentrations) must be mixed to get a given mean.', [
    ['Alligation cross', ['Write cheaper (c) and dearer (d) prices on top, mean (m) in the middle.', 'Ratio cheaper : dearer = (d − m) : (m − c).']],
    ['Weighted average', ['(c·x + d·y)/(x + y) = m; solve for x : y.']],
  ], ['Repeated replacement: final = initial × (1 − x/total)ⁿ'], [], ['Writing the differences on the wrong side of the cross.']),
  'quant/Partnership': L('Profit is shared in the ratio of (capital × time) for each partner.', [
    ['Capital × time', ['Multiply each investment by the months it stayed.', 'Simplify the ratio and divide profit.']],
  ], ['Share ∝ capital × time'], [], ['Ignoring the time for which money was invested.']),
  'quant/Number System': L('The number system covers divisibility, remainders, HCF/LCM and unit digits. Most questions can be solved by looking only at the part of the number that matters (last digit, remainder).', [
    ['Cyclicity for unit digits', ['Unit digits of powers repeat: 2 → 2, 4, 8, 6; 3 → 3, 9, 7, 1; 7 → 7, 9, 3, 1; 8 → 8, 4, 2, 6.', 'Divide the power by 4 and use the remainder (0 → last of the cycle).']],
    ['Remainder theorem', ['Remainder of a product = product of remainders (then take remainder again).']],
    ['Prime factorisation', ['HCF = lowest powers of common primes; LCM = highest powers of all primes.']],
  ], ['HCF × LCM = product of two numbers', 'Sum of first n natural numbers = n(n + 1)/2', 'Divisible by 3/9: digit sum divisible by 3/9', 'Divisible by 11: alternate digit sum difference is 0 or a multiple of 11'], ['Digits 0, 1, 5, 6 keep the same unit digit for any power.'], []),
  'quant/Simplification': L('Simplification questions test calculation speed. Follow BODMAS and use known squares, cubes and fraction-percent values.', [
    ['BODMAS', ['Brackets → Orders (powers/roots) → Division & Multiplication (left to right) → Addition & Subtraction.']],
    ['Approximation', ['Round each number to a friendly value (e.g. 49.98% ≈ 50%) and pick the closest option.']],
    ['Digit-sum check', ['Check the digit sum of your answer against the digit sum of the expression to catch errors.']],
  ], ['(a + b)² = a² + 2ab + b²', 'a² − b² = (a + b)(a − b)'], ['Learn squares to 30 and cubes to 15.'], ['Adding before multiplying.']),
  'quant/Mensuration': L('Mensuration means measuring shapes — perimeter and area for flat (2D) shapes, surface area and volume for solid (3D) shapes.', [
    ['Formula method', ['Identify the shape, write its formula, substitute carefully with the same units.']],
    ['Split shapes', ['Break complex figures into rectangles, triangles and circles; add or subtract areas.']],
  ], ['Circle: area πr², circumference 2πr', 'Triangle: ½bh; Heron √(s(s−a)(s−b)(s−c))', 'Cylinder: V = πr²h, CSA = 2πrh', 'Cone: V = ⅓πr²h', 'Sphere: V = ⁴⁄₃πr³, SA = 4πr²', 'Cube: V = a³, TSA = 6a²'], ['Use π = 22/7 when the radius is a multiple of 7.'], ['Mixing cm and m.', 'Using diameter as radius.']),
  'quant/Probability': L('Probability = favourable outcomes ÷ total outcomes. It is always between 0 and 1.', [
    ['Counting method', ['List or count the total outcomes (dice: 6 or 36, coins: 2ⁿ, cards: 52).', 'Count the favourable ones and divide.']],
    ['Complement', ['P(at least one) = 1 − P(none).']],
  ], ['P(E) = n(E)/n(S)', 'P(not E) = 1 − P(E)', 'Two dice: ways to get sum s = 6 − |7 − s|'], [], []),
  'quant/Permutation & Combination': L('Permutation = arrangement (order matters). Combination = selection (order does not matter).', [
    ['Ask "does order matter?"', ['Seats, ranks, passwords → permutation nPr.', 'Teams, committees, groups → combination nCr.']],
  ], ['nPr = n!/(n − r)!', 'nCr = n!/(r!(n − r)!)', 'Arrangements with repeats: n!/(p!q!…)'], [], ['Using nPr for committees.']),
  'quant/Number Series': L('Find the rule that connects the terms. Check in this order: differences, ratios, squares/cubes, and "× n ± c" patterns.', [
    ['Difference table', ['Write differences between terms; if not constant, take differences of differences.']],
    ['Ratio check', ['Divide consecutive terms; constant ratio → geometric series.']],
    ['Pattern spotting', ['Look for n², n³, n² ± 1, primes, or alternating two series.']],
  ], [], ['If numbers grow very fast, think multiplication; if slowly, think addition.'], []),
  'quant/Data Interpretation': L('DI gives data in tables or charts and asks you to calculate totals, averages, ratios and percentage changes quickly.', [
    ['Read first, calculate later', ['Read the title, units and what each row/column means before calculating.']],
    ['Approximate wisely', ['If options are far apart, round numbers and compare.']],
  ], ['% change = (new − old)/old × 100', 'Average = total/count'], [], ['Using the wrong year as the base for % change.']),
  // ---------------- Reasoning ----------------
  'reasoning/Coding-Decoding': L('A word or number is changed by a fixed rule. Find the rule from the example, then apply the same rule.', [
    ['Position method', ['Write alphabet positions (A = 1 … Z = 26). Compare the letters of the word and its code.']],
    ['Pattern spotting', ['Check: same shift for every letter? Reversed order? Opposite letters (A↔Z)?']],
    ['Elimination', ['Check only the first and last letters of each option first.']],
  ], ['Opposite letter: 27 − position', 'EJOTY = 5, 10, 15, 20, 25'], [], ['Counting the shift from the wrong letter.']),
  'reasoning/Direction Sense': L('Follow each movement on a rough sketch. Right turn = clockwise, left turn = anticlockwise.', [
    ['Draw it', ['Put North up. Draw each step with its length.']],
    ['Coordinates', ['East = +x, North = +y; add up moves; distance = √(x² + y²).']],
  ], [], ['Shadow rule: morning sun is in the East, so shadows fall to the West.'], ['Turning relative to the page instead of the person\'s facing direction.']),
  'reasoning/Blood Relations': L('Convert every sentence into a family-tree link. Mark gender clearly.', [
    ['Family tree', ['Generations go up/down; siblings side by side; couples joined with =.', 'Use + for male and − for female.']],
    ['Break the sentence from the end', ['"My father\'s only son\'s wife" → start from "my father", then "only son" (me or my brother), then wife.']],
  ], [], [], ['Assuming gender when it is not given.']),
  'reasoning/Syllogism': L('Statements are always true for the question, even if they sound odd. A conclusion follows only if it is true in every possible diagram.', [
    ['Venn diagrams', ['Draw the minimum overlap allowed by the statements.', 'Try to break each conclusion with another valid diagram.']],
    ['Rules', ['All + All = All; All + No = No; Some + All = Some; Some + Some = no conclusion.', '"Either-or" applies to a pair like Some/No about the same two terms.']],
  ], [], [], ['Using real-world knowledge instead of the given statements.']),
  'reasoning/Inequality': L('Combine the signs between two letters. If all signs point the same way, a relation exists; any opposite sign breaks it.', [
    ['Chain reading', ['Look only at the path between the two letters.', 'Strict (> or <) anywhere makes the result strict.']],
  ], [], ['If two conclusions are about the same pair and together cover all cases (≥ and <), the answer is "either".'], []),
  'reasoning/Clock & Calendar': L('Clocks: the minute hand moves 6° per minute, the hour hand 0.5° per minute. Calendars: count odd days (days beyond full weeks).', [
    ['Angle formula', ['θ = |30H − 5.5M|; if more than 180°, subtract from 360°.']],
    ['Odd-day counting', ['Normal year = 1 odd day, leap year = 2. Add odd days and move forward from the known day.']],
  ], ['θ = |30H − 11M/2|', 'Hands overlap every 65 5⁄11 minutes'], [], []),
  'reasoning/Order & Ranking': L('Total = position from left + position from right − 1.', [['Formula', ['Use total = L + R − 1 and rearrange for what is asked.']]], ['Total = L + R − 1']),
  'reasoning/Analogy': L('Find how the first pair is related, then apply the same relation to the second pair.', [['Rule finding', ['Try n², n³, n² ± 1, multiples, or letter shifts.']]]),
  'reasoning/Series': L('Letter series move by a fixed or growing step. Convert letters to numbers to see the pattern.', [['Positions', ['Write positions, find differences, continue the pattern.']]]),
  'reasoning/Alphabet Test': L('Know letter positions from both ends. Position from right = 27 − position from left.', [['EJOTY', ['E5 J10 O15 T20 Y25 — jump to nearby letters quickly.']]]),
  'reasoning/Classification (Odd One Out)': L('Three items share a property; one does not. Check prime, square, cube, multiples, or category.', [['Property check', ['Test each number for prime/square/cube/multiple and find the odd one.']]]),
  'reasoning/Mathematical Operations': L('Replace the symbols as instructed first, then apply BODMAS.', [['Replace then solve', ['Rewrite the whole expression with real operators, then calculate.']]]),
  // ---------------- Maths ----------------
  'maths/Quadratic Equations': L('A quadratic ax² + bx + c = 0 has at most two roots. The discriminant D = b² − 4ac tells the type of roots.', [
    ['Factorisation', ['Find two numbers whose sum is −b/a and product is c/a.']],
    ['Formula', ['x = [−b ± √D]/2a.']],
    ['Sum–product check', ['α + β = −b/a, αβ = c/a — check options quickly.']],
  ], ['D > 0: two distinct real roots; D = 0: equal; D < 0: no real roots']),
  'maths/Arithmetic Progressions': L('An AP adds the same number (d) each time.', [['Formula', ['aₙ = a + (n − 1)d', 'Sₙ = n/2[2a + (n − 1)d] = n(a + l)/2']], ['Pairing (Gauss) trick', ['First + last = second + second-last … so sum = pairs × (first + last).']]]),
  'maths/Trigonometry': L('Trigonometric ratios compare sides of a right triangle: sin = opposite/hypotenuse, cos = adjacent/hypotenuse, tan = opposite/adjacent.', [['Table method', ['Memorise sin 0°–90°: √0/2, √1/2, √2/2, √3/2, √4/2. cos is the reverse.']], ['Triangle sketch', ['For "tan θ = 3/4" draw a 3-4-5 triangle and read other ratios.']]], ['sin²θ + cos²θ = 1', '1 + tan²θ = sec²θ', '1 + cot²θ = cosec²θ']),
  'maths/Coordinate Geometry': L('Points on a plane are written (x, y). Distance and section formulas come from Pythagoras.', [['Formula', ['Distance = √[(x₂ − x₁)² + (y₂ − y₁)²]', 'Section (m:n) = ((mx₂ + nx₁)/(m + n), (my₂ + ny₁)/(m + n))']], ['Triplet spotting', ['If Δx, Δy are 3, 4 the distance is 5 (6, 8 → 10; 5, 12 → 13).']]]),
  'maths/Statistics': L('Mean is the average, median is the middle value after sorting, mode is the most frequent value.', [['Steps', ['Sort for median; total ÷ count for mean.']]], ['Mode = 3 Median − 2 Mean (empirical)']),
  'maths/Differentiation': L('A derivative gives the rate of change (slope) of a function.', [['Power rule', ['d/dx(xⁿ) = n·xⁿ⁻¹; differentiate term by term; constants vanish.']]], ['(uv)′ = u′v + uv′', '(u/v)′ = (u′v − uv′)/v²', 'd/dx sin x = cos x']),
  'maths/Integration': L('Integration is reverse differentiation; a definite integral gives the area under a curve.', [['Power rule', ['∫xⁿ dx = xⁿ⁺¹/(n + 1) + C; evaluate F(b) − F(a).']]], ['∫ sin x dx = −cos x + C', '∫ eˣ dx = eˣ + C']),
  'maths/Matrices & Determinants': L('A determinant is a number computed from a square matrix. It tells whether the matrix is invertible (det ≠ 0).', [['2×2', ['ad − bc.']], ['3×3 expansion', ['Expand along a row with zeros to save work.']], ['Sarrus rule', ['Copy first two columns; add down-diagonals, subtract up-diagonals.']]]),
  'maths/Limits': L('A limit is the value a function approaches. If direct substitution gives 0/0, simplify first.', [['Factorise & cancel', ['Factor top and bottom, cancel the common factor, then substitute.']], ['Standard limit', ['lim (xⁿ − aⁿ)/(x − a) = n·aⁿ⁻¹.']], ["L'Hôpital", ['Differentiate top and bottom separately for 0/0 or ∞/∞.']]]),
  'maths/Complex Numbers': L('A complex number is a + bi where i² = −1.', [['Algebra', ['Multiply like binomials and replace i² by −1.']], ['Modulus', ['|a + bi| = √(a² + b²).']]]),
  'maths/Logarithms': L('logₐ(x) = y means aʸ = x. Logs turn multiplication into addition.', [['Laws', ['log(xy) = log x + log y; log(x/y) = log x − log y; log(xⁿ) = n log x.']]]),
  'maths/Permutations & Combinations': L('Permutation for arrangements, combination for selections.', [['Repeated letters', ['n!/(p! q! …) for repeated letters.']]]),
  'maths/Binomial Theorem': L('(a + x)ⁿ expands into n + 1 terms with coefficients ⁿCᵣ.', [['General term', ['Tᵣ₊₁ = ⁿCᵣ aⁿ⁻ʳ xʳ.']]]),
  'maths/Sequences & Series': L('A GP multiplies by the same ratio r each time.', [['Formula', ['Sₙ = a(rⁿ − 1)/(r − 1); infinite sum = a/(1 − r) when |r| < 1.']]]),
  // ---------------- Physics ----------------
  'physics/Kinematics': L('Kinematics describes motion using displacement, velocity, acceleration and time. With constant acceleration, three equations solve almost everything.', [['Pick the right equation', ['List known u, v, a, s, t; choose the equation that skips the unknown you don\'t need.']], ['Graph method', ['Area under v–t graph = displacement; slope = acceleration.']], ['Average velocity', ['For constant acceleration, s = (u + v)/2 × t.']]], ['v = u + at', 's = ut + ½at²', 'v² = u² + 2as', 'Range = u² sin 2θ/g', 'Max height = u² sin²θ/2g']),
  'physics/Laws of Motion': L('Newton\'s laws: a body keeps its state unless a force acts; F = ma; every action has an equal and opposite reaction.', [['Free-body diagram', ['Draw all forces on the body; resolve along and perpendicular to motion; apply ΣF = ma.']]], ['F = ma', 'Friction f = μN', 'Impulse = FΔt = Δp']),
  'physics/Work, Energy & Power': L('Work = force × displacement in the direction of force. Energy is the capacity to do work. Power is how fast work is done.', [['Energy conservation', ['KE + PE at start = KE + PE at end (without friction).']]], ['W = Fs cos θ', 'KE = ½mv²', 'PE = mgh', 'P = W/t']),
  'physics/Current Electricity': L('Current is flow of charge. Ohm\'s law: V = IR.', [['Simplify circuit', ['Combine series (add) and parallel (product over sum) step by step.']]], ['V = IR', 'Series: R = R₁ + R₂', 'Parallel: 1/R = 1/R₁ + 1/R₂', 'P = VI = I²R = V²/R']),
  'physics/Optics': L('Light reflects from mirrors and refracts through lenses. Use the sign convention carefully.', [['Formula', ['Mirror: 1/v + 1/u = 1/f; Lens: 1/v − 1/u = 1/f.']], ['Ray diagram', ['Draw two rays to locate the image and check your sign.']]], ['Power P = 1/f (m) = 100/f (cm)', 'n = c/v']),
  'physics/Heat & Thermodynamics': L('Heat flows from hot to cold. Q = mcΔT gives heat needed for a temperature change.', [['Formula', ['Use kelvin for gas laws.']]], ['Q = mcΔT', 'PV = nRT', 'η = 1 − T₂/T₁']),
  'physics/Waves & Sound': L('A wave carries energy without carrying matter. v = fλ.', [['Formula', ['Speed = frequency × wavelength.']]], ['v = fλ']),
  'physics/Modern Physics': L('Light behaves like particles (photons). Radioactive nuclei decay with a fixed half-life.', [['Halving chain', ['After n half-lives, (1/2)ⁿ remains.']]], ['E = hc/λ (1240/λ in nm gives eV)', 'λ = h/p']),
  'physics/Electrostatics': L('Like charges repel; unlike attract. Force falls with the square of distance.', [['Proportionality', ['F ∝ q₁q₂/r² — scale factors instead of recalculating.']]], ['F = kq₁q₂/r²', 'U = ½CV²']),
  'physics/Oscillations (SHM)': L('In SHM the restoring force is proportional to displacement.', [['Proportionality', ['T ∝ √L for a pendulum; T ∝ √(m/k) for a spring.']]], ['T = 2π√(L/g)', 'T = 2π√(m/k)']),
  // ---------------- Chemistry ----------------
  'chemistry/Mole Concept': L('A mole is a counting unit: 6.022 × 10²³ particles. Molar mass converts grams to moles.', [['Unit conversion', ['Moles = mass ÷ molar mass; particles = moles × Nₐ.']]], ['n = m/M', 'N = n × Nₐ', 'At STP, 1 mol gas ≈ 22.4 L']),
  'chemistry/Solutions': L('Molarity is moles of solute per litre of solution.', [['Formula', ['M = n/V(L); dilution: M₁V₁ = M₂V₂.']]]),
  'chemistry/Equilibrium & pH': L('pH = −log[H⁺]. Strong acids/bases dissociate completely.', [['Log trick', ['10⁻ⁿ M strong acid → pH = n; base → pH = 14 − n.']]], ['pH + pOH = 14']),
  'chemistry/States of Matter': L('Gas laws relate pressure, volume and temperature (in kelvin).', [['Formula', ['PV = nRT; Boyle: P₁V₁ = P₂V₂; Charles: V/T constant.']]]),
  'chemistry/Chemical Kinetics': L('Rate laws tell how fast reactions go; first-order half-life is constant.', [['Formula', ['t½ = 0.693/k.']]]),
  'chemistry/Atomic Structure': L('Atoms have protons (Z), neutrons (A − Z) and electrons (Z minus charge).', [['Counting', ['Neutrons = A − Z; electrons in an ion = Z − charge.']]]),
};

import { LESSONS2 } from './lessons2';
export function lessonFor(subject: string, topic: string): Lesson | undefined { const k = `${subject}/${topic}`; return LESSONS[k] ?? LESSONS2[k]; }
