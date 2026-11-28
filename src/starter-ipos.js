// IPOs checked against public sources on 29 Nov 2026. Loaded once per database (see seed.js).
// Fields that sources disagreed on, or didn't give, are left out. GMP is never pre-filled.
export const STARTER_VERSION = '2026-11-29';

const main = { category: 'mainboard', exchange: 'NSE, BSE' };
const nseSme = { category: 'sme', exchange: 'NSE SME' };
const bseSme = { category: 'sme', exchange: 'BSE SME' };

export const STARTER_IPOS = [
  // Open
  { ...main, name: 'Foodlink F&B Holdings (India)', sector: 'Food & Catering', open_date: '2026-11-26', close_date: '2026-11-30', allotment_date: '2026-12-01', listing_date: '2026-12-03', price_min: 181, price_max: 191, lot_size: 78, issue_size: '₹360.76 Cr', fresh_issue: '₹192 Cr', ofs: '₹168.76 Cr', registrar: 'MUFG Intime' },
  { ...nseSme, name: 'Airpro Technology India', open_date: '2026-11-27', close_date: '2026-12-01', listing_date: '2026-12-04', price_min: 99, price_max: 99, lot_size: 1200 },

  // Upcoming
  { ...main, name: 'Matangi Rubber', sector: 'Tyres & Rubber', open_date: '2026-12-01', close_date: '2026-12-03', allotment_date: '2026-12-04', listing_date: '2026-12-08', price_min: 163, price_max: 172, lot_size: 87, issue_size: '₹125.16 Cr', fresh_issue: '₹99.10 Cr', ofs: '₹26.06 Cr', about: '<p>Matangi Rubber makes tyres, tubes, flaps and rubber compounds, mostly as a contract manufacturer for tyre companies.</p>' },
  { ...nseSme, name: 'A J Packaging', sector: 'Packaging', open_date: '2026-12-01', close_date: '2026-12-03', allotment_date: '2026-12-04', listing_date: '2026-12-08', price_min: 175, price_max: 180, lot_size: 800, issue_size: '₹54 Cr' },
  { ...main, name: 'Swara Baby Products', sector: 'Hygiene Products', open_date: '2026-12-02', close_date: '2026-12-04', allotment_date: '2026-12-07', listing_date: '2026-12-09', price_min: 105, price_max: 111, lot_size: 135, issue_size: '₹799.88 Cr', fresh_issue: '₹499.88 Cr', ofs: '₹300 Cr', about: '<p>Swara Baby Products makes disposable hygiene products, including baby diapers, adult diapers and sanitary napkins.</p>' },
  { ...main, name: 'Monomark Engineering (India)', sector: 'Industrial Services', open_date: '2026-12-02', close_date: '2026-12-04', allotment_date: '2026-12-07', listing_date: '2026-12-09', price_min: 60, price_max: 65, lot_size: 225, issue_size: '₹175.50 Cr', fresh_issue: '₹175.50 Cr', about: '<p>Monomark Engineering provides operations and maintenance, metal fabrication and project execution services to industrial plants.</p>' },
  { ...bseSme, name: 'Vishwas Refoils & Consumer', open_date: '2026-12-03', close_date: '2026-12-07', allotment_date: '2026-12-08', listing_date: '2026-12-10', price_min: 85, price_max: 90, lot_size: 1600, issue_size: '₹25.78 Cr' },

  // Closed, waiting to list
  { ...nseSme, name: 'Shree Siddhivinayak Greentech Industries', open_date: '2026-11-25', close_date: '2026-11-27', allotment_date: '2026-11-30', listing_date: '2026-12-02', price_min: 130, price_max: 142, issue_size: '₹93.66 Cr' },

  // Listed (listing price = NSE / NSE SME opening price)
  { ...main, name: 'Mahanadi Coalfields', sector: 'Coal Mining', open_date: '2026-11-19', close_date: '2026-11-23', listing_date: '2026-11-27', price_min: 129, price_max: 136, lot_size: 110, issue_size: '₹8,981.12 Cr', ofs: '₹8,981.12 Cr', listing_price: 134, sub_qib: 4.85, sub_nii: 0.66, sub_rii: 0.46, sub_total: 1.52, about: '<p>Mahanadi Coalfields is a coal-producing subsidiary of Coal India, incorporated in 1992. The issue was entirely an offer for sale by Coal India.</p>' },
  { ...nseSme, name: 'Watrana Rentals', open_date: '2026-11-19', close_date: '2026-11-23', listing_date: '2026-11-27', price_min: 232, price_max: 245, issue_size: '₹120.1 Cr', listing_price: 243 },
  { ...main, name: 'Crystal Crop Protection', sector: 'Agrochemicals', open_date: '2026-11-18', close_date: '2026-11-20', listing_date: '2026-11-26', price_min: 259, price_max: 272, lot_size: 55, listing_price: 278, sub_total: 17.07 },
];
