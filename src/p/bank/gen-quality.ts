// High-variety parametric generators for Computer Awareness and English Grammar
// targeting SSC CGL Tier 2, IBPS/SBI PO Mains, RRB NTPC, and AP Police Constable.
import { type GenDef, type Draft, ri, pick, num, mcq, fmt } from '../core';

const DC = (sub: string, d: 1 | 2 | 3, q: string, exp: string[], extra: Partial<Draft> = {}): Draft =>
  ({ subject: 'computer', topic: 'Computer Awareness', sub, d, q, exp, ...extra });

const DE = (topic: string, sub: string, d: 1 | 2 | 3, q: string, exp: string[], extra: Partial<Draft> = {}): Draft =>
  ({ subject: 'english', topic, sub, d, q, exp, ...extra });

export const GEN_QUALITY: GenDef[] = [
  // ---------- Computer Awareness: Number System Conversions ----------
  { subject: 'computer', topic: 'Computer Awareness', sub: 'Number system conversions', gen: (r, d) => {
    if (d === 1) {
      const n = ri(r, 10, 63);
      const bin = n.toString(2);
      const mode = pick(r, [0, 1]);
      if (mode === 0) {
        return num(r, DC('Number system conversions', d,
          `What is the decimal (base-10) value of the binary number (${bin})₂?`,
          [`Expand powers of 2 from right to left for ${bin}.`, `Sum of active bit weights = ${n}.`],
          { expr: `parseInt("${bin}", 2)`, tip: 'Add 2^k for every 1-bit from right (k = 0).' }
        ), n, [n + 1, n - 1, n + 2, n ^ 1], String, 2);
      }
      // Nearby wrong values; the spare candidates guarantee three distinct distractors (otherwise mcq pads with "None of these").
      const wrongBin = [n ^ 1, n ^ 2, n + 2, n + 1, n - 1, n + 3, n ^ 4].filter((v, i, a) => v > 0 && v !== n && a.indexOf(v) === i).map((v) => v.toString(2));
      return mcq(r, DC('Number system conversions', d,
        `Convert the decimal number ${n} into binary (base-2):`,
        [`Repeatedly divide ${n} by 2 and read remainders from bottom to top.`, `${n}₁₀ = (${bin})₂.`],
        { tip: 'Check parity: odd decimal numbers always end in 1 in binary.' }
      ), bin, wrongBin);
    }
    if (d === 2) {
      const n = ri(r, 32, 255);
      const hex = n.toString(16).toUpperCase();
      const oct = n.toString(8);
      const mode = pick(r, [0, 1]);
      if (mode === 0) {
        return num(r, DC('Number system conversions', d,
          `What is the decimal (base-10) equivalent of the hexadecimal number (${hex})₁₆?`,
          [`Multiply each hex digit by powers of 16: ${hex[0]}×16 + ${hex[1]}×1.`, `(${hex})₁₆ = ${n}₁₀.`],
          { expr: `parseInt("${hex}", 16)`, tip: 'A=10, B=11, C=12, D=13, E=14, F=15.' }
        ), n, [n + 16, n - 16, n + 1, n - 1], String, 4);
      }
      return num(r, DC('Number system conversions', d,
        `What is the decimal (base-10) equivalent of the octal number (${oct})₈?`,
        [`Expand powers of 8 for each digit of ${oct}.`, `(${oct})₈ = ${n}₁₀.`],
        { expr: `parseInt("${oct}", 8)`, tip: 'Octal place values from right are 1, 8, 64, 512.' }
      ), n, [n + 8, n - 8, n + 2, n - 2], String, 4);
    }
    // d === 3: Binary <-> Hex or Hex arithmetic
    const mode = pick(r, [0, 1]);
    if (mode === 0) {
      const n = ri(r, 160, 254);
      const bin = n.toString(2).padStart(8, '0');
      const hex = n.toString(16).toUpperCase();
      return mcq(r, DC('Number system conversions', d,
        `Convert the 8-bit binary number ${bin}₂ into hexadecimal (base-16):`,
        [`Group into two 4-bit nibbles: ${bin.slice(0, 4)} (= ${parseInt(bin.slice(0, 4), 2)} = ${hex[0]}) and ${bin.slice(4)} (= ${parseInt(bin.slice(4), 2)} = ${hex[1]}).`, `Result = (${hex})₁₆.`],
        { tip: 'Each 4-bit binary nibble maps directly to one hex digit (0–F).' }
      ), hex, [(n ^ 16).toString(16).toUpperCase(), (n ^ 1).toString(16).toUpperCase(), (n ^ 4).toString(16).toUpperCase(), ((n + 16) % 256).toString(16).toUpperCase()]);
    }
    const a = ri(r, 18, 95), b = ri(r, 18, 95);
    const sum = a + b;
    const hA = a.toString(16).toUpperCase(), hB = b.toString(16).toUpperCase();
    return num(r, DC('Number system conversions', d,
      `What is the decimal value of (${hA})₁₆ + (${hB})₁₆?`,
      [`Convert both to decimal: (${hA})₁₆ = ${a} and (${hB})₁₆ = ${b}.`, `Sum = ${a} + ${b} = ${sum}.`],
      { expr: `parseInt("${hA}",16)+parseInt("${hB}",16)` }
    ), sum, [sum + 16, sum - 16, sum + 6, sum - 6], String, 4);
  } },

  // ---------- Computer Awareness: Storage & Bandwidth ----------
  { subject: 'computer', topic: 'Computer Awareness', sub: 'Storage & network bandwidth', gen: (r, d) => {
    if (d === 1) {
      const gb = ri(r, 2, 16);
      const mb = gb * 1024;
      return num(r, DC('Storage & network bandwidth', d,
        `Using binary memory units (1 GB = 1024 MB), how many megabytes (MB) are in ${gb} GB?`,
        [`1 GB = 1024 MB.`, `${gb} GB = ${gb} × 1024 = ${mb} MB.`],
        { expr: `${gb}*1024`, trap: 'Using 1000 instead of 1024 when binary units are specified.' }
      ), mb, [gb * 1000, gb * 512, gb * 2048], (v) => `${fmt(v)} MB`, 128);
    }
    if (d === 2) {
      const speedMbps = pick(r, [8, 16, 20, 40, 50, 80, 100]);
      const secs = pick(r, [5, 10, 15, 20, 25, 30, 40, 60]);
      const sizeMB = (speedMbps / 8) * secs;
      return num(r, DC('Storage & network bandwidth', d,
        `How long will it take to download a ${fmt(sizeMB)} MB file over a steady ${speedMbps} Mbps connection? (1 Byte = 8 bits; decimal units)`,
        [`Convert bandwidth to MB/s: ${speedMbps} Mbps ÷ 8 = ${fmt(speedMbps / 8)} MB/s.`, `Time = ${fmt(sizeMB)} ÷ ${fmt(speedMbps / 8)} = ${secs} seconds.`],
        { expr: `${sizeMB}*8/${speedMbps}`, trap: 'Forgetting to divide Mbps (megabits) by 8 to get MB/s (megabytes).' }
      ), secs, [secs / 8, secs * 8, secs + 5], (v) => `${fmt(v)} s`, 5);
    }
    // d === 3: IPv4 CIDR usable hosts or RAM address lines
    const mode = pick(r, [0, 1]);
    if (mode === 0) {
      const prefix = pick(r, [24, 25, 26, 27, 28, 29, 30]);
      const hostBits = 32 - prefix;
      const usable = (1 << hostBits) - 2;
      return num(r, DC('Storage & network bandwidth', d,
        `How many usable host IPv4 addresses are available in a /${prefix} CIDR subnet?`,
        [`Host bits = 32 − ${prefix} = ${hostBits}.`, `Total addresses = 2^${hostBits} = ${1 << hostBits}; subtract network and broadcast addresses → ${usable} usable hosts.`],
        { expr: `Math.pow(2, 32-${prefix})-2`, trap: 'Forgetting to subtract 2 (network ID and broadcast address).' }
      ), usable, [1 << hostBits, (1 << hostBits) - 1, Math.max(1, (1 << (hostBits - 1)) - 2)], String, Math.max(2, Math.round(usable * 0.15)));
    }
    const addrBits = pick(r, [10, 11, 12, 13, 14, 15, 16]);
    const kb = (1 << addrBits) / 1024;
    return num(r, DC('Storage & network bandwidth', d,
      `A byte-addressable memory has ${addrBits} address lines. What is its maximum addressable capacity in KB (1 KB = 1024 bytes)?`,
      [`Addressable locations = 2^${addrBits} bytes = ${1 << addrBits} bytes.`, `Divide by 1024 (2¹⁰) → 2^${addrBits - 10} = ${kb} KB.`],
      { expr: `Math.pow(2, ${addrBits})/1024`, tip: '2¹⁰ bytes = 1 KB, so n address lines give 2^(n−10) KB.' }
    ), kb, [kb * 2, Math.max(1, kb / 2), addrBits * 2], (v) => `${fmt(v)} KB`, Math.max(1, Math.round(kb * 0.25)));
  } },

  // ---------- English Grammar: Parametric Exam-Grade Drills ----------
  { subject: 'english', topic: 'Grammar', sub: 'Subject-verb, conditionals & modifiers', gen: (r, d) => {
    const names = ['Arjun', 'Meera', 'Kavya', 'Rohan', 'Priya', 'Vikram', 'Neha', 'Suresh', 'Ananya', 'Karthik'];
    const roles = ['the director', 'the auditor', 'the inspector', 'the engineer', 'the captain', 'the coordinator', 'the manager', 'the analyst'];
    const groups = ['the assistants', 'the colleagues', 'the junior officers', 'the technicians', 'the committee members', 'the trainees'];
    const places = ['the branch office', 'the regional depot', 'the district headquarters', 'the central lab', 'the training centre'];
    const n1 = pick(r, names), role = pick(r, roles), grp = pick(r, groups), place = pick(r, places);

    if (d === 1) {
      const mode = pick(r, [0, 1]);
      if (mode === 0) {
        return mcq(r, DE('Grammar', 'Subject-verb, conditionals & modifiers', d,
          `Fill in the blank: "${role.charAt(0).toUpperCase() + role.slice(1)}, along with ${grp}, _____ visiting ${place} today."`,
          [`The main subject is singular ("${role}"). Phrases starting with "along with" do not change verb number.`, 'Therefore the singular verb "is" is correct.']
        ), 'is', ['are', 'were', 'have been']);
      }
      return mcq(r, DE('Grammar', 'Subject-verb, conditionals & modifiers', d,
        `Fill in the blank: "Neither ${n1} nor ${grp} _____ present at ${place} yesterday."`,
        [`With "neither ... nor", the verb agrees with the nearer subject ("${grp}", which is plural).`, 'Past tense + plural subject requires "were".']
      ), 'were', ['was', 'is', 'has been']);
    }

    if (d === 2) {
      const mode = pick(r, [0, 1, 2]);
      if (mode === 0) {
        const objs = ['the quarterly report', 'the vigilance dossier', 'the tender document', 'the annual ledger', 'the inspection file'];
        const obj = pick(r, objs);
        return mcq(r, DE('Grammar', 'Subject-verb, conditionals & modifiers', d,
          `Choose the correct passive voice for: "${n1} had verified ${obj} before noon."`,
          [`Past perfect active ("had verified") changes to past perfect passive ("had been verified").`, `Object "${obj}" becomes the passive subject.`]
        ), `${obj.charAt(0).toUpperCase() + obj.slice(1)} had been verified by ${n1} before noon.`, [
          `${obj.charAt(0).toUpperCase() + obj.slice(1)} was verified by ${n1} before noon.`,
          `${obj.charAt(0).toUpperCase() + obj.slice(1)} has been verified by ${n1} before noon.`,
          `${obj.charAt(0).toUpperCase() + obj.slice(1)} was being verified by ${n1} before noon.`,
        ]);
      }
      if (mode === 1) {
        // [verb, correct preposition, object phrase, three clearly wrong prepositions]
        const verbs: [string, string, string, string[]][] = [
          ['was accused', 'of', 'leaking confidential files', ['with', 'for', 'by']],
          ['abstained', 'from', 'voting on the resolution', ['of', 'in', 'to']],
          ['complied', 'with', 'the official procedure', ['to', 'for', 'by']],
          ['insisted', 'on', 'a written explanation', ['for', 'at', 'to']],
          ['was congratulated', 'on', 'completing the audit ahead of schedule', ['at', 'with', 'by']],
          ['was deprived', 'of', 'access to the case files', ['from', 'off', 'with']],
        ];
        const [v, prep, obj, bad] = pick(r, verbs);
        return mcq(r, DE('Grammar', 'Subject-verb, conditionals & modifiers', d,
          `Choose the correct preposition: "During the inquiry at ${place}, ${n1} ${v} _____ ${obj}."`,
          [`The fixed prepositional collocation in standard English is "${v.replace(/^was /, '')} ${prep}".`, `Other prepositions such as "${bad[0]}" are unidiomatic here.`]
        ), prep, bad);
      }
      const nCount = ri(r, 12, 45);
      return mcq(r, DE('Grammar', 'Subject-verb, conditionals & modifiers', d,
        `Fill in the blank: "The number of officers posted at ${place} _____ increased to ${nCount} this quarter."`,
        ['"The number of + plural noun" takes a singular verb ("has"), whereas "A number of + plural noun" takes a plural verb ("have").', 'Hence "has" is correct.']
      ), 'has', ['have', 'are', 'were']);
    }

    // d === 3: Inversion, Third Conditional, Mandative Subjunctive, Hard Concord
    const mode = pick(r, [0, 1, 2]);
    if (mode === 0) {
      const ev = pick(r, ['the inspection began', 'the siren sounded', 'the rain started', 'the convoy departed', 'the briefing ended']);
      return mcq(r, DE('Grammar', 'Subject-verb, conditionals & modifiers', d,
        `Choose the grammatically correct sentence using inversion:`,
        ['"Hardly / Scarcely" at the start of a clause requires inverted auxiliary-subject order ("had ... reached") and correlates with "when" (never "than").', `Only "Hardly had ${n1} reached ${place} when ${ev}." follows both rules.`]
      ), `Hardly had ${n1} reached ${place} when ${ev}.`, [
        `Hardly ${n1} had reached ${place} when ${ev}.`,
        `Hardly had ${n1} reached ${place} than ${ev}.`,
        `Hardly did ${n1} reached ${place} when ${ev}.`,
      ]);
    }
    if (mode === 1) {
      const act = pick(r, ['audited the accounts earlier', 'flagged the discrepancy on time', 'checked the circuit beforehand', 'submitted the affidavit promptly']);
      const res = pick(r, ['prevented the loss', 'averted the shutdown', 'cleared the review', 'avoided the penalty']);
      return mcq(r, DE('Grammar', 'Subject-verb, conditionals & modifiers', d,
        `Choose the grammatically correct third-conditional sentence:`,
        ['An inverted third conditional uses "Had + subject + V3" in the condition clause and "would have + V3" in the result clause.', `"Had ${n1} ${act}, ${role} would have ${res}." is exact.`]
      ), `Had ${n1} ${act}, ${role} would have ${res}.`, [
        `If ${n1} would have ${act}, ${role} would have ${res}.`,
        `Had ${n1} ${act}, ${role} will have ${res}.`,
        `Had ${n1} ${act}, ${role} would ${res.split(' ')[0]} the issue.`,
      ]);
    }
    const demand = pick(r, ['insisted', 'recommended', 'demanded', 'stipulated']);
    const action = pick(r, ['submit a written explanation', 'be reassigned immediately', 'appear before the panel', 'preserve all digital logs']);
    return mcq(r, DE('Grammar', 'Subject-verb, conditionals & modifiers', d,
      `Choose the best completion (formal subjunctive): "The vigilance board ${demand} that ${n1} _____ without delay."`,
      [`After verbs of demand/recommendation ("${demand} that"), formal exam grammar uses the bare-infinitive subjunctive ("${action}").`, 'Tensed forms like "submits/submitted/will submit" break the mandative subjunctive.']
    ), action, [
      action.startsWith('be ') ? 'is ' + action.slice(3) : action.split(' ')[0] + 's ' + action.split(' ').slice(1).join(' '),
      action.startsWith('be ') ? 'was ' + action.slice(3) : 'will ' + action,
      action.startsWith('be ') ? 'has been ' + action.slice(3) : 'had ' + action,
    ]);
  } },
];
