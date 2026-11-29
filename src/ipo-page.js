// Builds the parts of an IPO page that come from its data: tables, lot sizes, summary and FAQs
import { fmtDate, fmtNum, num } from './util.js';

/**
 * Table text typed in the admin panel: one row per line, columns split by "|".
 * A line without "|" is shown as a note under the table.
 */
export function parseTable(text) {
  const rows = []; const notes = [];
  for (const line of String(text || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
    if (line.includes('|')) rows.push(line.split('|').map((c) => c.trim())); else notes.push(line);
  }
  return { rows, notes };
}

/** Source links, one per line: Name | https://... (anything that isn't a web link is ignored) */
export const parseLinks = (text) => parseTable(text).rows.filter((r) => /^https?:\/\/\S+$/i.test(r[1] || '')).map(([name, url]) => ({ name, url }));

/** Application sizes at the top of the price band. Rs 2 lakh and Rs 10 lakh are SEBI's category limits. */
export function lotTable(ipo) {
  const price = ipo.price_max || ipo.price_min;
  const lot = ipo.lot_size;
  if (!(price > 0) || !(lot > 0)) return [];
  const cost = price * lot;
  const row = (label, lots) => ({ label, lots, shares: lots * lot, amount: lots * cost });
  const sme = ipo.category === 'sme';
  if (sme ? cost * 2 <= 200000 : cost > 200000) return []; // unusual lot size: don't guess
  const retailMax = sme ? 2 : Math.floor(200000 / cost);
  const smallMax = Math.floor(1000000 / cost);
  const rows = sme ? [row('Individual investor (minimum)', 2)] : [row('Retail (minimum)', 1), row('Retail (maximum)', retailMax)];
  if (/fixed/i.test(ipo.issue_type || '')) return [...rows, row('HNI (minimum)', retailMax + 1)];
  if (smallMax > retailMax) rows.push(row('Small HNI (minimum)', retailMax + 1), row('Small HNI (maximum)', smallMax));
  rows.push(row('Big HNI (minimum)', Math.max(smallMax, retailMax) + 1));
  return rows;
}

const range = (i) => (i.open_date && i.close_date ? `${fmtDate(i.open_date)} to ${fmtDate(i.close_date)}` : '');
const crore = (v) => (/cr/i.test(v || '') ? num(v) : null);
const fullName = (i) => (/\bipo$/i.test(i.name) ? i.name : `${i.name} IPO`);

/** A short opening summary. Only uses details that have been filled in. */
export function summary(i) {
  const out = [];
  const kind = `${i.category === 'sme' ? 'an SME' : 'a mainboard'} IPO`;
  const mid = (v) => String(v).replace(/^About/, 'about'); // used mid-sentence
  const size = i.issue_size ? ` of ${mid(i.issue_size)}` : '';
  const fresh = crore(i.fresh_issue); const ofs = crore(i.ofs);
  let split = '';
  if (fresh && ofs) split = `, with a fresh issue of ${mid(i.fresh_issue)} and an offer for sale of ${mid(i.ofs)}`;
  else if (fresh && fresh === crore(i.issue_size)) split = ', and all of it is a fresh issue';
  else if (ofs && ofs === crore(i.issue_size)) split = ', and all of it is an offer for sale, so the company receives none of the money';
  out.push(`${fullName(i)} is ${kind}${size}${split}.`);
  const past = i.status === 'closed' || i.status === 'listed';
  const price = i.price_label && i.price_label !== '—' ? i.price_label : '';
  const fixed = i.price_min != null && i.price_min === i.price_max;
  const priceText = price ? `the ${fixed ? 'price' : 'price band'} ${past ? 'was' : 'is'} ${price} per share` : '';
  if (range(i)) out.push(`Bidding ${past ? 'was open' : 'runs'} from ${range(i)}${priceText ? `, and ${priceText}` : ''}.`);
  else if (priceText) out.push(`${priceText[0].toUpperCase()}${priceText.slice(1)}.`);
  if (i.lot_size) out.push(`One lot is ${fmtNum(i.lot_size)} shares${i.min_invest ? `, and the minimum application is ₹${fmtNum(i.min_invest, 0)}${i.category === 'sme' ? ' (2 lots)' : ''} at the ${fixed ? 'issue price' : 'upper price'}` : ''}.`);
  const where = i.exchange ? ` on ${i.exchange.split(/\s*,\s*/).join(' and ')}` : '';
  if (i.status === 'listed' && i.listing_date) out.push(`The shares listed${where} on ${fmtDate(i.listing_date)}${i.listing_price ? ` at ₹${fmtNum(i.listing_price)}` : ''}.`);
  else if (i.listing_date) out.push(`The shares are expected to list${where} on ${fmtDate(i.listing_date)}.`);
  return out.join(' ');
}

/** Questions and answers. Any question without an answer is left out. */
export function faqs(i) {
  const n = fullName(i); const q = [];
  const past = i.status === 'closed' || i.status === 'listed';
  if (range(i)) q.push([`When ${past ? 'was' : 'is'} the ${n} open?`, `From ${range(i)}.`]);
  if (i.price_label && i.price_label !== '—') q.push([`What ${past ? 'was' : 'is'} the ${n} price?`, `${i.price_label} per share.`]);
  if (i.lot_size) q.push([`What is the minimum application for the ${n}?`, `One lot is ${fmtNum(i.lot_size)} shares.${i.min_invest ? ` The minimum application is ${i.category === 'sme' ? '2 lots' : '1 lot'}, or ₹${fmtNum(i.min_invest, 0)} at the top price.` : ''}`]);
  if (i.allotment_date) q.push([`When is the ${n} allotment?`, `The allotment date is ${fmtDate(i.allotment_date)}${i.status === 'listed' ? '' : '. This date can change'}.`]);
  if (i.registrar) q.push([`Who is the registrar for the ${n}?`, `${i.registrar}. You can check your allotment with the registrar once it is announced.`]);
  if (i.listing_date) q.push([i.status === 'listed' ? `When did the ${n} list?` : `When will the ${n} list?`, `${i.status === 'listed' ? 'On' : 'It is expected to list on'} ${fmtDate(i.listing_date)}.`]);
  return q;
}
