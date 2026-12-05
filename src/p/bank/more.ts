// Formula generators for thin areas: pharmacy, agriculture, instrumentation/control, chemical reaction engg,
// production, aerospace, metallurgy, biotechnology, data science and commerce (added 2026-12-05 PM).
// Every numeric generator declares `expr`, so scripts/verify-platform.ts re-computes the keyed answer independently.
import { type GenDef, type Draft, type RNG, type Q, ri, pick, num, fmt } from '../core';

const mk = (subject: string, topic: string, sub: string) => (d: 1 | 2 | 3, q: string, exp: string[], extra: Partial<Draft> = {}): Draft => ({ subject, topic, sub, d, q, exp, ...extra });
const u = (unit: string, dp = 2) => (x: number) => `${fmt(x, dp)}${unit ? ' ' + unit : ''}`;
const st = (x: number, f = 0.08) => Math.max(0.01, Math.round(Math.abs(x) * f * 100) / 100);
const G = (subject: string, topic: string, sub: string, gen: (r: RNG, d: 1 | 2 | 3, D: ReturnType<typeof mk>) => Q): GenDef => ({ subject, topic, sub, gen: (r, d) => gen(r, d, mk(subject, topic, sub)) });

export const MORE: GenDef[] = [
  // ================= PHARMACY =================
  G('pharma', 'Pharmacokinetics', 'Half-life, elimination & dosing', (r, d, D) => {
    if (d === 1) { const k = pick(r, [0.05, 0.1, 0.0693, 0.2, 0.25, 0.3465]); const t = 0.693 / k; return num(r, D(d, `A drug follows first-order elimination with rate constant k = ${k} h⁻¹. Find its half-life.`, [`t½ = 0.693 / k = 0.693 / ${k} = ${fmt(t)} h.`], { expr: `0.693/${k}`, trap: 'Using 1/k instead of 0.693/k.' }), t, [1 / k, k * 0.693], u('h'), st(t)); }
    if (d === 2) { const D0 = pick(r, [100, 200, 400, 500, 800]), n = ri(r, 2, 5); const left = D0 / 2 ** n; return num(r, D(d, `${D0} mg of a drug is in the body. If no more is given, how much remains after ${n} half-lives (first-order elimination)?`, [`Each half-life halves the amount: ${D0} × (1/2)^${n} = ${fmt(left)} mg.`], { expr: `${D0}/2**${n}` }), left, [D0 / (2 * n), D0 - D0 / 2 ** n], u('mg'), st(left)); }
    const Css = ri(r, 2, 20), Vd = pick(r, [20, 35, 40, 50, 70, 100]); const LD = Css * Vd;
    return num(r, D(d, `The target plasma concentration of a drug is ${Css} mg/L and its volume of distribution is ${Vd} L. Find the IV loading dose (bioavailability = 1).`, [`Loading dose = Css × Vd = ${Css} × ${Vd} = ${fmt(LD)} mg.`], { expr: `${Css}*${Vd}` }), LD, [Css / Vd * 1000, Css + Vd], u('mg'), st(LD));
  }),
  G('pharma', 'Pharmaceutical Calculations', 'Dilution, % strength & dose by weight', (r, d, D) => {
    if (d === 1) { const kg = ri(r, 10, 80), mgkg = pick(r, [2, 5, 10, 15, 20]); const dose = kg * mgkg; return num(r, D(d, `The dose of a drug is ${mgkg} mg/kg. What dose should a patient weighing ${kg} kg receive?`, [`Dose = ${mgkg} mg/kg × ${kg} kg = ${fmt(dose)} mg.`], { expr: `${mgkg}*${kg}` }), dose, [dose / 10, kg + mgkg], u('mg'), st(dose)); }
    if (d === 2) { const pct = pick(r, [0.9, 2, 5, 10, 20]), V = pick(r, [100, 250, 500, 1000]); const g = (pct * V) / 100; return num(r, D(d, `How many grams of solute are present in ${V} mL of a ${pct}% w/v solution?`, [`${pct}% w/v means ${pct} g per 100 mL → ${pct} × ${V} / 100 = ${fmt(g)} g.`], { expr: `${pct}*${V}/100` }), g, [g * 10, pct * V], u('g'), st(g)); }
    const C1 = pick(r, [10, 20, 25, 50]), C2 = pick(r, [1, 2, 5]), V2 = pick(r, [100, 200, 250, 500, 1000]); const V1 = (C2 * V2) / C1;
    return num(r, D(d, `What volume of a ${C1}% stock solution is needed to prepare ${V2} mL of a ${C2}% solution?`, [`C₁V₁ = C₂V₂ → V₁ = ${C2} × ${V2} / ${C1} = ${fmt(V1)} mL.`], { expr: `${C2}*${V2}/${C1}` }), V1, [(C1 * V2) / C2, V2 - V1], u('mL'), st(V1));
  }),
  G('pharma', 'Physical Pharmacy', 'Shelf life & reaction order', (r, d, D) => {
    const k = pick(r, [0.001, 0.002, 0.005, 0.0105, 0.021]);
    if (d <= 2) { const t = 0.105 / k; return num(r, D(d, `A drug degrades by first-order kinetics with k = ${k} per day. Find its shelf life (t₉₀, time to fall to 90%).`, [`t₉₀ = 0.105 / k = 0.105 / ${k} = ${fmt(t)} days.`, 'Comes from t = (2.303/k) log(100/90).'], { expr: `0.105/${k}`, trap: '0.693/k is the half-life, not the shelf life.' }), t, [0.693 / k, 1 / k], u('days'), st(t)); }
    const C0 = pick(r, [50, 100, 120, 200]), k0 = pick(r, [0.5, 1, 2, 2.5]); const t = C0 / (2 * k0);
    return num(r, D(d, `A suspension degrades by zero-order kinetics. Initial concentration ${C0} mg/mL, k₀ = ${k0} mg/mL per day. Find the half-life.`, [`Zero order: t½ = C₀ / (2k₀) = ${C0} / (2 × ${k0}) = ${fmt(t)} days.`], { expr: `${C0}/(2*${k0})` }), t, [0.693 / k0, C0 / k0], u('days'), st(t));
  }),
  // ================= AGRICULTURE =================
  G('agri', 'Agronomy & Soil Science', 'Fertiliser calculations', (r, d, D) => {
    const which = d === 1 ? 'urea' : pick(r, ['urea', 'dap', 'mop', 'ssp']);
    const dose = ri(r, 3, 30) * 5;
    const F: Record<string, [string, number, string]> = { urea: ['urea (46% N)', 0.46, 'N'], dap: ['DAP (18-46-0)', 0.46, 'P₂O₅'], mop: ['muriate of potash (60% K₂O)', 0.6, 'K₂O'], ssp: ['single super phosphate (16% P₂O₅)', 0.16, 'P₂O₅'] };
    const [name, frac, nut] = F[which]; const kg = dose / frac;
    return num(r, D(d, `How much ${name} is needed to supply ${dose} kg ${nut} per hectare?`, [`Fertiliser = nutrient ÷ nutrient fraction = ${dose} ÷ ${frac} = ${fmt(kg)} kg/ha.`], { expr: `${dose}/${frac}`, trap: 'Multiplying by the % instead of dividing.' }), kg, [dose * frac, dose * 2], u('kg/ha'), st(kg));
  }),
  G('agri', 'Agronomy & Soil Science', 'Plant population, seed rate & irrigation', (r, d, D) => {
    if (d === 1) { const row = pick(r, [30, 45, 50, 60, 75]), pl = pick(r, [10, 15, 20, 25, 30]); const n = 10000 / ((row / 100) * (pl / 100)); return num(r, D(d, `A crop is sown at ${row} cm × ${pl} cm spacing. Find the plant population per hectare (one plant per hill).`, [`Area per plant = ${row / 100} m × ${pl / 100} m = ${fmt((row * pl) / 10000, 4)} m².`, `Plants/ha = 10,000 ÷ ${fmt((row * pl) / 10000, 4)} = ${fmt(n)}.`], { expr: `10000/((${row}/100)*(${pl}/100))` }), n, [n / 10, n * 2], u('plants'), st(n)); }
    if (d === 2) { const depth = pick(r, [25, 50, 60, 75, 100]), A = ri(r, 1, 10); const V = (depth / 1000) * A * 10000; return num(r, D(d, `What volume of water is needed to irrigate ${A} ha to a depth of ${depth} mm?`, [`V = depth × area = ${depth / 1000} m × ${A * 10000} m² = ${fmt(V)} m³.`], { expr: `${depth}/1000*${A}*10000` }), V, [V / 10, V * 10], u('m³'), st(V)); }
    const tw = pick(r, [30, 40, 45, 50]), germ = pick(r, [80, 85, 90]), pur = pick(r, [95, 98]), pop = pick(r, [2, 3, 4]) * 100000; const seed = (pop * tw) / (1000 * 1000) * (100 / germ) * (100 / pur);
    return num(r, D(d, `Find the seed rate (kg/ha) for a target of ${pop.toLocaleString('en-IN')} plants/ha. Test weight = ${tw} g per 1000 seeds, germination ${germ}%, purity ${pur}%.`, [`Seed needed = plants × test weight / 1000 = ${fmt((pop * tw) / 1000 / 1000)} kg (at 100% germination & purity).`, `Correct for germination and purity: × 100/${germ} × 100/${pur} = ${fmt(seed)} kg/ha.`], { expr: `${pop}*${tw}/1e6*(100/${germ})*(100/${pur})` }), seed, [(pop * tw) / 1e6, seed * 1.5], u('kg/ha'), st(seed));
  }),
  G('agri', 'Agricultural Economics', 'Returns & benefit-cost ratio', (r, d, D) => {
    const y = ri(r, 20, 60), p = pick(r, [1800, 2000, 2200, 2500, 3000]), c = ri(r, 25, 60) * 1000; const gross = y * p; // quintals × ₹/q
    if (d === 1) return num(r, D(d, `A farmer harvests ${y} quintals per hectare and sells at ₹${p} per quintal. Find the gross return per hectare.`, [`Gross return = ${y} × ${p} = ₹${fmt(gross)}.`], { expr: `${y}*${p}` }), gross, [gross / 10, y + p], (x) => `₹${fmt(x)}`, st(gross));
    if (d === 2) { const net = gross - c; return num(r, D(d, `Yield ${y} q/ha, price ₹${p}/q and cost of cultivation ₹${c}/ha. Find the net return per hectare.`, [`Gross = ₹${fmt(gross)}; net = gross − cost = ₹${fmt(net)}.`], { expr: `${y}*${p}-${c}` }), net, [gross, gross + c], (x) => `₹${fmt(x)}`, st(net)); }
    const bcr = gross / c; return num(r, D(d, `Yield ${y} q/ha, price ₹${p}/q, cost of cultivation ₹${c}/ha. Find the benefit-cost ratio.`, [`BCR = gross return ÷ cost = ${fmt(gross)} ÷ ${c} = ${fmt(bcr)}.`, 'BCR > 1 means the crop is profitable.'], { expr: `${y}*${p}/${c}` }), bcr, [(gross - c) / c, c / gross], u(''), st(bcr));
  }),
  // ================= INSTRUMENTATION & CONTROL =================
  G('inst', 'Control Systems', 'Second-order systems & steady-state error', (r, d, D) => {
    if (d === 1) { const Kp = pick(r, [1, 3, 4, 9, 19, 24, 49]); const e = 1 / (1 + Kp); return num(r, D(d, `A unity-feedback type-0 system has position error constant Kp = ${Kp}. Find the steady-state error for a unit step input.`, [`e_ss = 1 / (1 + Kp) = 1 / ${1 + Kp} = ${fmt(e, 4)}.`], { expr: `1/(1+${Kp})` }), e, [1 / Kp, Kp / (1 + Kp)], u('', 4), st(e, 0.15)); }
    const wn = pick(r, [2, 3, 4, 5, 6, 8, 10]), z = pick(r, [0.2, 0.25, 0.4, 0.5, 0.6]); const a = 2 * z * wn, b = wn * wn;
    if (d === 2) return num(r, D(d, `For the characteristic equation s² + ${fmt(a)}s + ${b} = 0, find the damping ratio ζ.`, [`Compare with s² + 2ζωₙs + ωₙ² = 0: ωₙ = √${b} = ${wn} rad/s.`, `2ζωₙ = ${fmt(a)} → ζ = ${fmt(a)} / (2 × ${wn}) = ${fmt(z)}.`], { expr: `${a}/(2*Math.sqrt(${b}))` }), z, [a / b, a / wn], u(''), 0.05);
    const Mp = 100 * Math.exp((-z * Math.PI) / Math.sqrt(1 - z * z));
    return num(r, D(d, `A second-order system has damping ratio ζ = ${z}. Find the peak overshoot for a step input.`, [`Mp = e^(−ζπ/√(1−ζ²)) × 100 = ${fmt(Mp)}%.`], { expr: `100*Math.exp(-${z}*Math.PI/Math.sqrt(1-${z}**2))` }), Mp, [100 * z, 100 * Math.exp(-z * Math.PI)], u('%'), st(Mp, 0.12));
  }),
  G('inst', 'Measurements & Instrumentation', 'ADC resolution, thermocouple & 4–20 mA', (r, d, D) => {
    if (d === 1) { const n = pick(r, [8, 10, 12]), V = pick(r, [5, 10]); const res = (V / 2 ** n) * 1000; return num(r, D(d, `An ${n}-bit ADC has a full-scale input of ${V} V. Find its resolution (1 LSB).`, [`Resolution = V_FS / 2ⁿ = ${V} / ${2 ** n} = ${fmt(res, 3)} mV.`], { expr: `${V}/2**${n}*1000` }), res, [(V / (2 ** n - 1)) * 1000 * 1.5, (V / n) * 1000], u('mV', 3), st(res)); }
    if (d === 2) { const S = pick(r, [40, 41, 52]), dT = ri(r, 5, 40) * 10; const e = (S * dT) / 1000; return num(r, D(d, `A thermocouple has sensitivity ${S} µV/°C. Find its EMF when the hot junction is ${dT} °C above the cold junction.`, [`EMF = S × ΔT = ${S} µV/°C × ${dT} °C = ${fmt(S * dT)} µV = ${fmt(e)} mV.`], { expr: `${S}*${dT}/1000` }), e, [S * dT, e * 10], u('mV'), st(e)); }
    const lo = 0, hi = pick(r, [100, 200, 250, 500]), x = ri(r, 1, 9) * (hi / 10); const I = 4 + (16 * (x - lo)) / (hi - lo);
    return num(r, D(d, `A transmitter with range ${lo}–${hi} °C gives a 4–20 mA output. What current corresponds to ${x} °C?`, [`I = 4 + 16 × (${x} − ${lo}) / (${hi} − ${lo}) = ${fmt(I)} mA.`], { expr: `4+16*(${x}-${lo})/(${hi}-${lo})` }), I, [(20 * x) / hi, 16 * (x / hi)], u('mA'), 0.5);
  }),
  // ================= CHEMICAL =================
  G('cheme', 'Chemical Reaction Engineering', 'Batch, CSTR & PFR (first order)', (r, d, D) => {
    const k = pick(r, [0.05, 0.1, 0.2, 0.25, 0.5]), X = pick(r, [0.5, 0.6, 0.75, 0.8, 0.9]);
    if (d === 1) { const t = ri(r, 2, 20); const Xb = 1 - Math.exp(-k * t); return num(r, D(d, `A first-order liquid reaction (k = ${k} min⁻¹) runs in a batch reactor for ${t} min. Find the conversion.`, [`X = 1 − e^(−kt) = 1 − e^(−${fmt(k * t)}) = ${fmt(Xb, 4)}.`], { expr: `1-Math.exp(-${k}*${t})` }), Xb, [k * t, Math.exp(-k * t)], u('', 4), st(Xb, 0.1)); }
    if (d === 2) { const tau = X / (k * (1 - X)); return num(r, D(d, `Find the space time of a CSTR needed for ${X * 100}% conversion of a first-order reaction with k = ${k} min⁻¹.`, [`CSTR (first order): τ = X / (k(1 − X)) = ${X} / (${k} × ${fmt(1 - X)}) = ${fmt(tau)} min.`], { expr: `${X}/(${k}*(1-${X}))` }), tau, [-Math.log(1 - X) / k, X / k], u('min'), st(tau)); }
    const tau = -Math.log(1 - X) / k; return num(r, D(d, `Find the space time of a PFR needed for ${X * 100}% conversion of a first-order reaction with k = ${k} min⁻¹.`, [`PFR (first order): τ = −ln(1 − X) / k = ${fmt(-Math.log(1 - X), 4)} / ${k} = ${fmt(tau)} min.`, 'A CSTR needs a larger τ for the same conversion.'], { expr: `-Math.log(1-${X})/${k}` }), tau, [X / (k * (1 - X)), X / k], u('min'), st(tau));
  }),
  G('cheme', 'Heat Transfer Operations', 'LMTD & Arrhenius', (r, d, D) => {
    if (d <= 2) { const a = ri(r, 30, 90), b = ri(r, 10, Math.max(11, a - 8)); const L = (a - b) / Math.log(a / b); return num(r, D(d, `In a heat exchanger the terminal temperature differences are ${a} °C and ${b} °C. Find the LMTD.`, [`LMTD = (ΔT₁ − ΔT₂) / ln(ΔT₁/ΔT₂) = (${a} − ${b}) / ln(${a}/${b}) = ${fmt(L)} °C.`], { expr: `(${a}-${b})/Math.log(${a}/${b})`, trap: 'The arithmetic mean is always a bit larger than the LMTD.' }), L, [(a + b) / 2, a - b], u('°C'), st(L)); }
    const Ea = pick(r, [40, 50, 60, 80]), T1 = 300, T2 = pick(r, [310, 320, 330]); const ratio = Math.exp((Ea * 1000 / 8.314) * (1 / T1 - 1 / T2));
    return num(r, D(d, `A reaction has activation energy ${Ea} kJ/mol. By what factor does k increase from ${T1} K to ${T2} K? (R = 8.314 J/mol·K)`, [`k₂/k₁ = exp[(Ea/R)(1/T₁ − 1/T₂)] = exp[(${Ea * 1000}/8.314)(1/${T1} − 1/${T2})] = ${fmt(ratio)}.`], { expr: `Math.exp(${Ea}*1000/8.314*(1/${T1}-1/${T2}))` }), ratio, [ratio * 2, T2 / T1], u(''), st(ratio, 0.12));
  }),
  // ================= PRODUCTION / AEROSPACE / METALLURGY (mech) =================
  G('mech', 'Manufacturing', 'Machining time & MRR', (r, d, D) => {
    const L = ri(r, 5, 40) * 10, f = pick(r, [0.1, 0.2, 0.25, 0.3, 0.5]), N = pick(r, [200, 250, 400, 500, 800]);
    if (d <= 2) { const T = L / (f * N); return num(r, D(d, `A bar is turned over a length of ${L} mm at feed ${f} mm/rev and spindle speed ${N} rpm. Find the machining time for one pass.`, [`T = L / (f × N) = ${L} / (${f} × ${N}) = ${fmt(T)} min.`], { expr: `${L}/(${f}*${N})` }), T, [(L * f) / N, L / N], u('min'), st(T)); }
    const v = pick(r, [30, 40, 60, 80, 100]), dc = pick(r, [1, 1.5, 2, 3]); const mrr = v * 1000 * f * dc;
    return num(r, D(d, `In turning, cutting speed is ${v} m/min, feed ${f} mm/rev and depth of cut ${dc} mm. Find the material removal rate.`, [`MRR = v × f × d = ${v * 1000} mm/min × ${f} mm × ${dc} mm = ${fmt(mrr)} mm³/min.`], { expr: `${v}*1000*${f}*${dc}` }), mrr, [v * f * dc, mrr / 10], u('mm³/min'), st(mrr));
  }),
  G('mech', 'Aerodynamics & Flight Mechanics', 'Mach number & lift', (r, d, D) => {
    const T = pick(r, [216.65, 250, 273, 288, 300]); const a = Math.sqrt(1.4 * 287 * T);
    if (d === 1) return num(r, D(d, `Find the speed of sound in air at ${T} K. (γ = 1.4, R = 287 J/kg·K)`, [`a = √(γRT) = √(1.4 × 287 × ${T}) = ${fmt(a)} m/s.`], { expr: `Math.sqrt(1.4*287*${T})` }), a, [Math.sqrt(287 * T), 1.4 * 287 * T / 1000], u('m/s'), st(a));
    if (d === 2) { const V = ri(r, 10, 60) * 10; const M = V / a; return num(r, D(d, `An aircraft flies at ${V} m/s where the air temperature is ${T} K. Find its Mach number. (γ = 1.4, R = 287 J/kg·K)`, [`a = √(γRT) = ${fmt(a)} m/s; M = V/a = ${V}/${fmt(a)} = ${fmt(M)}.`, M > 1 ? 'M > 1 → supersonic.' : 'M < 1 → subsonic.'], { expr: `${V}/Math.sqrt(1.4*287*${T})` }), M, [a / V, V / 340 * 1.2], u(''), st(M)); }
    const rho = pick(r, [1.225, 0.9, 0.7]), V = ri(r, 5, 25) * 10, S = ri(r, 10, 60), CL = pick(r, [0.3, 0.4, 0.5, 0.8, 1.2]); const Lf = (0.5 * rho * V * V * S * CL) / 1000;
    return num(r, D(d, `Find the lift on a wing: ρ = ${rho} kg/m³, V = ${V} m/s, wing area S = ${S} m², C_L = ${CL}.`, [`L = ½ρV²SC_L = 0.5 × ${rho} × ${V}² × ${S} × ${CL} = ${fmt(Lf)} kN.`], { expr: `0.5*${rho}*${V}**2*${S}*${CL}/1000` }), Lf, [Lf * 2, (rho * V * S * CL) / 1000], u('kN'), st(Lf));
  }),
  G('mech', 'Physical Metallurgy', 'Crystal density & packing', (r, d, D) => {
    const cases: [string, number, number, number][] = [['iron (BCC)', 2, 55.85, 286.6], ['copper (FCC)', 4, 63.55, 361.5], ['aluminium (FCC)', 4, 26.98, 404.9], ['chromium (BCC)', 2, 52.0, 288.5], ['nickel (FCC)', 4, 58.69, 352.4]];
    const [name, n, A, a] = pick(r, cases);
    if (d === 1) { const rad = n === 2 ? (Math.sqrt(3) * a) / 4 : (Math.sqrt(2) * a) / 4; return num(r, D(d, `The lattice parameter of ${name} is ${a} pm. Find the atomic radius.`, [n === 2 ? `BCC: atoms touch along the body diagonal → 4r = √3·a → r = ${fmt(rad)} pm.` : `FCC: atoms touch along the face diagonal → 4r = √2·a → r = ${fmt(rad)} pm.`], { expr: n === 2 ? `Math.sqrt(3)*${a}/4` : `Math.sqrt(2)*${a}/4` }), rad, [a / 2, n === 2 ? (Math.sqrt(2) * a) / 4 : (Math.sqrt(3) * a) / 4], u('pm'), st(rad)); }
    const rho = (n * A) / ((a * 1e-10) ** 3 * 6.022e23);
    return num(r, D(d, `${name[0].toUpperCase() + name.slice(1)} has lattice parameter a = ${a} pm and atomic mass ${A} g/mol. Find its theoretical density. (N_A = 6.022 × 10²³)`, [`Atoms per cell n = ${n}. ρ = nA / (a³N_A) with a = ${a} × 10⁻¹⁰ cm.`, `ρ = ${n} × ${A} / ((${a}×10⁻¹⁰)³ × 6.022×10²³) = ${fmt(rho)} g/cm³.`], { expr: `${n}*${A}/((${a}*1e-10)**3*6.022e23)` }), rho, [rho / 2, rho * 2], u('g/cm³'), st(rho));
  }),
  // ================= BIOTECHNOLOGY =================
  G('biology', 'Biotechnology', 'Microbial growth calculations', (r, d, D) => {
    const g = pick(r, [20, 30, 40, 60]), t = g * ri(r, 2, 8), N0 = pick(r, [100, 500, 1000, 2000]);
    if (d <= 2) { const N = N0 * 2 ** (t / g); return num(r, D(d, `A bacterial culture starts with ${N0} cells and doubles every ${g} min. How many cells are there after ${t} min (exponential phase)?`, [`Generations = ${t}/${g} = ${t / g}. N = N₀ × 2^${t / g} = ${fmt(N)}.`], { expr: `${N0}*2**(${t}/${g})` }), N, [N0 * (t / g) * 2, N / 2], (x) => fmt(x), st(N)); }
    const mu = Math.LN2 / (g / 60); return num(r, D(d, `A culture has a doubling time of ${g} min. Find its specific growth rate μ (per hour).`, [`μ = ln 2 / t_d = 0.693 / ${fmt(g / 60, 4)} h = ${fmt(mu)} h⁻¹.`], { expr: `Math.log(2)/(${g}/60)` }), mu, [1 / (g / 60), 0.693 / g], u('h⁻¹'), st(mu));
  }),
  // ================= DATA SCIENCE =================
  G('cs', 'Data Science & ML Basics', 'Classification metrics', (r, d, D) => {
    const TP = ri(r, 20, 90), FP = ri(r, 2, 30), FN = ri(r, 2, 30), TN = ri(r, 20, 120);
    const which = d === 1 ? pick(r, ['acc', 'prec']) : d === 2 ? pick(r, ['prec', 'rec']) : 'f1';
    const P = TP / (TP + FP), R = TP / (TP + FN);
    const head = `A classifier gives TP = ${TP}, FP = ${FP}, FN = ${FN}, TN = ${TN}.`;
    if (which === 'acc') { const a = (TP + TN) / (TP + FP + FN + TN); return num(r, D(d, `${head} Find its accuracy.`, [`Accuracy = (TP + TN) / total = ${TP + TN} / ${TP + FP + FN + TN} = ${fmt(a, 4)}.`], { expr: `(${TP}+${TN})/(${TP}+${FP}+${FN}+${TN})` }), a, [P, R], u('', 4), 0.02); }
    if (which === 'prec') return num(r, D(d, `${head} Find its precision.`, [`Precision = TP / (TP + FP) = ${TP} / ${TP + FP} = ${fmt(P, 4)}.`], { expr: `${TP}/(${TP}+${FP})`, trap: 'Recall uses FN, not FP.' }), P, [R, TP / (TP + FP + FN)], u('', 4), 0.02);
    if (which === 'rec') return num(r, D(d, `${head} Find its recall (sensitivity).`, [`Recall = TP / (TP + FN) = ${TP} / ${TP + FN} = ${fmt(R, 4)}.`], { expr: `${TP}/(${TP}+${FN})` }), R, [P, TP / (TP + FP + FN)], u('', 4), 0.02);
    const F1 = (2 * P * R) / (P + R); return num(r, D(d, `${head} Find its F1 score.`, [`P = ${fmt(P, 4)}, R = ${fmt(R, 4)}. F1 = 2PR/(P + R) = ${fmt(F1, 4)}.`], { expr: `2*(${TP}/(${TP}+${FP}))*(${TP}/(${TP}+${FN}))/((${TP}/(${TP}+${FP}))+(${TP}/(${TP}+${FN})))` }), F1, [(P + R) / 2, P * R], u('', 4), 0.02);
  }),
  G('cs', 'Data Science & ML Basics', 'Mean, variance & standard deviation', (r, d, D) => {
    const n = d === 1 ? 4 : 5; const xs = Array.from({ length: n }, () => ri(r, 1, 20)); const m = xs.reduce((a, b) => a + b, 0) / n; const v = xs.reduce((a, b) => a + (b - m) ** 2, 0) / n;
    const list = xs.join(', ');
    if (d === 1) return num(r, D(d, `Find the mean of: ${list}.`, [`Mean = (${xs.join(' + ')}) / ${n} = ${fmt(m)}.`], { expr: `(${xs.join('+')})/${n}` }), m, [m + 1, xs.reduce((a, b) => a + b, 0)], u(''), 0.5);
    if (d === 2) return num(r, D(d, `Find the population variance of: ${list}.`, [`Mean = ${fmt(m)}. Variance = Σ(x − mean)² / n = ${fmt(v)}.`], { expr: `[${xs.join(',')}].reduce((a,b)=>a+(b-(${xs.join('+')})/${n})**2,0)/${n}` }), v, [Math.sqrt(v), (v * n) / (n - 1)], u(''), st(v, 0.12) + 0.3);
    const s = Math.sqrt(v); return num(r, D(d, `Find the population standard deviation of: ${list}.`, [`Mean = ${fmt(m)}, variance = ${fmt(v)}, σ = √variance = ${fmt(s)}.`], { expr: `Math.sqrt([${xs.join(',')}].reduce((a,b)=>a+(b-(${xs.join('+')})/${n})**2,0)/${n})` }), s, [v, Math.sqrt((v * n) / (n - 1)) + 0.5], u(''), st(s, 0.12) + 0.2);
  }),
  // ================= COMMERCE =================
  G('commerce', 'Accounting', 'Depreciation (SLM & WDV)', (r, d, D) => {
    const C = ri(r, 2, 40) * 10000, S = ri(r, 0, 4) * 5000, n = pick(r, [4, 5, 8, 10]);
    if (d <= 2) { const dep = (C - S) / n; return num(r, D(d, `A machine costs ₹${C.toLocaleString('en-IN')}, has a scrap value of ₹${S.toLocaleString('en-IN')} and a useful life of ${n} years. Find annual depreciation by the straight-line method.`, [`SLM depreciation = (cost − scrap) / life = (${C} − ${S}) / ${n} = ₹${fmt(dep)}.`], { expr: `(${C}-${S})/${n}` }), dep, [C / n, (C + S) / n], (x) => `₹${fmt(x)}`, st(dep)); }
    const rate = pick(r, [10, 15, 20, 25]), yrs = pick(r, [2, 3]); const bv = C * (1 - rate / 100) ** yrs;
    return num(r, D(d, `A machine bought for ₹${C.toLocaleString('en-IN')} is depreciated at ${rate}% p.a. on the written-down value. Find its book value after ${yrs} years.`, [`Book value = cost × (1 − r)ⁿ = ${C} × ${fmt(1 - rate / 100)}^${yrs} = ₹${fmt(bv)}.`], { expr: `${C}*(1-${rate}/100)**${yrs}` }), bv, [C * (1 - (rate * yrs) / 100), C * (1 - rate / 100)], (x) => `₹${fmt(x)}`, st(bv));
  }),
  G('commerce', 'Business Economics', 'Elasticity & national income', (r, d, D) => {
    if (d <= 2) { const dq = pick(r, [5, 10, 15, 20, 30]), dp = pick(r, [5, 10, 20, 25]); const e = dq / dp; return num(r, D(d, `When price rises by ${dp}%, quantity demanded falls by ${dq}%. Find the price elasticity of demand (absolute value).`, [`|e| = %ΔQ / %ΔP = ${dq} / ${dp} = ${fmt(e)}.`, e > 1 ? 'Greater than 1 → elastic.' : e < 1 ? 'Less than 1 → inelastic.' : 'Equal to 1 → unitary elastic.'], { expr: `${dq}/${dp}` }), e, [dp / dq, dq * dp / 100], u(''), 0.1); }
    const gdp = ri(r, 100, 300) * 10, nfia = ri(r, -20, 20) * 5, dep = ri(r, 5, 30) * 5; const nnp = gdp + nfia - dep;
    return num(r, D(d, `GDP at market prices = ₹${gdp} crore, net factor income from abroad = ₹${nfia} crore, depreciation = ₹${dep} crore. Find NNP at market prices.`, [`GNP = GDP + NFIA = ${gdp + nfia}; NNP = GNP − depreciation = ₹${fmt(nnp)} crore.`], { expr: `${gdp}+(${nfia})-${dep}` }), nnp, [gdp - dep, gdp + nfia], (x) => `₹${fmt(x)} crore`, st(nnp));
  }),
  // ================= PRE-CLINICAL (medical) =================
  G('medical', 'Physiology', 'Cardiac output, MAP & clearance', (r, d, D) => {
    if (d === 1) { const hr = ri(r, 60, 100), sv = ri(r, 55, 90); const co = (hr * sv) / 1000; return num(r, D(d, `Heart rate is ${hr} beats/min and stroke volume is ${sv} mL. Find the cardiac output.`, [`CO = HR × SV = ${hr} × ${sv} mL = ${hr * sv} mL/min = ${fmt(co)} L/min.`], { expr: `${hr}*${sv}/1000` }), co, [hr * sv, co * 2], u('L/min'), st(co)); }
    if (d === 2) { const sbp = ri(r, 100, 150), dbp = ri(r, 60, 95); const map = dbp + (sbp - dbp) / 3; return num(r, D(d, `Blood pressure is ${sbp}/${dbp} mmHg. Estimate the mean arterial pressure.`, [`MAP ≈ DBP + (SBP − DBP)/3 = ${dbp} + ${sbp - dbp}/3 = ${fmt(map)} mmHg.`], { expr: `${dbp}+(${sbp}-${dbp})/3` }), map, [(sbp + dbp) / 2, sbp - dbp], u('mmHg'), st(map, 0.05)); }
    const U = ri(r, 50, 150), V = pick(r, [1, 1.2, 1.5, 2]), P = pick(r, [1, 1.2, 0.8]); const C = (U * V) / P;
    return num(r, D(d, `Urine creatinine = ${U} mg/dL, urine flow = ${V} mL/min, plasma creatinine = ${P} mg/dL. Find creatinine clearance.`, [`Clearance = (U × V) / P = (${U} × ${V}) / ${P} = ${fmt(C)} mL/min.`], { expr: `${U}*${V}/${P}` }), C, [(U * P) / V, U / P], u('mL/min'), st(C));
  }),
];
