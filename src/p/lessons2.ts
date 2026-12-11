// Day 3 (2026-12-06): Learn content for the weaker subjects (pharmacy, agriculture, instrumentation, chemical,
// aerospace, power systems, Telangana & AP). Simple language; every formula is a standard textbook formula.
import type { Lesson } from './lessons';
const L = (concept: string, methods: [string, string[]][], formulas: string[] = [], tricks: string[] = [], mistakes: string[] = []): Lesson => ({ concept, methods: methods.map(([name, how]) => ({ name, how })), formulas, tricks, mistakes });

export const LESSONS2: Record<string, Lesson> = {
  'pharma/Pharmacokinetics': L('Pharmacokinetics is what the body does to a drug: Absorption, Distribution, Metabolism and Excretion (ADME). Most numerical questions use first-order kinetics, where a fixed fraction of the drug is removed in each equal time.', [
    ['Half-life method', ['Find k from the data, then t½ = 0.693 ÷ k.', 'After n half-lives, the amount left = dose ÷ 2ⁿ.', 'Steady state is reached in about 4–5 half-lives.']],
    ['Dose from concentration', ['Loading dose = target concentration × Vd.', 'Maintenance dose rate = clearance × target concentration (adjust for bioavailability F).']],
    ['Concept check', ['Large Vd means the drug leaves the blood and sits in tissues.', 'Low clearance or large Vd gives a long half-life.']],
  ], ['t½ = 0.693 ÷ k', 'Vd = dose ÷ C₀ (IV)', 'CL = k × Vd', 't½ = 0.693 × Vd ÷ CL', 'F = AUC(oral) ÷ AUC(IV) (same dose)', 'Loading dose = Css × Vd ÷ F'], ['Zero-order: constant AMOUNT per time (ethanol, phenytoin at high dose). First-order: constant FRACTION per time.', 'IV bioavailability is always 100%.'], ['Using ln 2 = 0.693 but forgetting to divide by k.', 'Mixing loading-dose logic (Vd) with maintenance-dose logic (clearance).']),
  'pharma/Pharmaceutical Calculations': L('Pharmacy calculations are mostly unit conversion plus three ideas: dose by weight, percentage strength, and dilution. Write the units at every step and the answer checks itself.', [
    ['Dose by body weight', ['Dose = (mg per kg) × weight in kg.', 'Divide by the strength (mg per mL) to get the volume.']],
    ['Percentage strength', ['% w/v = grams per 100 mL. So 5% w/v = 5 g in 100 mL = 50 mg per mL.', '% v/v = mL per 100 mL; % w/w = grams per 100 g.']],
    ['Dilution (C₁V₁ = C₂V₂)', ['Stock strength × stock volume = final strength × final volume.', 'Stock volume needed = (C₂ × V₂) ÷ C₁; the rest is diluent.']],
  ], ['C₁V₁ = C₂V₂', '% w/v = g per 100 mL', '1 g = 1000 mg; 1 mg = 1000 mcg', '1 grain ≈ 65 mg', 'Child dose (Clark) = adult dose × weight(kg) ÷ 70'], ['1:1000 means 1 g in 1000 mL = 0.1% = 1 mg per mL.', 'Isotonic saline is 0.9% w/v = 9 mg per mL.'], ['Forgetting that % w/v is per 100 mL, not per mL.', 'Mixing mg with mcg when the answer is in mL.']),
  'pharma/Physical Pharmacy': L('Physical pharmacy explains how formulations behave: how fast a drug breaks down (kinetics), how it dissolves, and how particles stay suspended. Shelf life questions are first-order or zero-order kinetics in disguise.', [
    ['Shelf life (t₉₀)', ['First order: t₉₀ = 0.105 ÷ k.', 'Zero order: t₉₀ = 0.1 × C₀ ÷ k₀.']],
    ['Half-life by order', ['First order: t½ = 0.693 ÷ k (independent of C₀).', 'Zero order: t½ = C₀ ÷ (2k₀) (depends on C₀).']],
    ['Dissolution idea', ['Noyes–Whitney: rate rises with surface area and solubility, and falls as the film gets thicker.', 'Smaller particles dissolve faster.']],
  ], ['t₉₀ (1st order) = 0.105 ÷ k', 't½ (1st order) = 0.693 ÷ k', 't½ (0 order) = C₀ ÷ 2k₀', 'Henderson–Hasselbalch: pH = pKa + log (ionised ÷ unionised) for an acid', 'Stokes law: sedimentation rate ∝ r² (particle radius squared)'], ['Smaller particles in a suspension settle slower (Stokes) — that is why we reduce particle size.'], ['Using the first-order formula for a zero-order question.', 'Using the wrong unit of time for k.']),
  'pharma/Pharmacology': L('Pharmacology questions are mostly "match the drug, its class, its action and its main side effect". Build small tables and revise them often — the exam repeats the classics.', [
    ['Drug → class → action', ['Learn each drug with one line: class, mechanism, one use.', 'Example: Propranolol – non-selective β-blocker – lowers heart rate and BP.']],
    ['Side effect association', ['Phenytoin → gum hyperplasia; ACE inhibitors → dry cough; aminoglycosides → ototoxicity; tetracyclines → tooth staining; rifampicin → orange urine.', 'Say each pair aloud once a day.']],
    ['Antidote table', ['Heparin → protamine; warfarin → vitamin K; morphine → naloxone; paracetamol → N-acetylcysteine; benzodiazepines → flumazenil; organophosphates → atropine + pralidoxime.']],
  ], ['Receptor + drug → effect; agonist activates, antagonist blocks', 'Therapeutic index = LD50 ÷ ED50 (higher is safer)', 'Potency = dose needed; efficacy = maximum effect'], ['"-olol" = β-blocker, "-pril" = ACE inhibitor, "-sartan" = ARB, "-statin" = HMG-CoA inhibitor, "-floxacin" = quinolone.'], ['Mixing up selective and non-selective β-blockers.', 'Confusing antidote with the drug class.']),
  'pharma/Pharmacognosy': L('Pharmacognosy is the study of drugs from natural sources — plants, animals, minerals. Exams ask: which plant gives which drug, which chemical class it belongs to, and which test detects it.', [
    ['Source → constituent', ['Cinchona → quinine; Digitalis → digoxin; Opium poppy → morphine; Rauwolfia → reserpine; Ephedra → ephedrine; Ergot → ergometrine; Periwinkle → vincristine.', 'Learn them as pairs on flashcards.']],
    ['Chemical tests', ['Alkaloids → Dragendorff; carbohydrates → Molisch; anthraquinones → Borntrager; cardiac glycosides → Keller–Killiani; steroids → Liebermann–Burchard.']],
    ['Part used', ['Quinine: bark; digoxin: leaf; reserpine: root; ginger: rhizome; liquorice: root and stolon; senna: leaf and pod.']],
  ], [], ['Volatile oils come out by steam distillation; fixed oils by pressing or solvent.', 'Glycoside = sugar part + non-sugar part (aglycone).'], ['Mixing the Borntrager test (anthraquinone) with Keller–Killiani (cardiac glycosides).', 'Writing the family name of the plant but not the part used.']),
  'pharma/Pharmaceutics & Regulation': L('Pharmaceutics is about turning a drug into a safe, stable dosage form. Regulation questions ask which Act or Schedule covers what, so learn the years and numbers.', [
    ['Tablet excipients', ['Diluent adds bulk; binder holds granules; disintegrant breaks the tablet (sodium starch glycolate); lubricant (magnesium stearate) stops sticking; glidant improves flow.']],
    ['Laws and years', ['Drugs and Cosmetics Act 1940; Pharmacy Act 1948; NDPS Act 1985.', 'Schedule M = Good Manufacturing Practices; Schedule H = prescription-only drugs.']],
    ['Surfactant scale', ['HLB 3–6: W/O emulsifier; 8–16: O/W emulsifier; 13–15: detergent; 15–18: solubiliser.']],
  ], [], ['Enteric coat dissolves in the intestine, not the stomach (cellulose acetate phthalate).'], ['Mixing up Pharmacy Act (1948) and Drugs & Cosmetics Act (1940).']),
  'agri/Agronomy & Soil Science': L('Agronomy is the science of growing field crops and managing soil. Questions mix crop seasons, nutrient facts, irrigation, and farm schemes. Short, clear facts win marks.', [
    ['Seasons', ['Kharif: sown June–July with monsoon, harvested Oct–Nov (rice, maize, cotton).', 'Rabi: sown Oct–Nov, harvested Mar–Apr (wheat, mustard, gram).', 'Zaid: short summer season between them (watermelon, cucumber).']],
    ['Fertilisers', ['Urea 46% N; DAP 18-46-0; SSP about 16% P₂O₅; MOP 60% K₂O.', 'Legumes fix nitrogen with Rhizobium; Azolla with Anabaena helps rice.']],
    ['Water use', ['Drip irrigation gives the highest water-use efficiency; flood irrigation the least.', 'Mulching saves moisture and controls weeds.']],
  ], [], ['N–P–K order: Nitrogen, Phosphorus (P₂O₅), Potassium (K₂O).'], ['Calling rice a rabi crop.', 'Confusing DAP (18-46-0) with urea.']),
  'agri/Agricultural Economics': L('Agricultural economics asks how farmers decide, how prices behave and how the government supports farming. Learn cost concepts, key institutions and schemes with their years.', [
    ['Cost concepts', ['A1 = paid-out costs. A2 = A1 + rent paid for leased land.', 'B1 = A1 + interest on own fixed capital. B2 = B1 + rental value of own land + rent paid.', 'C1 = B1 + family labour. C2 = B2 + family labour.']],
    ['Institutions', ['NABARD 1982; CACP (MSP advice) from 1965; ICAR 1929; e-NAM 2016; PMFBY 2016.', 'Revolutions: Green (wheat/rice, Swaminathan), White (milk, Kurien), Blue (fish), Yellow (oilseeds).']],
    ['Basic ideas', ['Law of diminishing returns; cobweb theorem (price–supply lag); demand for food grains is inelastic.', 'Cropping intensity = (gross cropped area ÷ net sown area) × 100.']],
  ], ['Cropping intensity = (GCA ÷ NSA) × 100', 'Net income = Gross income − Cost'], ['Make a timeline: 1929 ICAR, 1965 CACP, 1982 NABARD, 2016 e-NAM and PMFBY.'], ['Mixing Cost A and Cost C: A is only paid-out; C also counts family labour.']),
  'agri/Plant Protection': L('Plant protection means keeping crops safe from insects, diseases and weeds. The key idea is IPM: use many tools together and spray only when the pest crosses the economic threshold.', [
    ['Pest → crop pairs', ['Pink bollworm: cotton. Brown planthopper: rice. Fall armyworm: maize. Gundhi bug: rice.', 'Blast: rice; late blight: potato; rust: wheat; red rot: sugarcane; tikka: groundnut.']],
    ['Control tools', ['Cultural: crop rotation, resistant varieties. Biological: Trichogramma, Trichoderma, Bt, NPV, neem.', 'Chemical: organophosphate (malathion), carbamate (carbaryl), pyrethroid (cypermethrin).']],
    ['Spray decision', ['Scout the field and count pests.', 'Spray only when the count is at the Economic Threshold Level (ETL).']],
  ], [], ['Bordeaux mixture = copper sulphate + lime (a protective fungicide).', 'Glyphosate is non-selective; 2,4-D kills broad-leaved weeds.'], ['Treating every pest sighting as a reason to spray.', 'Mixing insecticide classes with their mode of action.']),
  'inst/Measurements & Instrumentation': L('Measurement questions test sensors (what physical effect they use), bridges (what they measure) and basic error ideas. Pair each device with its principle.', [
    ['Sensor → principle', ['Thermocouple: Seebeck effect. RTD: resistance rises with temperature. LVDT: differential transformer.', 'Strain gauge: resistance changes with strain. Hall sensor: magnetic field. Piezo: dynamic force.']],
    ['Bridge → measures', ['Wheatstone: medium resistance. Kelvin double: low resistance. Maxwell: inductance. Schering: capacitance and loss tangent.']],
    ['Flow meters', ['Orifice, venturi, Pitot: use pressure difference (Δp ∝ Q²).', 'Rotameter: variable area. Electromagnetic: needs a conductive fluid.']],
  ], ['Gauge factor = (ΔR/R) ÷ strain', 'Wheatstone balance: R1/R2 = R3/R4', 'Sampling frequency ≥ 2 × highest frequency', 'ADC levels = 2ⁿ'], ['Accuracy = closeness to truth; precision = repeatability.'], ['Saying flow ∝ Δp; it is flow ∝ √Δp for orifice-type meters.']),
  'inst/Control Systems': L('A control system compares the output with a set point and corrects the error. Most questions are about stability (where the poles are), steady-state error and what P, I and D each do.', [
    ['Stability', ['Closed-loop poles must lie in the left half of the s-plane.', 'Routh array: sign changes in the first column = number of right-half-plane poles.']],
    ['Time response', ['First-order: reaches 63.2% in one time constant; 2% settling time ≈ 4τ.', 'Second-order: overshoot depends only on damping ratio ζ.']],
    ['PID roles', ['P: speed of response. I: removes steady-state error. D: adds damping, anticipates change.']],
  ], ['G(s) = C(s) ÷ R(s)', 'Type-0 step error = 1 ÷ (1 + Kp)', 'Gain margin at phase crossover; phase margin at gain crossover'], ['More system type (extra integrators) means less steady-state error but harder stability.'], ['Confusing gain crossover with phase crossover frequency.']),
  'cheme/Process Calculations': L('Process calculations are bookkeeping for chemical plants: what comes in must go out, unless it reacts or builds up. Draw a block diagram, pick a basis, write balances.', [
    ['Material balance steps', ['Draw the flow diagram and label every stream.', 'Choose a basis (like 100 kmol feed).', 'Write balances: total and for each component. Input = output at steady state.']],
    ['Reactions', ['Find the limiting reactant (the one that finishes first).', 'Conversion = moles reacted ÷ moles fed.']],
    ['Recycle and purge', ['Recycle improves overall conversion.', 'Purge stops inert gases building up in the loop.']],
  ], ['Input − Output + Generation − Consumption = Accumulation', 'F = C − P + 2', 'Raoult: pᵢ = xᵢ Pᵢ*', 'Ideal gas molar volume: 22.4 L at 0 °C, 1 atm'], ['If the basis is not given, choose 100 of something to keep numbers simple.'], ['Forgetting to convert mass flows to moles before reaction balances.']),
  'cheme/Chemical Reaction Engineering': L('Chemical reaction engineering links reaction rate to reactor size. The ideal reactors are batch, CSTR and PFR. Space time and conversion are the key terms.', [
    ['Choosing a reactor', ['PFR needs less volume than a CSTR for the same conversion in a positive-order reaction.', 'CSTR gives uniform temperature and is easy to control.']],
    ['Rate and temperature', ['Arrhenius: k = A·e^(−Ea/RT). A higher temperature or lower Ea means faster reaction.']],
    ['Space time', ['τ = reactor volume ÷ feed volumetric flow rate.', 'Higher τ means more time in the reactor and higher conversion.']],
  ], ['k = A·e^(−Ea/RT)', 'First order: ln(C₀/C) = kt', 't½ = 0.693 ÷ k (first order)', 'τ = V ÷ v₀'], ['For a first-order reaction, CSTR volume is larger than PFR volume for the same conversion.'], ['Using the zero-order formula for a first-order reaction.']),
  'cheme/Heat Transfer Operations': L('Heat moves by conduction, convection and radiation. Heat-exchanger questions use the overall coefficient, LMTD or the effectiveness–NTU method.', [
    ['Conduction', ['Fourier: q = −k·dT/dx.', 'For a wall in series, add resistances: R = L/(kA).']],
    ['Exchangers', ['Q = U·A·LMTD.', 'Counter-current gives a larger LMTD than parallel-flow, so needs less area.']],
    ['Radiation', ['Black body emits σT⁴.', 'Real surfaces: emissivity ε between 0 and 1.']],
  ], ['q = −k·dT/dx', 'Q = U A ΔT_lm', 'LMTD = (ΔT₁ − ΔT₂) ÷ ln(ΔT₁/ΔT₂)', 'E = σT⁴', 'Biot number = hL ÷ k'], ['Critical radius of insulation for a cylinder = k ÷ h.'], ['Using Celsius in radiation formulas — use Kelvin.']),
  'mech/Aerodynamics & Flight Mechanics': L('Aerodynamics studies air moving over a body. Lift comes from pressure difference over the wing; drag is the price. Compressibility (Mach number) changes everything near the speed of sound.', [
    ['Lift and drag', ['Lift acts perpendicular to the oncoming flow; drag acts along it.', 'Total drag = parasite drag + induced drag. High aspect ratio cuts induced drag.']],
    ['High-speed flow', ['Mach = V ÷ a, with a = √(γRT).', 'Normal shock: flow goes from supersonic to subsonic with a jump in pressure and temperature.']],
    ['Stability and control', ['Elevator controls pitch, ailerons roll, rudder yaw.', 'Dihedral gives roll stability; the aerodynamic centre is near 25% chord.']],
  ], ['Re = ρVL ÷ μ', 'M = V ÷ a', 'a = √(γRT)', 'Lift = ½ρV²·S·C_L', 'Δv = Isp·g₀·ln(m₀/m_f)', 'AR = b² ÷ S'], ['Remember: minimum drag happens when parasite drag equals induced drag.'], ['Treating lift as being along the flight path; it is perpendicular to the relative wind.']),
  'elec/Power Systems': L('A power system moves electricity from generators to loads at high voltage to lose less energy. Questions test line effects, protection devices and fault types.', [
    ['Why high voltage', ['P = VI, so for the same power, a higher V means a smaller I.', 'Loss = I²R, so losses fall sharply.']],
    ['Line effects', ['Corona: air ionises at very high voltage. Skin effect: AC pushes to the surface. Ferranti: voltage rises on a lightly loaded long line.']],
    ['Protection', ['Circuit breaker interrupts faults; isolator works off-load; Buchholz protects transformers; differential relay compares currents in and out.']],
  ], ['P loss = I²R', 'P = √3 V I cos φ (3-phase)', 'Per-unit = actual ÷ base', 'Slack bus: V and angle given; PV: P and V; PQ: P and Q'], ['Single line-to-ground is the most common fault; three-phase is the most severe.'], ['Opening an isolator while current is flowing.']),
  'gk/Telangana & Andhra Pradesh': L('State GK for TGPSC / APPSC and police exams is built on four blocks: history, geography, culture and schemes. Learn a few facts in each block and revise them in a loop.', [
    ['History timeline', ['Satavahanas → Kakatiyas (Warangal, Rudrama Devi) → Qutb Shahis (Golconda, Hyderabad 1591) → Asaf Jahis (Nizam, 1724–1948).', '1948 Hyderabad joins India; 1953 Andhra State; 1956 Andhra Pradesh; 2 June 2014 Telangana.']],
    ['Geography', ['Godavari (Dakshina Ganga) and Krishna are the main rivers. Telangana is landlocked; Andhra Pradesh has a long coast.', 'Know projects: Nagarjuna Sagar, Srisailam (Krishna); Sriram Sagar, Kaleshwaram, Polavaram (Godavari).']],
    ['Culture and schemes', ['Kuchipudi (AP), Bathukamma and Bonalu (Telangana), Pochampally ikat, Kondapalli toys, Kalamkari.', 'Rythu Bandhu, Mission Kakatiya, Mission Bhagiratha, Haritha Haram (Telangana); Aarogyasri, Neeru-Chettu (AP).']],
  ], [], ['Make a one-page timeline and a one-page river-project map; most questions come from these two.'], ['Mixing up Telangana and Andhra Pradesh state symbols (Telangana: spotted deer; Andhra Pradesh: blackbuck).']),
  // ---- Day 4 (2026-12-11): lessons for the new topics ----
  'agri/Horticulture': L('Horticulture is the science of growing fruits, vegetables, flowers, spices and plantation crops. Exams ask the branch names, how crops are propagated, and which plant part or compound gives colour, pungency or flavour.', [
    ['Branch names', ['Pomology = fruits; olericulture = vegetables; floriculture = flowers; plantation crops = coconut, arecanut, cashew, tea, coffee.', 'Match the "-culture" word to the crop type.']],
    ['Propagation', ['Seedless or true-to-type crops are grown vegetatively: banana by suckers, potato by tubers, ginger by rhizomes.', 'Grafting joins a scion (top) to a rootstock (roots).']],
    ['Colour and pungency', ['Chilli: capsanthin (red) and capsaicin (pungent). Turmeric: curcumin (yellow). Onion and garlic: sulphur compounds.', 'Ethylene is the ripening hormone.']],
  ], ['India: largest producer of mango, banana and papaya; second largest producer of fruits and vegetables'], ['Remember: rootstock = bottom (roots), scion = top.'], ['Calling ginger a tuber — it is a rhizome.', 'Mixing up capsanthin (colour) and capsaicin (pungency).']),
  'agri/Genetics & Plant Breeding': L('Plant breeding improves crops by selecting or crossing plants and releasing better varieties. Questions test breeding terms, pollination type, and the seed chain from nucleus seed to certified seed.', [
    ['Breeding terms', ['Heterosis = hybrid vigour. Emasculation = removing anthers before pollination. Mutation = sudden heritable change.', 'Backcross breeding transfers one or a few genes into a good variety.']],
    ['Pollination type decides the method', ['Self-pollinated: wheat, rice, groundnut → pure line, pedigree, bulk methods.', 'Cross-pollinated: maize → mass selection, hybrids; CMS helps make hybrid seed.']],
    ['Seed chain and tags', ['Nucleus → breeder (golden yellow tag) → foundation (white tag) → certified (azure blue tag).', 'Each step multiplies the seed for farmers.']],
  ], ['Colchicine induces chromosome doubling (polyploidy)'], ['Maize is cross-pollinated; wheat and rice are mostly self-pollinated.'], ['Swapping breeder (golden yellow) and certified (azure blue) tag colours.']),
  'agri/Animal Husbandry & Dairy': L('Animal husbandry questions are mostly about breeds, gestation and incubation periods, diseases, and milk processing. Learn them as small tables.', [
    ['Breeds', ['Cattle (milch): Sahiwal, Gir, Red Sindhi. Buffalo: Murrah. Goat: Jamunapari.', 'Murrah buffaloes come from Haryana and Punjab.']],
    ['Periods', ['Cow ≈ 280 days; buffalo ≈ 310 days; pig ≈ 114 days.', 'Hen egg incubation = 21 days; duck ≈ 28 days.']],
    ['Milk and disease', ['Pasteurisation (HTST): about 72 °C for 15 seconds.', 'Mastitis = udder infection; foot and mouth = virus; anthrax = Bacillus anthracis.']],
  ], ['India is the largest milk producer in the world', 'Operation Flood (White Revolution) — Verghese Kurien'], ['Buffalo milk has more fat than cow milk.'], ['Mixing up cow (280) and buffalo (310) gestation periods.']),
  'pharma/Pharmaceutical Chemistry': L('Pharmaceutical chemistry links a drug\'s chemical structure to its class. Exams ask which ring or group a drug has and which chemical class it belongs to.', [
    ['Class by structure', ['β-lactam ring → penicillins and cephalosporins.', 'Benzodiazepines → diazepam; phenothiazines → chlorpromazine; arylpropionic acids → ibuprofen.']],
    ['Alkaloid classes', ['Tropane → atropine; phenanthrene → morphine; xanthine (purine) → caffeine; quinoline → quinine.', 'Group alkaloids by their ring system.']],
    ['Names and ideas', ['Aspirin = acetylsalicylic acid; paracetamol = para-aminophenol derivative; isoniazid = isonicotinic acid hydrazide.', 'A prodrug is inactive until the body converts it.']],
  ], ['Sulphonamides resemble PABA, so they block bacterial folic acid synthesis'], ['"-azepam" → benzodiazepine; "-profen" → propionic acid NSAID.'], ['Calling aspirin salicylic acid — it is the acetyl derivative.']),
  'pharma/Pharmaceutical Analysis': L('Pharmaceutical analysis checks the identity, purity and strength of drugs. Most questions ask which technique measures what, or which reagent is used in a limit test.', [
    ['Which technique?', ['UV–visible: concentration (Beer–Lambert). IR: functional groups. NMR: hydrogen environments. Mass spectrometry: mass-to-charge ratio.', 'Polarimeter: optical rotation; refractometer: refractive index.']],
    ['Chromatography', ['HPLC uses a liquid mobile phase; GC uses a gas.', 'Rf = distance moved by compound ÷ distance moved by solvent front (0 to 1).']],
    ['Titrations and limit tests', ['Karl Fischer → water; Kjeldahl → nitrogen; EDTA → metal ions (complexometric).', 'Limit test for chloride → silver nitrate; for sulphate → barium chloride.']],
  ], ['A = ε·c·l (Beer–Lambert law)', 'Rf = distance of compound ÷ distance of solvent front'], ['Chloride → silver; sulphate → barium.'], ['Saying Rf can be more than 1.', 'Mixing up HPLC (liquid) and GC (gas) mobile phases.']),
  'pharma/Biopharmaceutics': L('Biopharmaceutics studies how the dosage form affects how fast and how much drug reaches the blood. The BCS classes and the plasma curve terms (Cmax, Tmax, AUC) are common questions.', [
    ['BCS classes', ['Class I: high solubility, high permeability. Class II: low solubility, high permeability.', 'Class III: high solubility, low permeability. Class IV: low solubility, low permeability.']],
    ['Plasma curve', ['Cmax = peak concentration; Tmax = time of the peak; AUC = extent of absorption.', 'Bioavailability compares AUC with an IV dose.']],
    ['Absorption', ['Most drugs are absorbed by passive diffusion, mainly in the small intestine.', 'Unionised, lipophilic forms cross membranes better (pH partition theory).']],
  ], ['Bioavailability F = AUC(oral) ÷ AUC(IV)'], ['Class II drugs are limited by dissolution — micronisation helps.'], ['Swapping Class II and Class III.', 'Confusing Cmax (how high) with Tmax (when).']),
  'mech/Aircraft Structures & Materials': L('Aircraft structures must be light yet strong. Questions ask which part carries which load, what load factor means, and why certain materials and design ideas are used.', [
    ['Who carries what?', ['Spars carry bending and shear; ribs keep the aerofoil shape; stringers stiffen the skin.', 'Semi-monocoque fuselage: skin + frames + longerons share the loads.']],
    ['Load factor', ['n = lift ÷ weight; n = 1 in steady level flight.', 'In a level turn n = 1 ÷ cos φ, so n > 1.']],
    ['Design ideas', ['Limit load = maximum expected in service; ultimate load = 1.5 × limit load.', 'Fail-safe design uses several load paths so one failure is not fatal.']],
  ], ['n = L ÷ W', 'n (level turn) = 1 ÷ cos φ', 'Ultimate load = 1.5 × limit load'], ['Composites and aluminium alloys are used for high strength-to-weight ratio.'], ['Thinking ribs carry the main bending load — spars do.']),
  'mech/Propulsion & Space Mechanics': L('Propulsion questions compare engines (turbojet, turbofan, ramjet, rockets). Space mechanics questions use Kepler\'s laws and orbit terms like perigee, apogee and geostationary orbit.', [
    ['Engine types', ['Turbofan: bypass air → efficient at subsonic speed. Turboprop: most thrust from the propeller.', 'Ramjet: no compressor or turbine. Scramjet: supersonic combustion.']],
    ['Rockets', ['Rockets carry their own oxidiser and work in vacuum.', 'Specific impulse = thrust per unit weight flow of propellant.']],
    ['Orbits', ['Perigee = closest (fastest); apogee = farthest (slowest).', 'Geostationary orbit: 24-hour period, about 36,000 km above the equator.']],
  ], ['Bypass ratio = bypass air ÷ core air', 'Escape velocity from Earth ≈ 11.2 km/s', 'Δv = Isp·g₀·ln(m₀ ÷ m_f)'], ['Kepler 2: equal areas in equal times.'], ['Thinking rockets push against air.', 'Swapping perigee and apogee.']),
};
