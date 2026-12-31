// The chatbot's search. It runs in the visitor's browser, compares the words of a question with the
// answers in /content/faqs and with the project pages, and returns nothing when it is not sure.
import { faqs, projects } from './content.js';
import { demos } from './demos/index.js';

const COMMON = new Set(`a about an and any are as at be been but by can could did do does for from get give had has have he her
  hi him his how i if in is it its know like make many me more much my nazim need no of on or our please project s she should so some tell than
  that the their them there they thing this to uddin us want was we were what when where which who why will with would you your yours`.split(/\s+/));

const stem = (w) => (w.length > 4 && w.endsWith('ies') ? `${w.slice(0, -3)}y` : w.length > 3 && /[^su]s$/.test(w) ? w.slice(0, -1) : w);
const split = (s) => (s.toLowerCase().replace(/['’]s\b|['’]/g, '').match(/[\p{L}\p{M}\p{N}]+/gu) ?? []).map(stem);
const useful = (s) => split(s).filter((w) => !COMMON.has(w));

// True for the same word with another ending (calculate, calculator), or with one letter added,
// missing or changed, or two swapped.
function near(a, b) {
  if (a.length > 6 && b.length > 6 && a.slice(0, 7) === b.slice(0, 7)) return true;
  if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0;
  while (i < a.length && a[i] === b[i]) i++;
  while (j < Math.min(a.length, b.length) - i && a.at(-1 - j) === b.at(-1 - j)) j++;
  const x = a.slice(i, a.length - j), y = b.slice(i, b.length - j);
  return (x.length < 2 && y.length < 2) || (x.length === 2 && x[0] === y[1] && x[1] === y[0]);
}

const weigh = (groups) => {
  const words = new Map();
  for (const [weight, texts] of groups) for (const w of texts.flatMap(useful)) words.set(w, Math.max(weight, words.get(w) ?? 0));
  return words;
};

const entries = [
  ...faqs.map((f) => ({ ...f, words: weigh([[1, [f.title, ...f.words]]]), phrases: [f.title, ...f.words] })),
  ...projects.map((p) => ({
    title: p.title,
    answer: `${p.summary}\n${p.status === 'Coming soon' ? 'It is planned and not built yet.' : p.status === 'In progress' ? 'It is still being built.' : 'It is completed.'}${demos[p.slug] && p.status !== 'Coming soon' ? ' You can try a live demo with invented data.' : ''}`,
    buttons: [],
    page: `/projects/${p.slug}/`,
    words: weigh([[1, [p.title]], [0.8, [p.summary, ...p.points]]]),
    phrases: [p.title],
  })),
].map((e) => ({ ...e, phrases: e.phrases.map((x) => split(x).join(' ')) }));

const count = new Map();
for (const e of entries) for (const w of e.words.keys()) count.set(w, (count.get(w) ?? 0) + 1);
const rare = (w) => Math.log(1 + entries.length / (count.get(w) ?? 0.5));

const HELLO = /^(hi|hello|hey|salam|assalamu ?alaikum|assalamualaikum|good (morning|afternoon|evening))( there| nazim)?$/;
const THANKS = /^(ok(ay)? )?(thanks|thank you|thank you very much|thx|dhonnobad|bye|goodbye|ok|okay)$/;

export const suggested = faqs.filter((f) => f.suggested).map((f) => f.title);

export function reply(question) {
  const plain = split(question).join(' ');
  const raw = question.toLowerCase().replace(/[^\p{L}\p{M}\p{N} ]/gu, '').trim();
  if (HELLO.test(raw)) return { answer: 'Hello. What would you like to know about Nazim’s work?', buttons: [], more: suggested.slice(0, 3) };
  if (THANKS.test(raw)) return { answer: 'You are welcome. You can ask another question at any time.', buttons: [], more: [] };

  const asked = [...new Set(useful(question))].map((w) => {
    if (count.has(w)) return [w, rare(w)];
    const match = [...count.keys()].find((k) => near(w, k));
    return match ? [match, rare(match)] : [w, rare(w)];
  });
  const total = asked.reduce((sum, [, r]) => sum + r, 0);
  const ranked = entries
    .map((e) => {
      const phrase = e.phrases.includes(plain) ? 1 : e.phrases.some((x) => (x.includes(' ') || !total) && ` ${plain} `.includes(` ${x} `)) ? (total ? 0.35 : 0.6) : 0;
      const found = total ? asked.reduce((sum, [w, r]) => sum + r * (e.words.get(w) ?? 0), 0) / total : 0;
      // Between equal matches, prefer the entry with less in it that was not asked about.
      return { e, score: found + phrase + 0.05 / Math.sqrt(e.words.size || 1) };
    })
    .sort((a, b) => b.score - a.score);
  const [best] = ranked;
  if (!best || best.score < 0.5) {
    const bangla = /\p{Script=Bengali}/u.test(question);
    return {
      unknown: true,
      answer: bangla
        ? 'I can answer only in English. Nazim speaks Bangla, so you can send your question directly.'
        : 'I do not have an answer to that. You can send your question to Nazim.',
      buttons: ['WhatsApp', 'Email'],
      more: [],
    };
  }
  const more = ranked.slice(1).filter((r) => r.score > 0.5 && r.score > best.score * 0.6).slice(0, 2).map((r) => r.e.title);
  return { title: best.e.title, answer: best.e.answer, buttons: best.e.buttons, page: best.e.page, more };
}
