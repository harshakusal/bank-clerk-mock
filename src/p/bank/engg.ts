// Branch technical generators (Civil, Mechanical, Electrical, ECE, Instrumentation, Chemical).
// Every numeric generator declares `expr`, so scripts/verify-platform.ts re-computes the keyed answer independently.
import { type GenDef, type Draft, type RNG, type Q, ri, pick, num, mcq, fmt } from '../core';

type Sub = 'civil' | 'mech' | 'elec' | 'ece' | 'inst' | 'cheme';
const mk = (subject: Sub, topic: string, sub: string) => (d: 1 | 2 | 3, q: string, exp: string[], extra: Partial<Draft> = {}): Draft => ({ subject, topic, sub, d, q, exp, ...extra });
const u = (unit: string, dp = 2) => (x: number) => `${fmt(x, dp)} ${unit}`;
const st = (x: number, f = 0.08) => Math.max(0.01, Math.round(Math.abs(x) * f * 100) / 100);
const G = (subject: Sub, topic: string, sub: string, gen: (r: RNG, d: 1 | 2 | 3, D: ReturnType<typeof mk>) => Q): GenDef => ({ subject, topic, sub, gen: (r, d) => gen(r, d, mk(subject, topic, sub)) });

// ---------- shared mechanics (used by civil and mech) ----------
const axial = (s: Sub) => G(s, 'Strength of Materials', 'Stress, strain & elongation', (r, d, D) => {
  const P = ri(r, 2, 40) * 5, A = ri(r, 2, 40) * 50, L = ri(r, 1, 5), E = 200;
  if (d === 1) { const sg = (P * 1000) / A; return num(r, D(d, `A bar of cross-sectional area ${A} mm² carries an axial pull of ${P} kN. Find the normal stress.`, [`σ = P/A = ${P * 1000} N / ${A} mm² = ${fmt(sg)} N/mm² (MPa).`], { expr: `${P}*1000/${A}`, trap: 'Forgetting to convert kN to N.' }), sg, [P / A, sg * 10], u('MPa'), st(sg)); }
  const dl = (P * 1000 * L * 1000) / (A * E * 1000);
  return num(r, D(d, `A steel bar ${L} m long with area ${A} mm² carries an axial load of ${P} kN. Find its elongation. (E = ${E} GPa)`, [`δ = PL/(AE) = (${P * 1000} N × ${L * 1000} mm) / (${A} mm² × ${E * 1000} N/mm²) = ${fmt(dl, 3)} mm.`], { expr: `${P}*1000*${L}*1000/(${A}*${E}*1000)`, tip: 'Work in N and mm, so E is in N/mm² (1 GPa = 1000 N/mm²).' }), dl, [dl * 1000, dl / 2], u('mm', 3), st(dl, 0.15));
});
const fluidBasics = (s: Sub, topic: string) => G(s, topic, 'Pressure, continuity & Reynolds number', (r, d, D) => {
  const k = d === 1 ? 'p' : pick(r, ['p', 'cont', 're']);
  if (k === 'p') { const h = ri(r, 2, 40); const p = 9.81 * h; return num(r, D(d, `Find the gauge pressure at a depth of ${h} m in water. (ρ = 1000 kg/m³, g = 9.81 m/s²)`, [`p = ρgh = 1000 × 9.81 × ${h} = ${fmt(p * 1000)} Pa = ${fmt(p)} kPa.`], { expr: `9.81*${h}` }), p, [p * 10, h * 10], u('kPa'), st(p)); }
  if (k === 'cont') { const d1 = pick(r, [100, 150, 200, 300]), d2 = pick(r, [50, 75, 100, 150].filter((x) => x < d1)), v1 = ri(r, 1, 6) / 2; const v2 = v1 * (d1 / d2) ** 2; return num(r, D(d, `Water flows through a pipe that narrows from ${d1} mm to ${d2} mm diameter. If the velocity in the larger pipe is ${v1} m/s, find the velocity in the smaller pipe.`, [`Continuity: A₁V₁ = A₂V₂ → V₂ = V₁(d₁/d₂)² = ${v1} × (${d1}/${d2})² = ${fmt(v2)} m/s.`], { expr: `${v1}*(${d1}/${d2})**2`, trap: 'Using the diameter ratio instead of its square.' }), v2, [v1 * (d1 / d2)], u('m/s'), st(v2)); }
  const V = ri(r, 1, 8) / 2, Dm = pick(r, [0.05, 0.1, 0.15, 0.2]); const Re = (1000 * V * Dm) / 0.001;
  return num(r, D(d, `Water (ρ = 1000 kg/m³, μ = 0.001 Pa·s) flows at ${V} m/s in a ${Dm * 1000} mm pipe. Find the Reynolds number.`, [`Re = ρVD/μ = 1000 × ${V} × ${Dm} / 0.001 = ${fmt(Re)}.`, Re > 4000 ? 'Re > 4000 → turbulent flow.' : Re < 2000 ? 'Re < 2000 → laminar flow.' : 'Transitional flow.'], { expr: `1000*${V}*${Dm}/0.001` }), Re, [Re / 10, Re * 10], (x) => fmt(x), Math.round(Re * 0.1));
});

export const ENGG: GenDef[] = [
  // ================= CIVIL =================
  axial('civil'),
  G('civil', 'Strength of Materials', 'Bending moment & bending stress', (r, d, D) => {
    const L = ri(r, 2, 10), w = ri(r, 1, 8) * 5;
    if (d === 1) { const M = (w * L * L) / 8; return num(r, D(d, `A simply supported beam of span ${L} m carries a UDL of ${w} kN/m over the whole span. Find the maximum bending moment.`, [`M_max = wL²/8 = ${w} × ${L * L} / 8 = ${fmt(M)} kN·m (at mid-span).`], { expr: `${w}*${L}**2/8`, trap: 'wL²/12 is for a fixed beam; wL²/2 is for a cantilever.' }), M, [(w * L * L) / 12, (w * L * L) / 2], u('kN·m'), st(M)); }
    if (d === 2) { const W = ri(r, 2, 20) * 5; const M = (W * L) / 4; return num(r, D(d, `A simply supported beam of span ${L} m carries a point load of ${W} kN at mid-span. Find the maximum bending moment.`, [`M_max = WL/4 = ${W} × ${L} / 4 = ${fmt(M)} kN·m.`], { expr: `${W}*${L}/4` }), M, [(W * L) / 8, W * L], u('kN·m'), st(M)); }
    const b = pick(r, [200, 230, 250, 300]), dd = pick(r, [300, 400, 450, 500, 600]); const M = (w * L * L) / 8; const s = (6 * M * 1e6) / (b * dd * dd);
    return num(r, D(d, `A simply supported rectangular beam ${b} mm × ${dd} mm, span ${L} m, carries a UDL of ${w} kN/m. Find the maximum bending stress.`, [`M = wL²/8 = ${fmt(M)} kN·m = ${fmt(M * 1e6)} N·mm.`, `Z = bd²/6 → σ = 6M/(bd²) = ${fmt(s)} N/mm².`], { expr: `6*(${w}*${L}**2/8)*1e6/(${b}*${dd}**2)` }), s, [s / 6, s * 2], u('MPa'), st(s));
  }),
  G('civil', 'Structural Analysis', 'Euler buckling load', (r, d, D) => {
    const ends = d === 1 ? [['both ends hinged', 1]] as const : [['both ends hinged', 1], ['both ends fixed', 0.5], ['one end fixed, other free', 2]] as const;
    const [cond, kf] = pick(r, ends); const I6 = ri(r, 2, 20), L = ri(r, 2, 6); const Le = kf * L * 1000; const P = (Math.PI ** 2 * 200000 * I6 * 1e6) / (Le * Le) / 1000;
    return num(r, D(d, `A steel column of length ${L} m has ${cond}. I = ${I6} × 10⁶ mm⁴ and E = 200 GPa. Find Euler's crippling load.`, [`Effective length Le = ${kf} × L = ${fmt(Le)} mm.`, `P = π²EI/Le² = π² × 200000 × ${I6}×10⁶ / ${fmt(Le)}² = ${fmt(P)} kN.`], { expr: `Math.PI**2*200000*${I6}*1e6/(${Le})**2/1000`, trap: 'Using the actual length instead of the effective length.' }), P, [P * 4, P / 4], u('kN'), st(P));
  }),
  G('civil', 'RCC Design', 'Limit state (IS 456)', (r, d, D) => {
    if (d === 1) { const fy = pick(r, [250, 415, 500]); const fd = 0.87 * fy; return num(r, D(d, `As per IS 456 (limit state), what is the design yield stress of Fe ${fy} steel?`, [`Design stress = fy/γm = fy/1.15 ≈ 0.87 fy = 0.87 × ${fy} = ${fmt(fd)} N/mm².`], { expr: `0.87*${fy}` }), fd, [0.67 * fy, 0.45 * fy], u('N/mm²'), st(fd)); }
    const [fy, k] = pick(r, [[250, 0.148], [415, 0.138], [500, 0.133]] as const); const fck = pick(r, [20, 25, 30]); const b = pick(r, [230, 250, 300]), dd = pick(r, [400, 450, 500, 550]); const M = (k * fck * b * dd * dd) / 1e6;
    return num(r, D(d, `Find the limiting moment of resistance of a singly reinforced section, b = ${b} mm, d = ${dd} mm, M${fck} concrete, Fe ${fy} steel (IS 456).`, [`For Fe ${fy}, Mu,lim = ${k} fck b d².`, `= ${k} × ${fck} × ${b} × ${dd}² = ${fmt(M)} kN·m.`], { expr: `${k}*${fck}*${b}*${dd}**2/1e6`, tip: 'Mu,lim/(fck b d²) = 0.148, 0.138, 0.133 for Fe 250, 415, 500.' }), M, [(0.36 * fck * b * dd * dd) / 1e6, M * 0.8], u('kN·m'), st(M));
  }),
  G('civil', 'Geotechnical Engineering', 'Phase relationships', (r, d, D) => {
    const k = d === 1 ? 'n' : pick(r, ['n', 'e', 'gd']);
    if (k === 'n') { const e = pick(r, [0.4, 0.5, 0.6, 0.65, 0.75, 0.8, 1]); const n = e / (1 + e); return num(r, D(d, `A soil has a void ratio of ${e}. Find its porosity.`, [`n = e/(1 + e) = ${e}/${fmt(1 + e)} = ${fmt(n, 3)}.`], { expr: `${e}/(1+${e})` }), n, [e / (1 - e), 1 - n], (x) => fmt(x, 3), 0.05); }
    const w = ri(r, 10, 35) / 100, Gs = pick(r, [2.6, 2.65, 2.7]); const e = w * Gs;
    if (k === 'e') return num(r, D(d, `A saturated soil has water content ${fmt(w * 100)}% and specific gravity ${Gs}. Find its void ratio.`, [`For saturated soil, S = 1: e = wG = ${w} × ${Gs} = ${fmt(e, 3)}.`], { expr: `${w}*${Gs}` }), e, [w / Gs, e / (1 + e)], (x) => fmt(x, 3), 0.05);
    const gd = (Gs * 9.81) / (1 + e);
    return num(r, D(d, `A saturated soil has w = ${fmt(w * 100)}% and G = ${Gs}. Find its dry unit weight. (γw = 9.81 kN/m³)`, [`e = wG = ${fmt(e, 3)}.`, `γd = Gγw/(1 + e) = ${Gs} × 9.81 / ${fmt(1 + e, 3)} = ${fmt(gd)} kN/m³.`], { expr: `${Gs}*9.81/(1+${w}*${Gs})` }), gd, [Gs * 9.81, gd * (1 + w)], u('kN/m³'), st(gd, 0.06));
  }),
  fluidBasics('civil', 'Fluid Mechanics & Hydraulics'),
  G('civil', 'Hydrology & Irrigation', 'Rational method & duty-delta', (r, d, D) => {
    if (d !== 3) { const C = pick(r, [0.3, 0.4, 0.5, 0.6, 0.7]), i = ri(r, 2, 10) * 10, A = ri(r, 1, 20); const Q = (C * i * A) / 3.6; return num(r, D(d, `Find the peak runoff from a ${A} km² catchment with runoff coefficient ${C} for a rainfall intensity of ${i} mm/h (rational method).`, [`Q = CiA/3.6 (i in mm/h, A in km²) = ${C} × ${i} × ${A} / 3.6 = ${fmt(Q)} m³/s.`], { expr: `${C}*${i}*${A}/3.6` }), Q, [C * i * A, Q * 3.6 / 3.6 / 2], u('m³/s'), st(Q)); }
    const B = pick(r, [100, 110, 120, 140]), Du = pick(r, [800, 1000, 1200, 1500, 1728]); const dl = (8.64 * B) / Du;
    return num(r, D(d, `The duty of a crop is ${Du} ha/cumec and the base period is ${B} days. Find the delta.`, [`Δ = 8.64 B / D (Δ in m, B in days, D in ha/cumec) = 8.64 × ${B} / ${Du} = ${fmt(dl, 3)} m.`], { expr: `8.64*${B}/${Du}` }), dl, [(864 * B) / Du, Du / (8.64 * B)], u('m', 3), st(dl));
  }),
  G('civil', 'Environmental Engineering', 'BOD & population forecast', (r, d, D) => {
    if (d !== 3) { const di = ri(r, 70, 90) / 10, df = ri(r, 20, 50) / 10, v = pick(r, [3, 5, 6, 10, 15]); const P = v / 300; const bod = (di - df) / P; return num(r, D(d, `In a BOD test, ${v} mL of sample is diluted to 300 mL. Initial DO = ${di} mg/L and DO after 5 days = ${df} mg/L. Find the 5-day BOD.`, [`Dilution factor P = ${v}/300.`, `BOD₅ = (DOi − DOf)/P = (${di} − ${df}) × 300/${v} = ${fmt(bod)} mg/L.`], { expr: `(${di}-${df})*300/${v}` }), bod, [di - df, (di - df) * v], u('mg/L'), st(bod)); }
    const P0 = ri(r, 20, 90) * 1000, x = ri(r, 3, 12) * 1000, n = pick(r, [1, 2, 3]); const Pn = P0 + n * x;
    return num(r, D(d, `A town's population is ${P0}. Its average increase per decade is ${x}. Using the arithmetic increase method, forecast the population after ${n} decade${n > 1 ? 's' : ''}.`, [`Pn = P₀ + n·x̄ = ${P0} + ${n} × ${x} = ${Pn}.`], { expr: `${P0}+${n}*${x}` }), Pn, [P0 * (1 + x / P0) ** n], (v) => fmt(v, 0), x / 2);
  }),
  G('civil', 'Transportation Engineering', 'Sight distance & superelevation', (r, d, D) => {
    if (d !== 3) { const V = pick(r, [40, 50, 60, 65, 80, 100]), t = 2.5, f = V <= 30 ? 0.4 : 0.35; const s = 0.278 * V * t + (V * V) / (254 * f); return num(r, D(d, `Find the stopping sight distance for a design speed of ${V} km/h. Take reaction time ${t} s and coefficient of longitudinal friction ${f} (IRC).`, [`Lag distance = 0.278Vt = 0.278 × ${V} × ${t} = ${fmt(0.278 * V * t)} m.`, `Braking distance = V²/(254f) = ${V * V}/(254 × ${f}) = ${fmt((V * V) / (254 * f))} m.`, `SSD = ${fmt(s)} m.`], { expr: `0.278*${V}*${t}+${V}**2/(254*${f})` }), s, [0.278 * V * t, (V * V) / (254 * f)], u('m'), st(s));
    }
    const V = pick(r, [60, 65, 80, 100]), R = pick(r, [200, 250, 300, 400, 500]); const e = (V * V) / (127 * R) - 0.15;
    return num(r, D(d, `For a horizontal curve of radius ${R} m and design speed ${V} km/h, find the superelevation needed if lateral friction f = 0.15. (e + f = V²/127R)`, [`e + f = V²/(127R) = ${V * V}/(127 × ${R}) = ${fmt((V * V) / (127 * R), 4)}.`, `e = ${fmt((V * V) / (127 * R), 4)} − 0.15 = ${fmt(e, 4)}.`], { expr: `${V}**2/(127*${R})-0.15` }), e, [(V * V) / (127 * R), e + 0.15 * 2], (x) => fmt(x, 4), 0.02);
  }),
  G('civil', 'Surveying', 'Curvature & refraction; bearings', (r, d, D) => {
    if (d === 3) { const wcb = pick(r, [35, 70, 110, 145, 200, 235, 290, 325]); const qb = wcb <= 90 ? `N ${wcb}° E` : wcb <= 180 ? `S ${180 - wcb}° E` : wcb <= 270 ? `S ${wcb - 180}° W` : `N ${360 - wcb}° W`; const wrong = [`N ${wcb % 90}° E`, `S ${wcb % 90}° W`, wcb <= 180 ? `N ${180 - wcb}° W` : `S ${360 - wcb}° E`];
      return mcq(r, D(d, `Convert the whole circle bearing ${wcb}° to a reduced (quadrantal) bearing.`, [wcb <= 90 ? 'NE quadrant: RB = WCB.' : wcb <= 180 ? 'SE quadrant: RB = 180° − WCB.' : wcb <= 270 ? 'SW quadrant: RB = WCB − 180°.' : 'NW quadrant: RB = 360° − WCB.', `RB = ${qb}.`]), qb, wrong); }
    const dk = pick(r, [1, 1.5, 2, 2.5, 3, 4, 5]); const kind = d === 1 ? 'c' : pick(r, ['c', 'comb']); const k = kind === 'c' ? 0.0785 : 0.0673; const c = k * dk * dk;
    return num(r, D(d, `Find the ${kind === 'c' ? 'correction for curvature' : 'combined correction for curvature and refraction'} for a sight of ${dk} km.`, [`${kind === 'c' ? 'Cc = 0.0785 d²' : 'C = 0.0673 d² (curvature 0.0785 d² − refraction 0.0112 d²)'} with d in km.`, `= ${k} × ${dk}² = ${fmt(c, 4)} m.`], { expr: `${k}*${dk}**2` }), c, [(kind === 'c' ? 0.0673 : 0.0785) * dk * dk, 0.0112 * dk * dk], u('m', 4), st(c, 0.2));
  }),
  G('civil', 'Estimating & Costing', 'Earthwork & concrete quantities', (r, d, D) => {
    const L = ri(r, 5, 40), B = ri(r, 4, 12) / 10, H = ri(r, 5, 15) / 10;
    if (d !== 3) { const V = L * B * H; return num(r, D(d, `Find the volume of earthwork in excavating a foundation trench ${L} m long, ${B} m wide and ${H} m deep.`, [`V = L × B × D = ${L} × ${B} × ${H} = ${fmt(V)} m³.`], { expr: `${L}*${B}*${H}` }), V, [L * B, V * 2], u('m³'), st(V)); }
    const a = ri(r, 3, 8), b = ri(r, 3, 6), t = pick(r, [0.1, 0.12, 0.125, 0.15]), rate = pick(r, [5500, 6000, 6500, 7000]); const cost = a * b * t * rate;
    return num(r, D(d, `An RCC slab ${a} m × ${b} m is ${t * 1000} mm thick. If RCC costs ₹${rate} per m³, find the cost of the slab concrete.`, [`Volume = ${a} × ${b} × ${t} = ${fmt(a * b * t, 3)} m³.`, `Cost = ${fmt(a * b * t, 3)} × ${rate} = ₹${fmt(cost)}.`], { expr: `${a}*${b}*${t}*${rate}` }), cost, [a * b * rate, cost * 10], (x) => '₹' + fmt(x), st(cost));
  }),
  // ================= MECHANICAL =================
  axial('mech'),
  G('mech', 'Theory of Machines', 'Angular speed & gear trains', (r, d, D) => {
    if (d === 1) { const N = pick(r, [300, 600, 720, 960, 1200, 1440, 1500, 3000]); const w = (2 * Math.PI * N) / 60; return num(r, D(d, `A shaft rotates at ${N} rpm. Find its angular speed.`, [`ω = 2πN/60 = 2π × ${N}/60 = ${fmt(w)} rad/s.`], { expr: `2*Math.PI*${N}/60` }), w, [N / 60, 2 * Math.PI * N], u('rad/s'), st(w)); }
    const N1 = pick(r, [600, 900, 1200, 1440]), T1 = pick(r, [20, 24, 30, 36]), T2 = pick(r, [40, 48, 60, 72, 90]); const N2 = (N1 * T1) / T2;
    return num(r, D(d, `A pinion with ${T1} teeth running at ${N1} rpm drives a gear with ${T2} teeth. Find the speed of the gear.`, [`N₁T₁ = N₂T₂ → N₂ = ${N1} × ${T1}/${T2} = ${fmt(N2)} rpm.`], { expr: `${N1}*${T1}/${T2}`, trap: 'Speed is inversely proportional to the number of teeth.' }), N2, [(N1 * T2) / T1], u('rpm'), st(N2));
  }),
  G('mech', 'Thermodynamics', 'Carnot, Otto & COP', (r, d, D) => {
    const k = d === 1 ? 'carnot' : pick(r, ['carnot', 'otto', 'cop']);
    if (k === 'carnot') { const th = pick(r, [227, 327, 427, 527, 727]), tl = pick(r, [27, 37, 47, 77]); const e = (1 - (tl + 273) / (th + 273)) * 100; return num(r, D(d, `A Carnot engine works between ${th}°C and ${tl}°C. Find its efficiency.`, [`Convert to kelvin: TH = ${th + 273} K, TL = ${tl + 273} K.`, `η = 1 − TL/TH = 1 − ${tl + 273}/${th + 273} = ${fmt(e)}%.`], { expr: `(1-(${tl}+273)/(${th}+273))*100`, trap: 'Using °C instead of kelvin.' }), e, [(1 - tl / th) * 100], u('%'), st(e)); }
    if (k === 'otto') { const rr = pick(r, [6, 7, 8, 9, 10]); const e = (1 - 1 / rr ** 0.4) * 100; return num(r, D(d, `Find the air-standard efficiency of an Otto cycle with compression ratio ${rr}. (γ = 1.4)`, [`η = 1 − 1/r^(γ−1) = 1 − 1/${rr}^0.4 = ${fmt(e)}%.`], { expr: `(1-1/${rr}**0.4)*100` }), e, [(1 - 1 / rr) * 100], u('%'), st(e)); }
    const tl = pick(r, [-23, -13, -3, 2]), th = pick(r, [27, 37, 47]); const cop = (tl + 273) / (th - tl);
    return num(r, D(d, `A Carnot refrigerator works between ${tl}°C and ${th}°C. Find its COP.`, [`COP = TL/(TH − TL) = ${tl + 273}/(${th + 273} − ${tl + 273}) = ${fmt(cop)}.`], { expr: `(${tl}+273)/(${th}-(${tl}))` }), cop, [cop + 1, (th + 273) / (th - tl)], (x) => fmt(x), st(cop, 0.1));
  }),
  fluidBasics('mech', 'Fluid Mechanics & Machinery'),
  G('mech', 'Heat Transfer', 'Conduction & convection', (r, d, D) => {
    const A = ri(r, 1, 10), dT = ri(r, 10, 80);
    if (d !== 3) { const k = pick(r, [0.04, 0.7, 1.2, 45, 200]), L = pick(r, [0.05, 0.1, 0.2, 0.25]); const Q = (k * A * dT) / L; return num(r, D(d, `A plane wall ${L * 1000} mm thick (k = ${k} W/m·K) has area ${A} m² and a temperature difference of ${dT} K across it. Find the heat flow.`, [`Q = kAΔT/L = ${k} × ${A} × ${dT} / ${L} = ${fmt(Q)} W.`], { expr: `${k}*${A}*${dT}/${L}` }), Q, [k * A * dT, Q * L * L], u('W'), st(Q)); }
    const h = pick(r, [10, 25, 50, 100]); const Q = h * A * dT; return num(r, D(d, `A surface of area ${A} m² is ${dT} K hotter than the surrounding air. If h = ${h} W/m²·K, find the convective heat loss.`, [`Q = hAΔT = ${h} × ${A} × ${dT} = ${Q} W.`], { expr: `${h}*${A}*${dT}` }), Q, [h * dT, Q / A / 2], u('W'), st(Q));
  }),
  G('mech', 'Manufacturing', 'Cutting speed & tool life', (r, d, D) => {
    if (d !== 3) { const Dm = pick(r, [40, 50, 60, 80, 100]), N = pick(r, [200, 300, 400, 500, 600]); const V = (Math.PI * Dm * N) / 1000; return num(r, D(d, `A ${Dm} mm diameter bar is turned at ${N} rpm. Find the cutting speed.`, [`V = πDN/1000 = π × ${Dm} × ${N}/1000 = ${fmt(V)} m/min.`], { expr: `Math.PI*${Dm}*${N}/1000` }), V, [Dm * N / 1000, V * 60], u('m/min'), st(V)); }
    const n = pick(r, [0.2, 0.25, 0.5]), C = pick(r, [100, 200, 300]), V = C / pick(r, [1.5, 2, 2.5]); const T = (C / V) ** (1 / n);
    return num(r, D(d, `Taylor's equation for a tool is VT^${n} = ${C} (V in m/min, T in min). Find the tool life at V = ${fmt(V)} m/min.`, [`T = (C/V)^(1/n) = (${C}/${fmt(V)})^(${fmt(1 / n)}) = ${fmt(T)} min.`], { expr: `(${C}/${V})**(1/${n})` }), T, [(C / V) ** n, T * 2], u('min'), st(T));
  }),
  G('mech', 'Machine Design', 'Shafts: power, torque & shear', (r, d, D) => {
    const P = pick(r, [5, 7.5, 10, 15, 20, 30]), N = pick(r, [300, 500, 720, 960, 1440]); const T = (P * 1000 * 60) / (2 * Math.PI * N);
    if (d !== 3) return num(r, D(d, `A shaft transmits ${P} kW at ${N} rpm. Find the torque.`, [`P = 2πNT/60 → T = 60P/(2πN) = 60 × ${P * 1000}/(2π × ${N}) = ${fmt(T)} N·m.`], { expr: `${P}*1000*60/(2*Math.PI*${N})` }), T, [T * 2 * Math.PI, (P * 1000) / N], u('N·m'), st(T));
    const dm = pick(r, [30, 40, 50, 60]); const tau = (16 * T * 1000) / (Math.PI * dm ** 3);
    return num(r, D(d, `A solid shaft of ${dm} mm diameter transmits ${P} kW at ${N} rpm. Find the maximum shear stress.`, [`T = 60P/(2πN) = ${fmt(T)} N·m = ${fmt(T * 1000)} N·mm.`, `τ = 16T/(πd³) = ${fmt(tau)} N/mm².`], { expr: `16*(${P}*1000*60/(2*Math.PI*${N}))*1000/(Math.PI*${dm}**3)` }), tau, [tau * 2, tau / 2], u('MPa'), st(tau));
  }),
  G('mech', 'IC Engines', 'Swept volume, compression ratio, efficiency', (r, d, D) => {
    const k = d === 1 ? 'vs' : pick(r, ['vs', 'cr', 'mech']);
    if (k === 'vs') { const bore = pick(r, [6, 7, 8, 9, 10]), L = pick(r, [8, 9, 10, 11, 12]); const V = (Math.PI / 4) * bore * bore * L; return num(r, D(d, `Find the swept volume of an engine cylinder with bore ${bore} cm and stroke ${L} cm.`, [`Vs = (π/4)d²L = 0.7854 × ${bore}² × ${L} = ${fmt(V)} cm³.`], { expr: `Math.PI/4*${bore}**2*${L}` }), V, [Math.PI * bore * bore * L, V / 2], u('cm³'), st(V)); }
    if (k === 'cr') { const Vs = pick(r, [400, 500, 600, 800]), Vc = pick(r, [50, 60, 80, 100]); const cr = (Vs + Vc) / Vc; return num(r, D(d, `An engine has swept volume ${Vs} cc and clearance volume ${Vc} cc. Find the compression ratio.`, [`r = (Vs + Vc)/Vc = (${Vs} + ${Vc})/${Vc} = ${fmt(cr)}.`], { expr: `(${Vs}+${Vc})/${Vc}` }), cr, [Vs / Vc], (x) => fmt(x), 1); }
    const IP = pick(r, [20, 25, 30, 40, 50]), BP = Math.round(IP * pick(r, [0.7, 0.75, 0.8, 0.85])); const m = (BP / IP) * 100;
    return num(r, D(d, `An engine develops ${IP} kW indicated power and ${BP} kW brake power. Find its mechanical efficiency.`, [`ηmech = BP/IP = ${BP}/${IP} = ${fmt(m)}%.`, `Friction power = IP − BP = ${IP - BP} kW.`], { expr: `${BP}/${IP}*100` }), m, [(IP / BP) * 100, ((IP - BP) / IP) * 100], u('%'), st(m));
  }),
  G('mech', 'Refrigeration & Air Conditioning', 'Tonne of refrigeration & COP', (r, d, D) => {
    const TR = pick(r, [1, 1.5, 2, 3, 5, 10]);
    if (d === 1) { const kw = TR * 3.5; return num(r, D(d, `Express a ${TR} TR refrigerating capacity in kW. (Take 1 TR = 3.5 kW)`, [`${TR} × 3.5 = ${fmt(kw)} kW.`], { expr: `${TR}*3.5` }), kw, [TR * 3.517 * 60, TR * 12], u('kW'), st(kw)); }
    const W = pick(r, [1, 1.5, 2, 2.5, 3]); const cop = (TR * 3.5) / W;
    return num(r, D(d, `A ${TR} TR refrigerator needs ${W} kW of compressor work. Find its COP. (1 TR = 3.5 kW)`, [`Refrigerating effect = ${TR} × 3.5 = ${fmt(TR * 3.5)} kW.`, `COP = RE/W = ${fmt(TR * 3.5)}/${W} = ${fmt(cop)}.`], { expr: `${TR}*3.5/${W}` }), cop, [cop + 1, W / (TR * 3.5)], (x) => fmt(x), st(cop, 0.12));
  }),
  G('mech', 'Industrial Engineering', 'EOQ, PERT & break-even', (r, d, D) => {
    const k = d === 1 ? 'pert' : pick(r, ['eoq', 'pert', 'be']);
    if (k === 'pert') { const a = ri(r, 2, 6), m = a + ri(r, 1, 5), b = m + ri(r, 2, 8); const te = (a + 4 * m + b) / 6; return num(r, D(d, `For an activity, optimistic time = ${a} days, most likely = ${m} days, pessimistic = ${b} days. Find the PERT expected time.`, [`te = (a + 4m + b)/6 = (${a} + ${4 * m} + ${b})/6 = ${fmt(te)} days.`], { expr: `(${a}+4*${m}+${b})/6` }), te, [(a + m + b) / 3, m], u('days'), 0.5); }
    if (k === 'eoq') { const Dm = pick(r, [1200, 2400, 3600, 4800, 6000]), S = pick(r, [50, 100, 150, 200]), H = pick(r, [2, 3, 4, 6, 8]); const q = Math.sqrt((2 * Dm * S) / H); return num(r, D(d, `Annual demand is ${Dm} units, ordering cost ₹${S} per order and holding cost ₹${H} per unit per year. Find the EOQ.`, [`EOQ = √(2DS/H) = √(2 × ${Dm} × ${S}/${H}) = ${fmt(q)} units.`], { expr: `Math.sqrt(2*${Dm}*${S}/${H})` }), q, [Math.sqrt((Dm * S) / H), (2 * Dm * S) / H / 100], u('units'), st(q)); }
    const F = pick(r, [20000, 50000, 60000, 100000]), p = pick(r, [50, 80, 100, 120]), v = Math.round(p * pick(r, [0.4, 0.5, 0.6])); const be = F / (p - v);
    return num(r, D(d, `Fixed cost is ₹${F}, selling price ₹${p} per unit and variable cost ₹${v} per unit. Find the break-even quantity.`, [`BEP = F/(p − v) = ${F}/(${p} − ${v}) = ${fmt(be)} units.`], { expr: `${F}/(${p}-${v})` }), be, [F / p, F / v], u('units'), st(be));
  }),
  // ================= ELECTRICAL =================
  G('elec', 'Electrical Circuits', 'Series-parallel resistance & power', (r, d, D) => {
    const R1 = pick(r, [2, 3, 4, 5, 6, 10, 12]), R2 = pick(r, [3, 4, 6, 8, 12, 15, 20]);
    if (d === 1) { const R = R1 + R2; return num(r, D(d, `Resistors of ${R1} Ω and ${R2} Ω are connected in series. Find the equivalent resistance.`, [`Series: R = R₁ + R₂ = ${R} Ω.`], { expr: `${R1}+${R2}` }), R, [(R1 * R2) / (R1 + R2)], u('Ω'), 1); }
    const Rp = (R1 * R2) / (R1 + R2);
    if (d === 2) return num(r, D(d, `Resistors of ${R1} Ω and ${R2} Ω are connected in parallel. Find the equivalent resistance.`, [`Parallel: R = R₁R₂/(R₁ + R₂) = ${R1 * R2}/${R1 + R2} = ${fmt(Rp)} Ω.`], { expr: `${R1}*${R2}/(${R1}+${R2})` }), Rp, [R1 + R2, (R1 + R2) / 2], u('Ω'), st(Rp, 0.15));
    const V = pick(r, [12, 24, 48, 110, 230]); const P = (V * V) / Rp;
    return num(r, D(d, `Resistors of ${R1} Ω and ${R2} Ω in parallel are connected across ${V} V. Find the total power drawn.`, [`Rp = ${fmt(Rp, 4)} Ω.`, `P = V²/R = ${V * V}/${fmt(Rp, 4)} = ${fmt(P)} W.`], { expr: `${V}**2/(${R1}*${R2}/(${R1}+${R2}))` }), P, [(V * V) / (R1 + R2), V / Rp], u('W'), st(P));
  }),
  G('elec', 'Electrical Machines', 'Synchronous speed, slip & transformers', (r, d, D) => {
    const k = d === 1 ? 'ns' : pick(r, ['ns', 'slip', 'tr']);
    const f = pick(r, [50, 60]), P = pick(r, [2, 4, 6, 8]); const Ns = (120 * f) / P;
    if (k === 'ns') return num(r, D(d, `Find the synchronous speed of a ${P}-pole, ${f} Hz induction motor.`, [`Ns = 120f/P = 120 × ${f}/${P} = ${Ns} rpm.`], { expr: `120*${f}/${P}` }), Ns, [(60 * f) / P, 120 * f], u('rpm'), Ns * 0.25);
    if (k === 'slip') { const N = Math.round(Ns * pick(r, [0.96, 0.97, 0.95, 0.98])); const s = ((Ns - N) / Ns) * 100; return num(r, D(d, `A ${P}-pole, ${f} Hz induction motor runs at ${N} rpm. Find the slip.`, [`Ns = ${Ns} rpm.`, `s = (Ns − N)/Ns = (${Ns} − ${N})/${Ns} = ${fmt(s)}%.`], { expr: `(${Ns}-${N})/${Ns}*100` }), s, [((Ns - N) / N) * 100, s * 10], u('%'), st(s, 0.3)); }
    const V1 = pick(r, [230, 440, 11000, 3300]), N1 = pick(r, [500, 1000, 1500, 2000]), N2 = pick(r, [50, 100, 200, 250]); const V2 = (V1 * N2) / N1;
    return num(r, D(d, `A transformer has ${N1} primary turns and ${N2} secondary turns. If the primary voltage is ${V1} V, find the secondary voltage.`, [`V₂/V₁ = N₂/N₁ → V₂ = ${V1} × ${N2}/${N1} = ${fmt(V2)} V.`], { expr: `${V1}*${N2}/${N1}` }), V2, [(V1 * N1) / N2], u('V'), st(V2));
  }),
  G('elec', 'Power Systems', 'Three-phase power & energy', (r, d, D) => {
    if (d === 1) { const W = pick(r, [60, 100, 1000, 1500, 2000]), h = pick(r, [2, 4, 5, 8, 10]), days = 30, rate = pick(r, [5, 6, 7, 8]); const cost = (W * h * days * rate) / 1000; return num(r, D(d, `A ${W} W appliance runs ${h} hours a day for ${days} days. At ₹${rate} per unit (kWh), find the cost.`, [`Energy = ${W} × ${h} × ${days}/1000 = ${fmt((W * h * days) / 1000)} kWh.`, `Cost = ${fmt((W * h * days) / 1000)} × ${rate} = ₹${fmt(cost)}.`], { expr: `${W}*${h}*${days}*${rate}/1000` }), cost, [W * h * days * rate, cost / days], (x) => '₹' + fmt(x), st(cost)); }
    const VL = pick(r, [400, 415, 440, 11000]), IL = pick(r, [10, 20, 25, 50, 100]), pf = pick(r, [0.8, 0.85, 0.9]); const P = (Math.sqrt(3) * VL * IL * pf) / 1000;
    return num(r, D(d, `A balanced three-phase load draws ${IL} A at a line voltage of ${VL} V and power factor ${pf}. Find the active power.`, [`P = √3 VL IL cos φ = 1.732 × ${VL} × ${IL} × ${pf} = ${fmt(P)} kW.`], { expr: `Math.sqrt(3)*${VL}*${IL}*${pf}/1000`, trap: 'Using 3 instead of √3 with line values.' }), P, [(3 * VL * IL * pf) / 1000, (VL * IL * pf) / 1000], u('kW'), st(P));
  }),
  G('elec', 'Electrical Circuits', 'RC & RL time constants', (r, d, D) => {
    const R = pick(r, [1, 2, 4.7, 10, 22, 47]), C = pick(r, [10, 22, 47, 100, 220]); const tau = R * C;
    return num(r, D(d, `Find the time constant of an RC circuit with R = ${R} kΩ and C = ${C} µF.`, [`τ = RC = ${R} × 10³ × ${C} × 10⁻⁶ s = ${fmt(tau)} ms.`, d === 3 ? 'After 5τ the capacitor is practically fully charged (99.3%).' : 'In one τ the capacitor charges to 63.2%.'], { expr: `${R}*${C}` }), tau, [tau / 1000, tau * 5], u('ms'), st(tau));
  }),
  // ================= ECE =================
  G('ece', 'Analog Circuits', 'Transistor & op-amp gain', (r, d, D) => {
    const k = d === 1 ? 'opinv' : pick(r, ['beta', 'opinv', 'opnon']);
    if (k === 'beta') { const a = pick(r, [0.95, 0.96, 0.98, 0.99, 0.995]); const b = a / (1 - a); return num(r, D(d, `A transistor has α = ${a}. Find β.`, [`β = α/(1 − α) = ${a}/${fmt(1 - a, 3)} = ${fmt(b)}.`], { expr: `${a}/(1-${a})` }), b, [1 / (1 - a) + 5, b / 2], (x) => fmt(x), st(b, 0.15)); }
    const Rf = pick(r, [10, 22, 47, 100, 220]), R1 = pick(r, [1, 2.2, 4.7, 10]);
    if (k === 'opinv') { const A = -Rf / R1; return num(r, D(d, `An ideal inverting op-amp amplifier has Rf = ${Rf} kΩ and R₁ = ${R1} kΩ. Find its voltage gain.`, [`Av = −Rf/R₁ = −${Rf}/${R1} = ${fmt(A)}.`], { expr: `-${Rf}/${R1}` }), A, [Rf / R1, 1 + Rf / R1], (x) => fmt(x), st(A, 0.2)); }
    const A = 1 + Rf / R1; return num(r, D(d, `An ideal non-inverting op-amp amplifier has Rf = ${Rf} kΩ and R₁ = ${R1} kΩ. Find its voltage gain.`, [`Av = 1 + Rf/R₁ = 1 + ${Rf}/${R1} = ${fmt(A)}.`], { expr: `1+${Rf}/${R1}` }), A, [Rf / R1, A + 2], (x) => fmt(x), st(A, 0.2));
  }),
  G('ece', 'Communication Systems', 'Resonance, sampling & decibels', (r, d, D) => {
    const k = d === 1 ? 'nyq' : pick(r, ['res', 'nyq', 'db', 'bitrate']);
    if (k === 'res') { const L = pick(r, [1, 2, 4, 10]), C = pick(r, [1, 2.5, 10, 25]); const f = 1 / (2 * Math.PI * Math.sqrt(L * 1e-3 * C * 1e-6)) / 1000; return num(r, D(d, `Find the resonant frequency of an LC circuit with L = ${L} mH and C = ${C} µF.`, [`f = 1/(2π√LC) = 1/(2π√(${L}×10⁻³ × ${C}×10⁻⁶)) = ${fmt(f)} kHz.`], { expr: `1/(2*Math.PI*Math.sqrt(${L}e-3*${C}e-6))/1000` }), f, [f * 2 * Math.PI, f / 2], u('kHz'), st(f)); }
    if (k === 'nyq') { const fm = pick(r, [3.4, 4, 5, 8, 10, 15, 20]); const fs = 2 * fm; return num(r, D(d, `A signal is band-limited to ${fm} kHz. Find its Nyquist sampling rate.`, [`fs = 2 fmax = 2 × ${fm} = ${fmt(fs)} kHz.`], { expr: `2*${fm}` }), fs, [fm, 4 * fm], u('kHz'), Math.max(1, fm / 2)); }
    if (k === 'db') { const ratio = pick(r, [2, 10, 20, 50, 100, 1000]); const db = 10 * Math.log10(ratio); return num(r, D(d, `An amplifier's output power is ${ratio} times its input power. Find the power gain in dB.`, [`G = 10 log₁₀(${ratio}) = ${fmt(db)} dB.`], { expr: `10*Math.log10(${ratio})`, trap: 'Use 10 log for power ratios; 20 log is for voltage ratios.' }), db, [20 * Math.log10(ratio), db / 2], u('dB'), Math.max(1, st(db))); }
    const fs = pick(r, [8, 16, 44.1, 48]), n = pick(r, [8, 12, 16]); const br = fs * n; return num(r, D(d, `A PCM system samples at ${fs} kHz with ${n} bits per sample. Find the bit rate.`, [`Bit rate = n × fs = ${n} × ${fs} = ${fmt(br)} kbps.`], { expr: `${n}*${fs}` }), br, [fs * 2 ** n / 1000, br / 2], u('kbps'), st(br));
  }),
  G('ece', 'Digital Electronics', 'Number systems', (r, d, D) => {
    const v = d === 1 ? ri(r, 5, 31) : ri(r, 32, 255); const bin = v.toString(2);
    if (pick(r, [true, false])) return num(r, D(d, `Convert the binary number ${bin}₂ to decimal.`, [bin.split('').map((b, i) => `${b}×2^${bin.length - 1 - i}`).join(' + ') + ` = ${v}.`], { expr: `parseInt('${bin}',2)` }), v, [parseInt(bin.split('').reverse().join(''), 2), v + 1], (x) => fmt(x, 0), 2);
    const hex = v.toString(16).toUpperCase(); const wrong = [(v + 1).toString(16).toUpperCase(), (v ^ 8).toString(16).toUpperCase(), v.toString(8)];
    return mcq(r, D(d, `Convert ${v} (decimal) to hexadecimal.`, [`Divide by 16: ${v} = ${Math.floor(v / 16)} × 16 + ${v % 16} → ${hex}₁₆.`]), hex, wrong);
  }),
  // ================= INSTRUMENTATION =================
  G('inst', 'Measurements & Instrumentation', 'Errors, bridges & strain gauges', (r, d, D) => {
    const k = d === 1 ? 'err' : pick(r, ['err', 'wb', 'sg']);
    if (k === 'err') { const tv = pick(r, [50, 80, 100, 120, 200, 250]), mv = tv + pick(r, [-3, -2, -1.5, 1, 2, 2.5, 4]); const e = ((mv - tv) / tv) * 100; return num(r, D(d, `A meter reads ${mv} V when the true value is ${tv} V. Find the percentage error.`, [`% error = (measured − true)/true × 100 = (${mv} − ${tv})/${tv} × 100 = ${fmt(e)}%.`], { expr: `(${mv}-${tv})/${tv}*100` }), e, [((mv - tv) / mv) * 100, -e], u('%'), st(e, 0.3)); }
    if (k === 'wb') { const P = pick(r, [100, 200, 500, 1000]), Qr = pick(r, [100, 150, 300, 1000]), R = pick(r, [50, 120, 250, 470]); const S = (Qr * R) / P; return num(r, D(d, `A Wheatstone bridge is balanced with arms P = ${P} Ω, Q = ${Qr} Ω and R = ${R} Ω. Find the fourth arm S. (Balance: P/Q = R/S)`, [`S = Q × R / P = ${Qr} × ${R} / ${P} = ${fmt(S)} Ω.`], { expr: `${Qr}*${R}/${P}` }), S, [(P * R) / Qr, (P * Qr) / R], u('Ω'), st(S)); }
    const GF = pick(r, [2, 2.1, 2.5]), R = pick(r, [120, 350, 1000]), eps = pick(r, [500, 800, 1000, 1500]); const dR = GF * eps * 1e-6 * R;
    return num(r, D(d, `A strain gauge (GF = ${GF}, R = ${R} Ω) experiences a strain of ${eps} microstrain. Find the change in resistance.`, [`ΔR = GF × ε × R = ${GF} × ${eps}×10⁻⁶ × ${R} = ${fmt(dR, 4)} Ω.`], { expr: `${GF}*${eps}e-6*${R}` }), dR, [dR * 1000, GF * eps * R * 1e-3], u('Ω', 4), st(dR, 0.2));
  }),
  // ================= CHEMICAL =================
  G('cheme', 'Process Calculations', 'Mixing balances & heat duty', (r, d, D) => {
    if (d !== 3) { const m1 = pick(r, [100, 200, 300, 500]), c1 = pick(r, [10, 20, 30, 40]), m2 = pick(r, [100, 150, 200, 400]), c2 = pick(r, [50, 60, 70, 80]); const c = (m1 * c1 + m2 * c2) / (m1 + m2); return num(r, D(d, `${m1} kg of a ${c1}% (by mass) salt solution is mixed with ${m2} kg of a ${c2}% solution. Find the mass % of salt in the mixture.`, [`Salt = ${m1}×${c1 / 100} + ${m2}×${c2 / 100} = ${fmt((m1 * c1 + m2 * c2) / 100)} kg.`, `% = ${fmt((m1 * c1 + m2 * c2) / 100)}/${m1 + m2} × 100 = ${fmt(c)}%.`], { expr: `(${m1}*${c1}+${m2}*${c2})/(${m1}+${m2})` }), c, [(c1 + c2) / 2 + 3, c + 5], u('%'), st(c)); }
    const m = pick(r, [0.5, 1, 2, 2.5]), cp = pick(r, [4.18, 2.0, 1.0]), dT = ri(r, 10, 60); const Q = m * cp * dT;
    return num(r, D(d, `A liquid (cp = ${cp} kJ/kg·K) flowing at ${m} kg/s is heated by ${dT} K. Find the heat duty.`, [`Q = ṁ cp ΔT = ${m} × ${cp} × ${dT} = ${fmt(Q)} kW.`], { expr: `${m}*${cp}*${dT}` }), Q, [cp * dT, Q * 1000 / 100], u('kW'), st(Q));
  }),
  fluidBasics('cheme', 'Fluid Flow & Mass Transfer'),
];
