export async function fileToText(f: File): Promise<string> {
  const name = f.name.toLowerCase();
  if (name.endsWith('.pdf')) {
    const pdfjs = await import('pdfjs-dist');
    const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
    pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
    const doc = await pdfjs.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise; const out: string[] = [];
    for (let p = 1; p <= doc.numPages; p++) {
      const c = await (await doc.getPage(p)).getTextContent(); let line = ''; let lastY: number | null = null;
      for (const it of c.items as { str: string; transform: number[]; hasEOL?: boolean }[]) { const y = it.transform[5]; if (lastY !== null && Math.abs(y - lastY) > 2) { out.push(line); line = ''; } line += (line && !line.endsWith(' ') ? ' ' : '') + it.str; lastY = y; if (it.hasEOL) { out.push(line); line = ''; lastY = null; } }
      if (line) out.push(line); out.push('');
    }
    return out.join('\n').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }
  if (name.endsWith('.docx')) { const mammoth = await import('mammoth/mammoth.browser'); const r = await (mammoth as unknown as { extractRawText: (o: { arrayBuffer: ArrayBuffer }) => Promise<{ value: string }> }).extractRawText({ arrayBuffer: await f.arrayBuffer() }); return r.value.trim(); }
  if (name.endsWith('.txt') || name.endsWith('.md')) return (await f.text()).trim();
  throw new Error('Please upload a PDF, DOCX or TXT file.');
}

const SKILLS = ['javascript', 'typescript', 'react', 'angular', 'vue', 'next.js', 'node.js', 'node', 'express', 'nestjs', 'python', 'java', 'spring', 'c++', 'c#', '.net', 'go', 'rust', 'php', 'laravel', 'django', 'flask', 'fastapi', 'sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'kafka', 'rabbitmq', 'graphql', 'rest', 'api', 'microservices', 'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform', 'ci/cd', 'jenkins', 'github actions', 'git', 'linux', 'html', 'css', 'tailwind', 'redux', 'jest', 'cypress', 'playwright', 'selenium', 'testing', 'agile', 'scrum', 'jira', 'figma', 'machine learning', 'deep learning', 'nlp', 'llm', 'genai', 'generative ai', 'langchain', 'langgraph', 'rag', 'pytorch', 'tensorflow', 'pandas', 'numpy', 'power bi', 'tableau', 'excel', 'data analysis', 'statistics', 'communication', 'leadership', 'teamwork', 'problem solving', 'sales', 'marketing', 'seo', 'accounting', 'tally', 'gst', 'customer service', 'banking', 'kyc', 'aml', 'credit', 'underwriting', 'operations', 'hr', 'recruitment', 'payroll', 'autocad', 'solidworks', 'matlab', 'embedded', 'iot', 'android', 'kotlin', 'swift', 'flutter', 'react native', 'firebase', 'supabase', 'serverless', 'lambda', 's3', 'oauth', 'jwt', 'security', 'devops', 'sre', 'observability', 'elasticsearch', 'spark', 'hadoop', 'airflow', 'etl', 'snowflake', 'dbt'];
const VERBS = ['achieved', 'built', 'created', 'designed', 'developed', 'delivered', 'drove', 'engineered', 'established', 'implemented', 'improved', 'increased', 'launched', 'led', 'managed', 'optimized', 'optimised', 'reduced', 'resolved', 'scaled', 'shipped', 'streamlined', 'automated', 'architected', 'migrated', 'mentored', 'negotiated', 'organised', 'organized', 'spearheaded', 'trained', 'analysed', 'analyzed', 'integrated', 'deployed', 'coordinated', 'generated', 'won', 'cut', 'boosted', 'saved', 'introduced', 'owned', 'refactored', 'tested', 'wrote', 'conducted', 'executed', 'handled', 'supported', 'planned'];
const WEAK = ['responsible for', 'worked on', 'helped with', 'involved in', 'duties included', 'tasked with', 'assisted in'];
const SECTIONS: [string, RegExp][] = [['Contact (email)', /[\w.+-]+@[\w-]+\.[\w.]+/], ['Contact (phone)', /(\+?\d[\d\s-]{8,}\d)/], ['LinkedIn / portfolio', /linkedin\.com|github\.com|portfolio|behance|\.dev\b|\.io\b/i], ['Summary / objective', /\b(summary|objective|profile|about me)\b/i], ['Experience', /\b(experience|employment|work history|internship)\b/i], ['Education', /\b(education|b\.?tech|b\.?e\b|degree|university|college|intermediate|ssc|cgpa|gpa)\b/i], ['Skills', /\b(skills|technologies|tech stack|competencies)\b/i], ['Projects', /\bprojects?\b/i], ['Certifications / achievements', /\b(certifications?|certificate|achievements?|awards?)\b/i]];

export interface ATS { score: number; words: number; sections: { name: string; ok: boolean }[]; bullets: number; verbBullets: number; quantified: number; weak: string[]; pronouns: number; matched: string[]; missing: string[]; jdScore: number | null; issues: string[]; tips: string[] }
const norm = (s: string) => s.toLowerCase();
export function extractKeywords(jd: string): string[] {
  const t = norm(jd); const found = SKILLS.filter((k) => new RegExp(`(^|[^a-z])${k.replace(/[.+#/]/g, (m) => '\\' + m)}([^a-z]|$)`).test(t));
  const caps = (jd.match(/\b[A-Z][A-Za-z0-9+#.]{2,}\b/g) || []).map(norm).filter((w) => !['the', 'and', 'you', 'our', 'we', 'will', 'with', 'for', 'job', 'role', 'this', 'are', 'experience', 'requirements', 'responsibilities', 'about', 'must', 'should', 'good', 'strong', 'ability', 'knowledge', 'work', 'team', 'years', 'india', 'company', 'candidate', 'preferred', 'skills', 'location', 'remote', 'hybrid', 'what', 'who', 'key', 'qualifications', 'benefits', 'apply', 'description', 'responsibility'].includes(w));
  const freq: Record<string, number> = {}; caps.forEach((w) => (freq[w] = (freq[w] || 0) + 1));
  const extra = Object.entries(freq).filter(([w, n]) => n >= 2 && !found.includes(w)).map(([w]) => w);
  return Array.from(new Set([...found, ...extra])).slice(0, 40);
}
export function analyze(text: string, jd: string): ATS {
  const t = norm(text); const words = text.split(/\s+/).filter(Boolean).length;
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const bulletLines = lines.filter((l) => /^[•\-*–▪●◦➢✓]/.test(l) || (l.length > 40 && l.length < 260 && /^[A-Z][a-z]+(ed|ing)?\b/.test(l)));
  const verbBullets = bulletLines.filter((l) => VERBS.includes(norm(l.replace(/^[•\-*–▪●◦➢✓]\s*/, '')).split(/\s+/)[0])).length;
  const quantified = bulletLines.filter((l) => /\d/.test(l) && /(%|\d+\s*(x|k|lakh|crore|users|customers|ms|hours|days|\+)|₹|\$|\d{2,})/i.test(l)).length;
  const weak = WEAK.filter((w) => t.includes(w));
  const pronouns = (text.match(/\b(I|me|my)\b/g) || []).length;
  const sections = SECTIONS.map(([name, re]) => ({ name, ok: re.test(text) }));
  const kws = jd.trim() ? extractKeywords(jd) : []; const matched = kws.filter((k) => t.includes(k)); const missing = kws.filter((k) => !t.includes(k));
  const jdScore = kws.length ? Math.round((matched.length / kws.length) * 100) : null;
  const issues: string[] = []; const tips: string[] = [];
  if (words < 250) issues.push(`Resume is short (${words} words). Most strong resumes have 400–800 words.`); else if (words > 1100) issues.push(`Resume is long (${words} words). Aim for 1–2 pages; cut older or less relevant details.`);
  if (lines.some((l) => l.length > 300)) issues.push('Some lines are very long — this often means columns/tables that ATS software may read out of order. Prefer a single-column layout.');
  if (/[\u2600-\u27BF\uE000-\uF8FF]/.test(text)) issues.push('Unusual symbols/icons detected — some ATS systems drop them. Use plain text bullets.');
  if (pronouns > 4) issues.push(`First-person words (I/me/my) used ${pronouns} times — write bullets without pronouns.`);
  if (weak.length) issues.push(`Weak phrases found: “${weak.join('”, “')}”. Start bullets with action verbs instead.`);
  if (/\b(photo|date of birth|dob|marital status|religion|father'?s name)\b/i.test(text)) tips.push('Personal details like DOB, marital status or father’s name are not needed for most private-sector jobs (keep only if a government form asks).');
  sections.filter((s) => !s.ok).forEach((s) => issues.push(`Missing: ${s.name}.`));
  if (bulletLines.length && verbBullets / bulletLines.length < 0.5) tips.push('Start at least half of your bullets with a strong action verb (Built, Led, Reduced, Automated…).');
  if (bulletLines.length && quantified / bulletLines.length < 0.3) tips.push('Add numbers to more bullets: users served, % improvement, time saved, money, team size.');
  if (missing.length) tips.push(`Add these JD keywords where they are TRUE for you: ${missing.slice(0, 10).join(', ')}.`);
  tips.push('Use standard headings (Experience, Education, Skills, Projects) so ATS can find each section.');
  const secScore = (sections.filter((s) => s.ok).length / sections.length) * 30;
  const verbScore = bulletLines.length ? Math.min(1, verbBullets / bulletLines.length / 0.7) * 15 : 0;
  const quantScore = bulletLines.length ? Math.min(1, quantified / bulletLines.length / 0.4) * 15 : 0;
  const lenScore = words >= 350 && words <= 1000 ? 10 : words >= 200 ? 6 : 2;
  const cleanScore = Math.max(0, 10 - weak.length * 2 - (pronouns > 4 ? 3 : 0) - (lines.some((l) => l.length > 300) ? 3 : 0));
  const kwScore = jdScore == null ? 14 : (jdScore / 100) * 20;
  return { score: Math.round(secScore + verbScore + quantScore + lenScore + cleanScore + kwScore), words, sections, bullets: bulletLines.length, verbBullets, quantified, weak, pronouns, matched, missing, jdScore, issues, tips };
}
