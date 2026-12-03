import { type GenDef, type Draft, ri, pick, num, mcq, fmt } from '../core';

const P = (topic: string, sub: string, d: 1 | 2 | 3, q: string, exp: string[], extra: Partial<Draft> = {}): Draft => ({ subject: 'physics', topic, sub, d, q, exp, ...extra });
const C = (topic: string, sub: string, d: 1 | 2 | 3, q: string, exp: string[], extra: Partial<Draft> = {}): Draft => ({ subject: 'chemistry', topic, sub, d, q, exp, ...extra });
const M = (name: string, ...steps: string[]) => ({ name, steps });
const u = (unit: string, dp = 2) => (x: number) => `${fmt(x, dp)} ${unit}`;

export const PHYSICS: GenDef[] = [
  { subject: 'physics', topic: 'Kinematics', sub: 'Equations of motion', gen: (r, d) => {
    const uu = ri(r, 0, 20), a = ri(r, 1, 6), t = ri(r, 2, 10); const kind = d === 1 ? 'v' : pick(r, ['v', 's', 'v2']);
    if (kind === 'v') { const v = uu + a * t; return num(r, P('Kinematics', 'Equations of motion', d, `A body starts with ${uu} m/s and accelerates uniformly at ${a} m/s² for ${t} s. Find its final velocity.`, [`v = u + at = ${uu} + ${a}×${t} = ${v} m/s.`], { expr: `${uu}+${a}*${t}` }), v, [a * t, uu * t], u('m/s'), 2); }
    if (kind === 's') { const s = uu * t + 0.5 * a * t * t; return num(r, P('Kinematics', 'Equations of motion', d, `A car moving at ${uu} m/s accelerates at ${a} m/s² for ${t} s. How far does it travel in this time?`, [`s = ut + ½at² = ${uu * t} + ${0.5 * a * t * t} = ${fmt(s)} m.`], { expr: `${uu}*${t}+0.5*${a}*${t}**2`, alt: [M('Average velocity', `v = ${uu + a * t}; average = (${uu} + ${uu + a * t})/2 = ${(2 * uu + a * t) / 2}; s = average × t = ${fmt(s)} m.`)] }), s, [uu * t + a * t * t, uu * t], u('m'), Math.max(2, Math.round(s * 0.1))); }
    const v = uu + a * t; const s = (v * v - uu * uu) / (2 * a);
    return num(r, P('Kinematics', 'Equations of motion', d, `A body accelerates uniformly from ${uu} m/s to ${v} m/s at ${a} m/s². Find the distance covered.`, [`v² = u² + 2as → s = (v² − u²)/2a = (${v * v} − ${uu * uu})/${2 * a} = ${fmt(s)} m.`], { expr: `(${v}**2-${uu}**2)/(2*${a})` }), s, [(v - uu) / a, (v * v) / (2 * a)], u('m'), Math.max(2, Math.round(s * 0.1)));
  } },
  { subject: 'physics', topic: 'Kinematics', sub: 'Projectile & free fall', gen: (r, d) => {
    if (d === 1) { const t = ri(r, 1, 6); const h = 0.5 * 10 * t * t; return num(r, P('Kinematics', 'Projectile & free fall', d, `A stone is dropped from rest and hits the ground after ${t} s. Find the height of fall. (g = 10 m/s²)`, [`h = ½gt² = ½ × 10 × ${t * t} = ${h} m.`], { expr: `0.5*10*${t}**2` }), h, [10 * t * t, 10 * t], u('m'), 5); }
    const v = pick(r, [10, 20, 30, 40, 50]), ang = pick(r, [30, 45, 60]); const R = (v * v * Math.sin((2 * ang * Math.PI) / 180)) / 10;
    return num(r, P('Kinematics', 'Projectile & free fall', d, `A ball is projected at ${v} m/s at ${ang}° to the horizontal. Find its horizontal range. (g = 10 m/s²)`, [`R = u² sin 2θ / g = ${v * v} × sin ${2 * ang}° / 10 = ${fmt(R)} m.`], { expr: `${v}**2*Math.sin(2*${ang}*Math.PI/180)/10`, tip: 'Range is maximum at 45°; angles θ and 90° − θ give the same range.' }), R, [(v * v) / 10, R / 2], u('m'), Math.max(2, Math.round(R * 0.1)));
  } },
  { subject: 'physics', topic: 'Laws of Motion', sub: 'F = ma & friction', gen: (r, d) => {
    const m = ri(r, 2, 20), a = ri(r, 1, 8); if (d === 1) return num(r, P('Laws of Motion', 'F = ma & friction', d, `What force is needed to give a ${m} kg mass an acceleration of ${a} m/s²?`, [`F = ma = ${m} × ${a} = ${m * a} N.`], { expr: `${m}*${a}` }), m * a, [m + a, m / a], u('N'), 2);
    const mu = pick(r, [0.1, 0.2, 0.25, 0.3, 0.5]); const F = m * a + mu * m * 10 + (d === 3 ? 0 : 0);
    return num(r, P('Laws of Motion', 'F = ma & friction', d, `A ${m} kg block on a rough floor (μ = ${mu}) must accelerate at ${a} m/s². What horizontal force is needed? (g = 10 m/s²)`, [`Friction = μmg = ${mu} × ${m} × 10 = ${fmt(mu * m * 10)} N.`, `F = ma + friction = ${m * a} + ${fmt(mu * m * 10)} = ${fmt(F)} N.`], { expr: `${m}*${a}+${mu}*${m}*10`, trap: 'Forgetting friction, or subtracting it instead of adding.' }), F, [m * a, m * a - mu * m * 10], u('N'), Math.max(2, Math.round(F * 0.1)));
  } },
  { subject: 'physics', topic: 'Work, Energy & Power', sub: 'KE, PE & power', gen: (r, d) => {
    const m = ri(r, 1, 20), v = ri(r, 2, 20), h = ri(r, 2, 30); const k = pick(r, d === 1 ? ['ke', 'pe'] : ['ke', 'pe', 'pow', 'vfall']);
    if (k === 'ke') return num(r, P('Work, Energy & Power', 'KE, PE & power', d, `Find the kinetic energy of a ${m} kg body moving at ${v} m/s.`, [`KE = ½mv² = ½ × ${m} × ${v * v} = ${fmt(0.5 * m * v * v)} J.`], { expr: `0.5*${m}*${v}**2` }), 0.5 * m * v * v, [m * v * v, m * v], u('J'), Math.max(2, Math.round(0.05 * m * v * v)));
    if (k === 'pe') return num(r, P('Work, Energy & Power', 'KE, PE & power', d, `Find the potential energy of a ${m} kg mass raised ${h} m. (g = 10 m/s²)`, [`PE = mgh = ${m} × 10 × ${h} = ${m * 10 * h} J.`], { expr: `${m}*10*${h}` }), m * 10 * h, [m * h, m * 9.8 * h], u('J'), m * 10);
    if (k === 'pow') { const t = ri(r, 2, 20); const p = (m * 10 * h) / t; return num(r, P('Work, Energy & Power', 'KE, PE & power', d, `A motor lifts ${m * 10} kg to a height of ${h} m in ${t} s. What is its power? (g = 10 m/s²)`, [`Work = mgh = ${m * 10} × 10 × ${h} = ${m * 100 * h} J.`, `Power = W/t = ${fmt(p * 10)} W.`], { expr: `${m * 10}*10*${h}/${t}` }), p * 10, [m * 100 * h, p], u('W'), Math.max(5, Math.round(p))); }
    const vv = Math.sqrt(2 * 10 * h * 5); return num(r, P('Work, Energy & Power', 'KE, PE & power', d, `A body falls freely from ${h * 5} m. Using energy conservation, find its speed just before hitting the ground. (g = 10 m/s²)`, [`mgh = ½mv² → v = √(2gh) = √(2 × 10 × ${h * 5}) = ${fmt(vv)} m/s.`], { expr: `Math.sqrt(2*10*${h * 5})`, tip: 'Mass cancels: speed after a fall does not depend on mass (ignoring air).' }), vv, [2 * 10 * h * 5, vv * 2], u('m/s'), 2);
  } },
  { subject: 'physics', topic: 'Gravitation', sub: 'g, orbits & escape speed', gen: (r, d) => {
    const cases = [
      { q: 'If the radius of the Earth shrinks to half while mass stays the same, g on the surface becomes:', a: '4 times', w: ['2 times', 'half', 'unchanged'], e: ['g = GM/R². Halving R multiplies g by 4.'] },
      { q: 'Escape velocity from the Earth\'s surface is about:', a: '11.2 km/s', w: ['7.9 km/s', '3 km/s', '42 km/s'], e: ['vₑ = √(2gR) ≈ 11.2 km/s; orbital speed near the surface ≈ 7.9 km/s.'] },
      { q: 'The ratio of escape velocity to orbital velocity near the Earth\'s surface is:', a: '√2', w: ['2', '1/√2', '1'], e: ['vₑ = √(2gR), v₀ = √(gR) → ratio √2.'] },
      { q: 'A body weighs 60 N on Earth. Its weight on the Moon (g_moon = g/6) is:', a: '10 N', w: ['60 N', '360 N', '6 N'], e: ['W = mg; on the Moon W = 60/6 = 10 N. Mass is unchanged.'] },
      { q: 'If the distance between two masses is doubled, the gravitational force becomes:', a: 'One-fourth', w: ['Half', 'Double', 'Four times'], e: ['F ∝ 1/r² → (1/2)² = 1/4.'] },
      { q: 'The time period of a geostationary satellite is:', a: '24 hours', w: ['12 hours', '1 hour', '365 days'], e: ['It matches Earth\'s rotation, so it appears fixed above one point.'] },
      { q: 'Kepler\'s third law states that T² is proportional to:', a: 'r³', w: ['r²', 'r', '1/r'], e: ['T² ∝ r³ for planets/satellites around the same central mass.'] },
    ];
    const c = pick(r, cases); return mcq(r, P('Gravitation', 'g, orbits & escape speed', d, c.q, c.e), c.a, c.w);
  } },
  { subject: 'physics', topic: 'Fluids & Properties of Matter', sub: 'Density & pressure', gen: (r, d) => {
    const m = ri(r, 2, 50) * 10, V = pick(r, [2, 4, 5, 10, 20, 25]); const k = pick(r, d === 1 ? ['rho'] : ['rho', 'press', 'hyd']);
    if (k === 'rho') return num(r, P('Fluids & Properties of Matter', 'Density & pressure', d, `A block of mass ${m} g has a volume of ${V} cm³. Find its density.`, [`ρ = m/V = ${m}/${V} = ${fmt(m / V)} g/cm³.`], { expr: `${m}/${V}` }), m / V, [m * V, V / m], u('g/cm³'), 1);
    if (k === 'press') { const F = ri(r, 10, 200) * 10, A = pick(r, [0.5, 2, 4, 5, 10]); return num(r, P('Fluids & Properties of Matter', 'Density & pressure', d, `A force of ${F} N acts on an area of ${A} m². Find the pressure.`, [`P = F/A = ${F}/${A} = ${fmt(F / A)} Pa.`], { expr: `${F}/${A}` }), F / A, [F * A], u('Pa'), Math.max(5, Math.round(F / A / 10))); }
    const h = ri(r, 2, 50); return num(r, P('Fluids & Properties of Matter', 'Density & pressure', d, `Find the gauge pressure at a depth of ${h} m in water. (ρ = 1000 kg/m³, g = 10 m/s²)`, [`P = ρgh = 1000 × 10 × ${h} = ${10000 * h} Pa.`], { expr: `1000*10*${h}` }), 10000 * h, [1000 * h, 100000 + 10000 * h], u('Pa'), 10000);
  } },
  { subject: 'physics', topic: 'Heat & Thermodynamics', sub: 'Heat capacity & gas laws', gen: (r, d) => {
    const m = ri(r, 1, 10) / 2, dT = ri(r, 5, 60); const c = pick(r, [{ n: 'water', c: 4200 }, { n: 'aluminium', c: 900 }, { n: 'copper', c: 400 }, { n: 'iron', c: 450 }]);
    if (d <= 2) return num(r, P('Heat & Thermodynamics', 'Heat capacity & gas laws', d, `How much heat is needed to raise the temperature of ${m} kg of ${c.n} by ${dT} °C? (c = ${c.c} J/kg°C)`, [`Q = mcΔT = ${m} × ${c.c} × ${dT} = ${fmt(m * c.c * dT)} J.`], { expr: `${m}*${c.c}*${dT}` }), m * c.c * dT, [c.c * dT, m * c.c], u('J'), Math.round(m * c.c * dT * 0.1));
    const T1 = pick(r, [300, 400, 250]), T2 = T1 + pick(r, [100, 200, -50]); const P1 = ri(r, 1, 5); const P2 = (P1 * T2) / T1;
    return num(r, P('Heat & Thermodynamics', 'Heat capacity & gas laws', d, `A gas in a rigid container is at ${P1} atm and ${T1} K. Find its pressure at ${T2} K.`, [`At constant volume P/T is constant: P₂ = P₁T₂/T₁ = ${P1} × ${T2}/${T1} = ${fmt(P2)} atm.`], { expr: `${P1}*${T2}/${T1}`, trap: 'Using °C instead of kelvin.' }), P2, [(P1 * T1) / T2], u('atm'), 0.25);
  } },
  { subject: 'physics', topic: 'Waves & Sound', sub: 'v = fλ', gen: (r, d) => {
    const f = ri(r, 1, 20) * 50, lam = pick(r, [0.5, 1, 1.5, 2, 0.25]); const v = f * lam; const ask = pick(r, ['v', 'lam']);
    if (ask === 'v') return num(r, P('Waves & Sound', 'v = fλ', d, `A wave of frequency ${f} Hz has wavelength ${lam} m. Find its speed.`, [`v = fλ = ${f} × ${lam} = ${fmt(v)} m/s.`], { expr: `${f}*${lam}` }), v, [f / lam], u('m/s'), Math.max(5, Math.round(v * 0.1)));
    return num(r, P('Waves & Sound', 'v = fλ', d, `Sound travels at ${v} m/s. Find the wavelength of a ${f} Hz note.`, [`λ = v/f = ${v}/${f} = ${fmt(lam)} m.`], { expr: `${v}/${f}` }), lam, [f / v, lam * 2], u('m'), 0.25);
  } },
  { subject: 'physics', topic: 'Optics', sub: 'Mirrors & lenses', gen: (r, d) => {
    const f = pick(r, [10, 12, 15, 20, 25, 30]); const uo = -pick(r, [f * 2, f * 3, f * 1.5, f * 4]); const v = 1 / (1 / f + 1 / uo);
    if (d === 1) { const pw = 100 / f; return num(r, P('Optics', 'Mirrors & lenses', d, `Find the power of a convex lens of focal length ${f} cm.`, [`P = 100/f(cm) = 100/${f} = ${fmt(pw)} D.`], { expr: `100/${f}` }), pw, [f / 100, 1 / f], u('D'), 0.5); }
    return num(r, P('Optics', 'Mirrors & lenses', d, `An object is placed ${-uo} cm in front of a convex lens of focal length ${f} cm. Find the image distance.`, [`Lens formula: 1/v − 1/u = 1/f, with u = ${uo}.`, `1/v = 1/${f} + 1/(${uo}) → v = ${fmt(v)} cm (real, on the other side).`], { expr: `1/(1/${f}+1/(${uo}))`, trap: 'Sign convention: u is negative for a real object in front of the lens.' }), v, [1 / (1 / f - 1 / uo)], u('cm'), 2);
  } },
  { subject: 'physics', topic: 'Current Electricity', sub: "Ohm's law & circuits", gen: (r, d) => {
    const R1 = ri(r, 1, 12), R2 = ri(r, 1, 12), V = ri(r, 1, 24); const k = pick(r, d === 1 ? ['ohm', 'series'] : ['par', 'power', 'series']);
    if (k === 'ohm') return num(r, P('Current Electricity', "Ohm's law & circuits", d, `A ${R1} Ω resistor is connected to ${V} V. Find the current.`, [`I = V/R = ${V}/${R1} = ${fmt(V / R1)} A.`], { expr: `${V}/${R1}` }), V / R1, [V * R1, R1 / V], u('A'), 0.5);
    if (k === 'series') return num(r, P('Current Electricity', "Ohm's law & circuits", d, `Resistors of ${R1} Ω and ${R2} Ω are connected in series. Find the equivalent resistance.`, [`Series: R = R₁ + R₂ = ${R1 + R2} Ω.`], { expr: `${R1}+${R2}` }), R1 + R2, [(R1 * R2) / (R1 + R2)], u('Ω'), 1);
    if (k === 'par') return num(r, P('Current Electricity', "Ohm's law & circuits", d, `Resistors of ${R1} Ω and ${R2} Ω are connected in parallel. Find the equivalent resistance.`, [`Parallel: R = R₁R₂/(R₁ + R₂) = ${R1 * R2}/${R1 + R2} = ${fmt((R1 * R2) / (R1 + R2))} Ω.`], { expr: `1/(1/${R1}+1/${R2})`, tip: 'Parallel resistance is always smaller than the smallest resistor.' }), (R1 * R2) / (R1 + R2), [R1 + R2], u('Ω'), 0.5);
    return num(r, P('Current Electricity', "Ohm's law & circuits", d, `A ${R1} Ω heater runs on ${V * 10} V. Find the power it consumes.`, [`P = V²/R = ${(V * 10) ** 2}/${R1} = ${fmt(((V * 10) ** 2) / R1)} W.`], { expr: `${V * 10}**2/${R1}` }), ((V * 10) ** 2) / R1, [(V * 10) / R1, V * 10 * R1], u('W'), Math.max(5, Math.round(((V * 10) ** 2) / R1 * 0.1)));
  } },
  { subject: 'physics', topic: 'Electrostatics', sub: "Coulomb's law & capacitors", gen: (r, d) => {
    if (d === 1 || pick(r, [0, 1])) { const f = pick(r, [2, 3, 4]); const ans = pick(r, [true, false]); return mcq(r, P('Electrostatics', "Coulomb's law & capacitors", d, ans ? `If the distance between two point charges is made ${f} times, the force becomes:` : `If both charges are made ${f} times (distance fixed), the force becomes:`, [ans ? `F ∝ 1/r² → 1/${f * f} times.` : `F ∝ q₁q₂ → ${f * f} times.`]), ans ? `1/${f * f} times` : `${f * f} times`, ans ? [`1/${f} times`, `${f * f} times`, `${f} times`] : [`${f} times`, `1/${f * f} times`, `${2 * f} times`]); }
    const Cc = ri(r, 1, 20), V = ri(r, 2, 50); return num(r, P('Electrostatics', "Coulomb's law & capacitors", d, `A ${Cc} μF capacitor is charged to ${V} V. Find the energy stored.`, [`U = ½CV² = ½ × ${Cc}×10⁻⁶ × ${V * V} = ${fmt(0.5 * Cc * V * V)} μJ.`], { expr: `0.5*${Cc}*${V}**2` }), 0.5 * Cc * V * V, [Cc * V * V, Cc * V], u('μJ'), Math.max(5, Math.round(0.05 * Cc * V * V)));
  } },
  { subject: 'physics', topic: 'Oscillations (SHM)', sub: 'Pendulum & spring', gen: (r, d) => {
    const L = pick(r, [1, 4, 9, 16, 0.25]); const k = pick(r, [true, false]);
    if (k) { const f = pick(r, [2, 3, 4]); return mcq(r, P('Oscillations (SHM)', 'Pendulum & spring', d, `If the length of a simple pendulum is made ${f * f} times, its time period becomes:`, [`T = 2π√(L/g) → T ∝ √L → √${f * f} = ${f} times.`]), `${f} times`, [`${f * f} times`, `1/${f} times`, `${f * f * f} times`]); }
    const T = 2 * Math.PI * Math.sqrt(L / 9.8); return num(r, P('Oscillations (SHM)', 'Pendulum & spring', d, `Find the time period of a simple pendulum of length ${L} m. (g = 9.8 m/s², answer to 2 dp)`, [`T = 2π√(L/g) = 2π√(${L}/9.8) = ${fmt(T)} s.`], { expr: `2*Math.PI*Math.sqrt(${L}/9.8)` }), T, [T * 2, T / 2], u('s'), 0.3);
  } },
  { subject: 'physics', topic: 'Modern Physics', sub: 'Photons & radioactivity', gen: (r, d) => {
    if (pick(r, [0, 1])) { const h = pick(r, [2, 3, 4, 5]), T = ri(r, 2, 20); const fracLeft = 1 / 2 ** h; return mcq(r, P('Modern Physics', 'Photons & radioactivity', d, `A radioactive sample has a half-life of ${T} days. What fraction remains after ${h * T} days?`, [`${h * T} days = ${h} half-lives.`, `Remaining = (1/2)^${h} = 1/${2 ** h}.`], { alt: [M('Halving chain', `1 → 1/2 → 1/4 → … ${h} times → 1/${2 ** h}.`)] }), `1/${2 ** h}`, [`1/${2 * h}`, `1/${2 ** (h + 1)}`, `1/${2 ** (h - 1)}`]); void fracLeft; }
    const lam = pick(r, [200, 248, 310, 400, 496, 620]); const E = 1240 / lam; return num(r, P('Modern Physics', 'Photons & radioactivity', d, `Find the energy of a photon of wavelength ${lam} nm. (hc ≈ 1240 eV·nm)`, [`E = hc/λ = 1240/${lam} = ${fmt(E)} eV.`], { expr: `1240/${lam}` }), E, [lam / 1240, E * 2], u('eV'), 0.5);
  } },
];

const MASS: Record<string, number> = { H: 1, C: 12, N: 14, O: 16, Na: 23, Mg: 24, Al: 27, S: 32, Cl: 35.5, K: 39, Ca: 40, Fe: 56, Cu: 63.5 };
const CPDS: [string, Record<string, number>][] = [['H₂O', { H: 2, O: 1 }], ['CO₂', { C: 1, O: 2 }], ['NaCl', { Na: 1, Cl: 1 }], ['CaCO₃', { Ca: 1, C: 1, O: 3 }], ['H₂SO₄', { H: 2, S: 1, O: 4 }], ['NH₃', { N: 1, H: 3 }], ['CH₄', { C: 1, H: 4 }], ['C₆H₁₂O₆', { C: 6, H: 12, O: 6 }], ['NaOH', { Na: 1, O: 1, H: 1 }], ['HCl', { H: 1, Cl: 1 }], ['MgO', { Mg: 1, O: 1 }], ['KCl', { K: 1, Cl: 1 }], ['HNO₃', { H: 1, N: 1, O: 3 }], ['C₂H₅OH', { C: 2, H: 6, O: 1 }]];
const mm = (f: Record<string, number>) => Object.entries(f).reduce((s, [e, n]) => s + MASS[e] * n, 0);

export const CHEMISTRY: GenDef[] = [
  { subject: 'chemistry', topic: 'Mole Concept', sub: 'Molar mass & moles', gen: (r, d) => {
    const [name, f] = pick(r, CPDS); const M0 = mm(f); const k = pick(r, d === 1 ? ['mm'] : ['moles', 'mass', 'molecules']);
    const work = Object.entries(f).map(([e, n]) => `${n}×${MASS[e]}`).join(' + ');
    if (k === 'mm') return num(r, C('Mole Concept', 'Molar mass & moles', d, `Find the molar mass of ${name}.`, [`${work} = ${M0} g/mol.`], { expr: work.replace(/×/g, '*') }), M0, [M0 + 2, M0 - 1, M0 * 2], u('g/mol'), 2);
    const n = pick(r, [0.5, 1, 2, 0.25, 1.5, 3]); const mass = n * M0;
    if (k === 'moles') return num(r, C('Mole Concept', 'Molar mass & moles', d, `How many moles are present in ${fmt(mass)} g of ${name}?`, [`Molar mass = ${M0} g/mol.`, `n = mass/M = ${fmt(mass)}/${M0} = ${n} mol.`], { expr: `${mass}/(${work.replace(/×/g, '*')})` }), n, [mass * M0, n * 2], u('mol'), 0.25);
    if (k === 'mass') return num(r, C('Mole Concept', 'Molar mass & moles', d, `What is the mass of ${n} mol of ${name}?`, [`m = n × M = ${n} × ${M0} = ${fmt(mass)} g.`], { expr: `${n}*(${work.replace(/×/g, '*')})` }), mass, [M0, mass / 2], u('g'), Math.max(1, Math.round(M0 / 4)));
    return mcq(r, C('Mole Concept', 'Molar mass & moles', d, `How many molecules are there in ${n} mol of ${name}? (Nₐ = 6.022 × 10²³)`, [`N = n × Nₐ = ${n} × 6.022 × 10²³ = ${fmt(n * 6.022, 3)} × 10²³.`]), `${fmt(n * 6.022, 3)} × 10²³`, [`${fmt(6.022 / n, 3)} × 10²³`, `${fmt(n * 6.022 * 2, 3)} × 10²³`, `${fmt(n * 6.022, 3)} × 10²²`]);
  } },
  { subject: 'chemistry', topic: 'Solutions', sub: 'Molarity & dilution', gen: (r, d) => {
    const [name, f] = pick(r, CPDS.filter(([n]) => ['NaOH', 'NaCl', 'HCl', 'KCl', 'H₂SO₄', 'C₆H₁₂O₆'].includes(n))); const M0 = mm(f); const n = pick(r, [0.1, 0.2, 0.25, 0.5, 1]); const V = pick(r, [250, 500, 1000, 200]); const molarity = n / (V / 1000);
    if (d === 3) { const M1 = pick(r, [1, 2, 5]), V1 = pick(r, [50, 100, 200]), V2 = V1 * pick(r, [2, 4, 5]); const M2 = (M1 * V1) / V2; return num(r, C('Solutions', 'Molarity & dilution', d, `${V1} mL of ${M1} M ${name} is diluted to ${V2} mL. Find the new molarity.`, [`M₁V₁ = M₂V₂ → M₂ = ${M1}×${V1}/${V2} = ${fmt(M2)} M.`], { expr: `${M1}*${V1}/${V2}` }), M2, [M1 * V2 / V1], u('M', 3), 0.05); }
    return num(r, C('Solutions', 'Molarity & dilution', d, `${fmt(n * M0)} g of ${name} (M = ${M0}) is dissolved to make ${V} mL of solution. Find the molarity.`, [`Moles = ${fmt(n * M0)}/${M0} = ${n}.`, `M = moles/litres = ${n}/${V / 1000} = ${fmt(molarity)} M.`], { expr: `${n * M0}/${M0}/(${V}/1000)`, trap: 'Not converting mL to litres.' }), molarity, [n, n / V], u('M', 3), 0.1);
  } },
  { subject: 'chemistry', topic: 'Equilibrium & pH', sub: 'pH of strong acids/bases', gen: (r, d) => {
    const e = ri(r, 1, 5); const acid = pick(r, [true, false]); const pH = acid ? e : 14 - e;
    return num(r, C('Equilibrium & pH', 'pH of strong acids/bases', d, `Find the pH of a 10⁻${e} M solution of ${acid ? 'HCl' : 'NaOH'} at 25 °C.`, acid ? [`Strong acid: [H⁺] = 10⁻${e}.`, `pH = −log[H⁺] = ${e}.`] : [`Strong base: [OH⁻] = 10⁻${e} → pOH = ${e}.`, `pH = 14 − pOH = ${14 - e}.`], { expr: acid ? `-Math.log10(1e-${e})` : `14+Math.log10(1e-${e})`, trap: acid ? undefined : 'Reporting pOH as the pH.' }), pH, [14 - pH, pH + 1], (x) => fmt(x), 1);
  } },
  { subject: 'chemistry', topic: 'States of Matter', sub: 'Gas laws', gen: (r, d) => {
    const P1 = pick(r, [1, 2, 3, 4]), V1 = pick(r, [2, 4, 6, 10, 12]), P2 = pick(r, [1, 2, 3, 4, 6].filter((x) => x !== P1)); const V2 = (P1 * V1) / P2;
    if (d === 1) return num(r, C('States of Matter', 'Gas laws', d, `A gas occupies ${V1} L at ${P1} atm. Find its volume at ${P2} atm (temperature constant).`, [`Boyle's law: P₁V₁ = P₂V₂ → V₂ = ${P1}×${V1}/${P2} = ${fmt(V2)} L.`], { expr: `${P1}*${V1}/${P2}` }), V2, [(P2 * V1) / P1], u('L'), 0.5);
    const n = pick(r, [0.5, 1, 2]), T = pick(r, [273, 300, 546]); const V = (n * 0.0821 * T) / P1;
    return num(r, C('States of Matter', 'Gas laws', d, `Find the volume of ${n} mol of an ideal gas at ${T} K and ${P1} atm. (R = 0.0821 L·atm/mol·K)`, [`PV = nRT → V = nRT/P = ${n} × 0.0821 × ${T}/${P1} = ${fmt(V)} L.`], { expr: `${n}*0.0821*${T}/${P1}` }), V, [V * 2, (n * 8.314 * T) / P1], u('L'), 1);
  } },
  { subject: 'chemistry', topic: 'Chemical Kinetics', sub: 'First-order half-life', gen: (r, d) => {
    const t = ri(r, 2, 40); const k = 0.693 / t;
    return num(r, C('Chemical Kinetics', 'First-order half-life', d, `A first-order reaction has a half-life of ${t} min. Find its rate constant (min⁻¹, 3 dp).`, [`t½ = 0.693/k → k = 0.693/${t} = ${fmt(k, 3)} min⁻¹.`], { expr: `0.693/${t}`, tip: 'First-order half-life does not depend on initial concentration.' }), k, [t / 0.693, k * 2], (x) => `${fmt(x, 3)} min⁻¹`, k * 0.3);
  } },
  { subject: 'chemistry', topic: 'Atomic Structure', sub: 'Protons, neutrons, electrons', gen: (r, d) => {
    const el = pick(r, [['Na', 11, 23], ['Cl', 17, 35], ['Ca', 20, 40], ['Fe', 26, 56], ['O', 8, 16], ['Al', 13, 27], ['K', 19, 39], ['Mg', 12, 24], ['P', 15, 31], ['S', 16, 32]] as [string, number, number][]);
    const ion = d >= 2 ? pick(r, [0, 1, 2, -1, -2]) : 0; const ask = pick(r, ['n', 'e']); const val = ask === 'n' ? el[2] - el[1] : el[1] - ion;
    return num(r, C('Atomic Structure', 'Protons, neutrons, electrons', d, `How many ${ask === 'n' ? 'neutrons' : 'electrons'} are in ${el[0]}${ion ? (Math.abs(ion) > 1 ? Math.abs(ion) : '') + (ion > 0 ? '⁺' : '⁻') : ''} (Z = ${el[1]}, A = ${el[2]})?`, [ask === 'n' ? `Neutrons = A − Z = ${el[2]} − ${el[1]} = ${val}.` : `Electrons = Z − charge = ${el[1]} − (${ion}) = ${val}.`], { expr: `${val}` }), val, [el[1], el[2], el[1] + ion], String, 1);
  } },
];
