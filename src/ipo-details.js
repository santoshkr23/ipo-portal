// Detailed information for the starter IPOs, written for this site from facts compared across public sources.
// Figures are used when sources agree or the numbers reconcile. Where they conflict, the figure is left out.
// Loaded once per database (see seed.js). It only fills empty fields, so it never overwrites edits made in the admin panel.
// Table text: one row per line, columns split by "|". Lines without "|" are notes. The first row of "fin_table" and "kpis" is the heading.
export const DETAILS_VERSION = '2026-11-30';
const CHECKED = '2026-11-30';

const list = (...items) => `<ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul>`;
const para = (...items) => items.map((x) => `<p>${x}</p>`).join('');
const lines = (...items) => items.join('\n');
const CR = 'Figures in ₹ crore. Check them against the RHP.';
const NET = 'Share of the net offer. The final split can change within SEBI limits.';
const MAIN_QUOTA = lines('Institutions (QIB) | Up to 50%', 'Non-institutional (NII / HNI) | At least 15%', 'Retail | At least 35%', NET);
const VALUE = (basis = 'FY26 profit and the number of shares before the IPO') => `EPS and P/E use ${basis}. P/E uses the top price. Other sites may use a different method.`;
const CG = (path) => `Chittorgarh | https://www.chittorgarh.com/ipo/${path}/`;

export const IPO_DETAILS = [
  {
    name: 'Foodlink F&B Holdings (India)',
    fill: {
      face_value: 2, refund_date: '2026-12-02', demat_date: '2026-12-02', lead_managers: 'Equirus Capital, JM Financial', website: 'https://foodlink.global',
      about: para(
        'Foodlink is a Mumbai-based food and hospitality company. It caters weddings, corporate functions and other events in India and abroad. Event catering brought in more than half of its revenue from operations in FY26.',
        'It also runs casual-dining restaurants and cloud kitchens in India and the UAE, with brands including China Bistro, India Bistro, Glocal and Art of Dum. Its third business covers banquets and food services at event venues. The company works in India, the UAE, the UK and Malaysia.',
      ),
      reservation: lines('Institutions (QIB) | 75%', 'Non-institutional (NII / HNI) | 15%', 'Retail | 10%', 'Retail investors get a smaller share here than the 35% set aside in many other mainboard IPOs.'),
      objects: lines('Two new banquet venues | 41.50', 'Four casual-dining restaurants, through its UAE subsidiary | 50.81', 'Centralised kitchen expansion | 21.40', 'Repaying loans of the company and its UAE subsidiary | 21.00', 'General corporate purposes | Not stated', 'Amounts in ₹ crore. Money from the offer for sale goes to the selling shareholders.'),
      fin_table: lines('Period | FY24 | FY25 | FY26 | Apr–Sep 2026', 'Total income | 380.17 | 455.40 | 572.26 | 222.18', 'EBITDA | 30.63 | 61.45 | 78.43 | —', 'Profit / loss after tax | -15.35 | 14.26 | 29.11 | -16.15', 'Net worth | 79.59 | 106.22 | 229.35 | 216.01', CR, 'April to September EBITDA is left out because the published figure appears to repeat the loss.'),
      kpis: lines('Measure | FY26 | Apr–Sep 2026', 'EBITDA margin | 13.82% | 7.35%', 'Profit margin | 5.09% | -7.27%', 'Return on net worth | 17.35% | -7.25%', 'Debt to equity | 0.43 | 0.44', 'EPS | ₹5.57 | —', 'P/E | 34.3x | —', VALUE(), 'The April to September return is for six months and is not annualised. It made a loss in that period, so the FY26 P/E does not show its latest results.'),
      promoters: lines('Promoter | Sanjay Manohar Vazirani', 'Promoter group before the IPO | 63.40%', 'Promoter group after the IPO | 49.51%'),
      strengths: list('It earns money from events, restaurants and banquets, not just one business.', 'Total income rose from ₹380.17 crore in FY24 to ₹572.26 crore in FY26.', 'It moved from a loss in FY24 to a profit in FY25 and FY26.'),
      risks: list('It lost ₹16.15 crore from April to September 2026.', 'It relies heavily on event catering, where customers can cut spending.', 'It has closed several restaurants and cloud kitchens since April 2023.', 'New sites could take longer or cost more than planned. Read the legal and tax sections of the RHP too.'),
      sources: lines(CG('foodlink-fb-ipo/2493'), 'Groww | https://groww.in/ipo/foodlink-fb-holdings-ipo', 'Paytm Money | https://www.paytmmoney.com/blog/foodlink-f-and-b-holdings-ipo/', 'IPO Watch | https://ipowatch.in/foodlink-fb-holdings-ipo-details/'),
    },
  },
  {
    name: 'Airpro Technology India',
    replace: { issue_type: ['Book Built Issue', 'Fixed Price Issue'] },
    fill: {
      sector: 'Networking Equipment', face_value: 10, allotment_date: '2026-12-02', refund_date: '2026-12-03', demat_date: '2026-12-03', issue_size: '₹35.64 Cr', fresh_issue: '₹28.91 Cr', ofs: '₹6.73 Cr',
      registrar: 'MUFG Intime India', lead_managers: 'Horizon Management', market_maker: 'Choice Equity Broking', website: 'https://airpronetworks.com',
      about: para(
        'Airpro Technology India was set up in 2014 and is based in Jaipur, Rajasthan. It designs, assembles and sells wired and wireless networking products, and provides support for them.',
        'Its products include Wi-Fi access points, wireless controllers, network switches, gateways, outdoor wireless units and 4G/5G equipment. It sells through distributors, system integrators and online channels, and also makes products for other brands. It plans to build a new factory in Jaipur.',
      ),
      reservation: lines('Individual investors | 17,08,800 shares', 'Non-institutional (NII / HNI) | 17,11,200 shares', 'Market maker | 1,80,000 shares', 'This is a fixed-price issue with no separate QIB quota. One source swaps the first two figures.'),
      objects: lines('Working capital | 13.00', 'Jaipur factory building | 4.97', 'General corporate purposes | 4.34', 'Issue expenses | 4.00', 'Factory machinery | 2.00', 'Remaining payment for the Jaipur land | 0.60', 'Total fresh issue | 28.91', 'Amounts in ₹ crore.'),
      fin_table: lines('Period | FY24 | FY25 | FY26 | Apr–Sep 2026', 'Total income | 22.09 | 28.18 | 39.28 | 19.40', 'EBITDA | 2.67 | 4.28 | 9.41 | 4.86', 'Profit after tax | 1.13 | 2.29 | 6.08 | 3.18', 'Total assets | 19.83 | 21.26 | 25.15 | 32.65', 'Net worth | 4.30 | 6.59 | 12.91 | 16.09', 'Borrowings | 10.52 | 8.96 | 4.97 | 8.15', CR),
      kpis: lines('Measure | FY26', 'Return on net worth | 47.13%', 'Debt to equity | 0.38', 'Net asset value per share | ₹13.47', 'EPS | ₹6.35', 'P/E | 15.6x', 'EPS and P/E use FY26 profit and the number of shares before the IPO. P/E uses the issue price.'),
      promoters: lines('Promoters | Deepak Jain, Rajesh Hasmukh Vakharia, Pankaj Bhansali and Roopali Bhansali', 'Promoter holding is left out because sources disagree.'),
      strengths: list('Total income rose from ₹22.09 crore in FY24 to ₹39.28 crore in FY26.', 'Profit after tax rose from ₹1.13 crore to ₹6.08 crore over the same period.', 'It offers several types of networking products under its own brand.'),
      risks: list('It depends on a small number of customers and distributors.', 'It relies on imported parts, so supply or currency changes could affect it.', 'Its Jaipur factory could be delayed or cost more than planned.', 'SME shares may be hard to buy or sell after listing.'),
      sources: lines(CG('airpro-technology-ipo/3161'), 'India IPO | https://www.indiaipo.in/ipo-blogs/airpro-technology-india-ipo', 'Free Press Journal | https://www.freepressjournal.in/business/airpro-technology-india-hits-primary-market-with-3564-crore-ipo-check-price-minimum-investment', 'Anand Rathi | https://anandrathi.com/ipo/airpro-technology-india-ltd-ipo-details'),
    },
  },
  {
    name: 'Matangi Rubber',
    oldAbout: 'Matangi Rubber makes tyres, tubes, flaps and rubber compounds, mostly as a contract manufacturer for tyre companies.',
    fill: {
      face_value: 10, refund_date: '2026-12-07', demat_date: '2026-12-07', registrar: 'Bigshare Services', lead_managers: 'Sarthi Capital Advisors', website: 'https://matangirubber.com',
      about: para(
        'Matangi Rubber was set up in 2004 and has its registered office in New Delhi. It makes tyres for two- and three-wheelers, tubes and flaps for larger vehicles, and rubber compounds. Its factories are in Uttarakhand, Madhya Pradesh and Tamil Nadu.',
        'It mostly makes products for other tyre companies. It also does job work using materials supplied by customers and sells its own products. It plans to add rubber-recycling and solid-tyre plants in Bhind, Madhya Pradesh.',
      ),
      reservation: MAIN_QUOTA,
      objects: lines('Repaying loans | 45.00', 'New rubber-recycling plant in Bhind | 19.06', 'New solid-tyre plant in Bhind | 8.44', 'General corporate purposes | Not stated', 'Amounts in ₹ crore. Money from the offer for sale goes to the selling shareholders.'),
      fin_table: lines('Period | FY24 | FY25 | FY26 | Apr–Jun 2026', 'Total income | 91.26 | 106.30 | 132.22 | 47.93', 'EBITDA | 10.38 | 30.89 | 35.06 | 10.71', 'Profit after tax | 4.81 | 20.03 | 22.33 | 6.42', 'Total assets | 120.12 | 206.11 | 276.89 | 289.23', CR, 'FY24 is reported on a standalone basis and later periods on a consolidated basis, so they are not directly comparable. Net worth and borrowings are left out because some figures differ.'),
      kpis: lines('Measure | FY26', 'EBITDA margin | 27.02%', 'Profit margin | 16.89%', 'Return on net worth | 20.98%', 'Debt to equity | 0.85', 'EPS | ₹9.77', 'P/E | 17.6x', VALUE()),
      promoters: lines('Promoters | Mohit Gupta, Manju Gupta, Radhika Gupta and Vandana Rubber and Chemicals Pvt Ltd', 'Promoter holding is left out because only one source gave it.'),
      strengths: list('It makes several types of tyre and rubber products.', 'It has factories in three states.', 'Total income rose from ₹106.30 crore in FY25 to ₹132.22 crore in FY26.'),
      risks: list('Its top 10 customers brought in 96.04% of FY26 revenue, so losing one could have a big impact.', 'Rubber and carbon black prices can rise quickly.', 'Wider use of tubeless tyres could reduce demand for tubes and flaps.', 'The new Bhind plants could be delayed or cost more than planned.'),
      sources: lines('Groww | https://groww.in/ipo/matangi-rubber-ipo', 'Kotak Neo | https://www.kotakneo.com/ipo/matangi-rubber-ltd-ipo/', 'InvestorGain | https://www.investorgain.com/ipo/matangi-rubber-ipo/2290/', 'IPO Ji | https://www.ipoji.com/blog/december-2026-ipo-matangi-rubber-swara-baby-products-monomark-engineering/'),
    },
  },
  {
    name: 'A J Packaging',
    fill: {
      face_value: 10, refund_date: '2026-12-07', demat_date: '2026-12-07', fresh_issue: '₹49.50 Cr', ofs: '₹4.50 Cr', registrar: 'MUFG Intime India', lead_managers: 'D&A Financial Services', market_maker: 'R.K. Stock Holding', website: 'https://ajpack.net',
      about: para(
        'A J Packaging was set up in 1995 and is based in Hyderabad, Telangana. It makes metal cans in round, oval, rectangular and custom shapes. It also sells printed and coated metal sheets, can ends and some traded goods.',
        'Food, coffee and paint companies use its packaging. Named customers include CCL Products, Haldiram’s, Mrs Bectors Food Specialities and Asian Paints. The main raw material is steel.',
      ),
      reservation: lines('Institutions (QIB) | 14,06,400 shares', 'Non-institutional (NII / HNI) | 4,32,000 shares', 'Individual investors | 10,11,200 shares', 'Market maker | 1,50,400 shares', 'The numbers add up to all 30,00,000 shares on offer.'),
      objects: lines('Working capital | 29.30', 'Repaying loans | 7.00', 'General corporate purposes | Not stated', 'Amounts in ₹ crore. Money from the offer for sale goes to the selling shareholder.'),
      fin_table: lines('Period | FY24 | FY25 | FY26 | Apr–Jun 2026', 'Total income | 210.40 | 193.94 | 223.69 | 79.24', 'EBITDA | 18.69 | 21.47 | 26.63 | 8.66', 'Profit after tax | 3.78 | 5.12 | 7.91 | 3.49', 'Total assets | 138.04 | 155.03 | 182.14 | 175.11', 'Net worth | 26.70 | 37.33 | 44.46 | 47.95', 'Borrowings | 70.13 | 69.79 | 75.00 | 70.69', CR),
      kpis: lines('Measure | FY26', 'EBITDA margin | 11.90%', 'Profit margin | 3.55%', 'Return on net worth | 17.79%', 'Debt to equity | 1.69', 'Net asset value per share | ₹57.33', 'EPS | ₹10.20', 'P/E | 17.6x', VALUE()),
      promoters: lines('Promoters | Ajay Agarwal, Nitin Agarwal, Ranjani Agarwal and A J Cans Pvt Ltd', 'Promoter holding is left out because sources disagree.'),
      strengths: list('It has made metal packaging for about three decades.', 'It serves food, coffee and paint companies.', 'Profit after tax rose each year, from ₹3.78 crore in FY24 to ₹7.91 crore in FY26.'),
      risks: list('Borrowings were ₹75 crore in FY26, or 1.69 times its net worth.', 'It relies on a limited number of customers and suppliers.', 'Higher steel prices could reduce profit.', 'Customers could switch to plastic, glass or other packaging. SME shares may also be hard to sell.'),
      sources: lines(CG('a-j-packaging-ipo/2978'), 'IPO Ji | https://www.ipoji.com/ipo/a-j-packaging-ipo', 'India IPO | https://www.indiaipo.in/ipo-blogs/a-j-packaging-ipo', 'IPO Index | https://ipoindex.in/ipo/a-j-packaging-sme-ipo/'),
    },
  },
  {
    name: 'Swara Baby Products',
    oldAbout: 'Swara Baby Products makes disposable hygiene products, including baby diapers, adult diapers and sanitary napkins.',
    fill: {
      face_value: 2, refund_date: '2026-12-08', demat_date: '2026-12-08', registrar: 'MUFG Intime India', lead_managers: 'JM Financial, Avendus Capital', website: 'https://swarababy.com',
      about: para(
        'Swara Baby Products was incorporated in 2016 and is based in Pithampur, Madhya Pradesh. It makes baby diapers, adult diapers, sanitary napkins and panty liners, mostly for other brands.',
        'It also sells its own Cuddles baby diapers and Shields adult diapers. A report cited in its offer documents says it made 37% of India’s contract-manufactured baby diapers by value in FY25. FirstCry’s parent, Brainbees Solutions, is a promoter, a major customer and one of the sellers in this IPO.',
      ),
      reservation: MAIN_QUOTA,
      objects: lines('Part of the cost of a new plant in Pithampur | 198.21', 'Repaying company loans | 100.00', 'Repaying loans of three subsidiaries | 27.50', 'Acquisitions, other growth plans and general purposes | Not stated', 'Amounts in ₹ crore. The first three items total ₹325.71 crore. Money from the offer for sale goes to the selling shareholders.'),
      fin_table: lines('Period | FY24 | FY25 | FY26 | Apr–Jun 2026', 'Total income | 766.61 | 959.67 | 1,212.44 | 334.83', 'EBITDA | 153.59 | 162.72 | 192.77 | 42.50', 'Profit after tax | 93.97 | 80.67 | 95.59 | 16.61', 'Total assets | 780.15 | 1,002.31 | 1,368.20 | 1,437.15', 'Net worth | 319.36 | 399.92 | 553.22 | 570.47', 'Borrowings | 260.08 | 354.82 | 443.06 | 443.84', CR),
      kpis: lines('Measure | FY26', 'EBITDA margin | 15.90%', 'Profit margin | 8.21%', 'Return on net worth | 17.28%', 'EPS | ₹3.91', 'P/E | 28.4x', 'EBITDA margin uses total income. Profit margin uses revenue from operations.', VALUE()),
      promoters: lines('Promoters | Alok Birla, Sangita Birla, Udit Alok Birla, Brainbees Solutions and Anadya Bon Merchari LLP', 'Promoter group before the IPO | 100%', 'Promoter group after the IPO | 75.09%', 'The holding after the IPO assumes the top price. Sources vary slightly.'),
      strengths: list('It has a large share of India’s contract-made baby diaper market, according to the report in its offer documents.', 'It makes baby, adult and feminine hygiene products.', 'Total income rose from ₹766.61 crore in FY24 to ₹1,212.44 crore in FY26.'),
      risks: list('Its top 10 customers brought in 80.31% of FY26 revenue from operations. Brainbees alone brought in 22.64%.', 'Borrowings rose from ₹260.08 crore in FY24 to ₹443.06 crore in FY26.', 'Profit grew much more slowly than income between FY24 and FY26.', 'The new plant could be delayed or cost more than planned. Read the legal proceedings section of the RHP too.'),
      sources: lines(CG('swara-baby-products-ipo/3186'), 'Kotak Neo | https://www.kotakneo.com/ipo/swara-baby-products-ipo/', 'IPO Ji | https://www.ipoji.com/blog/swara-baby-products-ipo-business-financials/', 'Business Today | https://www.businesstoday.in/markets/ipo-corner/story/firstcry-backed-swara-baby-products-ipo-opens-on-dec-2-check-price-band-issue-size-key-details-569799-2026-11-27'),
    },
  },
  {
    name: 'Monomark Engineering (India)',
    oldAbout: 'Monomark Engineering provides operations and maintenance, metal fabrication and project execution services to industrial plants.',
    fill: {
      face_value: 10, refund_date: '2026-12-08', demat_date: '2026-12-08', registrar: 'Bigshare Services', lead_managers: 'Holani Consultants', website: 'https://www.monomark.co.in',
      about: para(
        'Monomark Engineering was set up in 2005 and is based in Chittorgarh, Rajasthan. Its main work is running and maintaining industrial plants. It also makes metal structures and builds and installs industrial projects. Many of its customers are metal and cement companies, and it also works at ports.',
        'Its largest customer is Hindustan Zinc. On 30 September 2026, it had 28 active projects and ₹1,761.92 crore of work still to be completed, mostly in operations and maintenance. It also has a subsidiary in the UAE.',
      ),
      reservation: MAIN_QUOTA,
      objects: lines('Working capital | 120.00', 'General corporate purposes | Not stated', 'Amounts in ₹ crore. The whole IPO is a fresh issue, so the money goes to the company, after issue costs.'),
      fin_table: lines('Period | FY24 | FY25 | FY26 | Apr–Jun 2026', 'Total income | 392.14 | 477.29 | 564.74 | 142.82', 'EBITDA | 31.89 | 39.26 | 48.74 | —', 'Profit after tax | 14.83 | 18.21 | 25.90 | 3.02', 'Total assets | 240.81 | 293.52 | 342.19 | 349.30', 'Net worth | 60.11 | 73.26 | 116.74 | 119.32', 'Borrowings | 80.16 | 84.77 | 87.34 | 92.12', CR, 'The source calls the April to June income figure "revenue". EBITDA for that period was not given.'),
      kpis: lines('Measure | FY26', 'EBITDA margin | 8.67%', 'Profit margin | 4.61%', 'Return on equity | 27.27%', 'Return on capital employed | 21.47%', 'Return on net worth | 22.19%', 'EPS | ₹3.75', 'P/E | 17.3x', VALUE()),
      promoters: lines('Promoters include | Narendra Chordia, Meena Chordia, Nitesh Chordia and Gaurav Chordia', 'Promoter group before the IPO | 91.37%', 'Promoter group after the IPO | 65.69%'),
      strengths: list('It had ₹1,761.92 crore of work still to be completed on 30 September 2026.', 'Total income and profit rose in both FY25 and FY26.', 'It has long-running work with large industrial companies.'),
      risks: list('It relies heavily on a small number of customers, with Hindustan Zinc the largest.', 'A slowdown in the metal or cement industries could reduce its work.', 'It needs a lot of cash for day-to-day work, and most of the stated IPO funds will be used for this.', 'It depends on a large workforce at industrial sites, where safety and staff turnover are important risks.'),
      sources: lines(CG('monomark-engineering-ipo/2972'), 'Groww | https://groww.in/ipo/monomark-engineering-ipo', 'IPO Ji | https://www.ipoji.com/ipo/monomark-engineering-ipo', 'Business Today | https://www.businesstoday.in/markets/ipo-corner/story/monomark-engineering-india-ipo-opens-on-december-2-check-price-band-key-details-569944-2026-11-27'),
    },
  },
  {
    name: 'Vishwas Refoils & Consumer',
    fill: {
      sector: 'Edible Oils', face_value: 10, refund_date: '2026-12-09', demat_date: '2026-12-09', fresh_issue: '₹25.78 Cr', registrar: 'MUFG Intime India', lead_managers: 'Cumulative Capital', market_maker: 'Market-Hub Stock Broking',
      about: para(
        'Vishwas Refoils & Consumer is based in Rajkot, Gujarat. The company was set up in March 2023, but its business dates back to 1996. It processes, blends, packs and sells edible oils under the Vishwas brand, and also trades edible oils.',
        'Its range includes palmolein, sunflower, soybean, cottonseed, corn, groundnut and mustard oils. It doesn’t have its own oil refinery yet. It plans to use most of the IPO money to build one near Rajkot.',
      ),
      reservation: lines('Institutions (QIB) | 13,31,200 shares', 'Non-institutional (NII / HNI) | 4,32,000 shares', 'Individual investors | 9,56,800 shares', 'Market maker | 1,44,000 shares', 'The QIB and market maker figures are the maximum, and the others are the minimum. They add up to all 28,64,000 shares.'),
      objects: lines('New edible-oil refinery near Rajkot (200 tonnes a day) | 19.30', 'General corporate purposes | Not stated', 'Amounts in ₹ crore.'),
      fin_table: lines('Period | FY24 | FY25 | FY26 | Apr–Jun 2026', 'Total income | 79.79 | 237.30 | 310.27 | 62.06', 'EBITDA | 1.30 | 4.55 | 7.74 | 1.24', 'Profit after tax | 0.73 | 2.74 | 5.06 | 0.71', 'Total assets | 15.02 | 20.06 | 28.56 | 29.60', 'Net worth | 3.88 | 6.96 | 15.06 | —', CR, 'Borrowings and June 2026 net worth are left out because sources disagree.'),
      kpis: lines('Measure | FY26', 'EBITDA margin | 2.50%', 'Profit margin | 1.63%', 'EPS | ₹7.57', 'P/E | 11.9x', VALUE(), 'One source gives an EPS of ₹7.90.'),
      promoters: lines('Promoters | Deepak Daulatram Mandhiyani and Honey Deepakkumar Mandhiyani', 'Promoters before the IPO | 84.34%', 'Promoters after the IPO | 59.05%'),
      strengths: list('It sells many types of edible oil under its own brand.', 'Total income rose from ₹79.79 crore in FY24 to ₹310.27 crore in FY26.', 'Its own refinery could reduce its need for outside refined-oil suppliers once it is running.'),
      risks: list('Profit margins are very low: it kept about ₹1.63 of every ₹100 of income as profit in FY26.', 'Nearly all of its FY26 sales were in Gujarat.', 'Changes in edible-oil prices can quickly affect profit.', 'The refinery could be delayed or cost more than planned. SME shares may also be hard to sell.'),
      sources: lines('ThePrint (company press release) | https://theprint.in/ani-press-releases/with-three-decades-of-legacy-in-edible-oil-industry-vishwas-refoils-consumer-limited-announces-rs-25-78-crore-ipo-on-december-3/3111907/', 'Chanakya Ni Pothi | https://chanakyanipothi.com/sme-ipo-watch/vishwas-refoils-consumer-ipo-review/', 'India IPO | https://www.indiaipo.in/ipo-blogs/vishwas-refoils-consumer-ipo', 'Multibagg | https://www.multibagg.ai/market-pulse/articles/ipo/vishwas-refoils-consumer-ipo-cmx0hau4d00071dqjzawxf1sb'),
    },
  },
  {
    name: 'Shree Siddhivinayak Greentech Industries',
    fill: {
      sector: 'Sugar & Agro Processing', face_value: 10, lot_size: 1000, refund_date: '2026-12-01', demat_date: '2026-12-01', fresh_issue: '₹93.66 Cr', registrar: 'MAS Services', lead_managers: 'Erudore Capital', market_maker: 'Basan Equity Broking', website: 'https://shreesiddhivinayakgreentech.com',
      about: para(
        'Shree Siddhivinayak Greentech Industries was set up in June 2022 and is based in Dharashiv (formerly Osmanabad), Maharashtra. It processes sugarcane, and jaggery powder is its main product.',
        'It also makes khandsari sugar and jaggery-based drink and food mixes under the Feel Guddy brand, and sells by-products and sugarcane seedlings. Its plant can crush 1,250 tonnes of sugarcane a day, and it plans to raise this to 2,000 tonnes.',
      ),
      reservation: lines('Institutions (QIB) | 66,000 shares', 'Non-institutional (NII / HNI) | 31,00,000 shares', 'Individual investors | 31,00,000 shares', 'Market maker | 3,30,000 shares', 'The numbers add up to all 65,96,000 shares on offer.'),
      objects: lines('Repaying loans | 48.50', 'Equipment to expand the plant | 23.54', 'General corporate purposes | Not stated', 'Amounts in ₹ crore.'),
      fin_table: lines('Period | FY24 | FY25 | FY26 | Apr–Jul 2026', 'Revenue from operations | 36.28 | 58.57 | 75.27 | 35.01', 'EBITDA | 8.61 | 14.54 | 20.46 | 4.68', 'Profit after tax | 3.08 | 5.50 | 11.59 | 3.45', 'Net worth | 12.98 | 18.48 | 25.07 | 28.52', 'Borrowings | 76.45 | 72.76 | 89.95 | 74.72', CR),
      kpis: lines('Measure | FY26', 'Return on capital employed | 19.76%', 'Return on net worth | 46.24%', 'Debt to equity | 3.59', 'Net asset value per share | ₹20.47', 'EPS | ₹9.46', 'P/E | 15.0x', VALUE()),
      promoters: lines('Promoters | Dipali Dattatraya Kulkarni and Dattatray Kashinath Kulkarni', 'Promoters before the IPO | Nearly 100%', 'Promoters after the IPO | 65%'),
      strengths: list('Revenue rose from ₹36.28 crore in FY24 to ₹75.27 crore in FY26.', 'Profit after tax rose from ₹3.08 crore to ₹11.59 crore over the same period.', 'It earns extra money from by-products of sugarcane processing.'),
      risks: list('Borrowings were 3.59 times its net worth in FY26, before any repayment from the IPO.', 'It relies heavily on jaggery powder, one plant and a small number of customers.', 'Its work depends on the sugarcane season, weather and local supply.', 'The expansion could be delayed or cost more than planned. SME shares may also be hard to sell.'),
      sources: lines(CG('shree-siddhivinayak-greentech-industries-ipo/3195'), 'Transique Advisors | https://www.transiqueadvisors.com/ipo-benchmarking/shree-siddhivinayak-greentech-industries-ipo/'),
    },
  },
  {
    name: 'Mahanadi Coalfields',
    oldAbout: 'Mahanadi Coalfields is a coal-producing subsidiary of Coal India, incorporated in 1992. The issue was entirely an offer for sale by Coal India.',
    replace: { sub_qib: [4.85, 4.95] },
    fill: {
      face_value: 2, allotment_date: '2026-11-25', refund_date: '2026-11-26', demat_date: '2026-11-26', registrar: 'KFin Technologies', website: 'https://www.mahanadicoal.in',
      lead_managers: 'SBI Capital Markets, Axis Capital, BOB Capital Markets, IDBI Capital Markets, IIFL Capital Services',
      about: para(
        'Mahanadi Coalfields was incorporated in 1992 and is based in Sambalpur, Odisha. It is part of Coal India and mainly mines non-coking coal in the Talcher and Ib Valley coalfields. Most of this coal goes to power companies.',
        'It produced 218.31 million tonnes of coal in FY26, according to one report based on its draft offer document. In this IPO, Coal India sold 10% of the company. Mahanadi Coalfields didn’t receive any of the money.',
      ),
      reservation: lines('Institutions (QIB) | 50% of the net offer', 'Non-institutional (NII / HNI) | 15% of the net offer', 'Retail | 35% of the net offer', 'Employees | 3,30,91,815 shares', 'Coal India shareholders | 6,61,83,630 shares', 'The net offer leaves out the employee and shareholder quotas. Employees received a discount of ₹6 a share.'),
      objects: 'The company receives no money from this IPO. All of it goes to the seller, Coal India.',
      fin_table: lines('Period | FY24 | FY25 | FY26 | Apr–Sep 2026', 'Total income | 33,590.34 | 33,028.65 | 33,899.28 | 17,107.83', 'EBITDA | 16,636.91 | 15,331.11 | 16,084.93 | 7,463.98', 'Profit after tax | 11,841.55 | 10,825.12 | 10,698.12 | 4,880.66', 'Net worth | 16,119.91 | 18,343.49 | 21,371.23 | —', CR, 'September 2026 net worth is left out because sources disagree.'),
      kpis: lines('Measure | FY26', 'EBITDA margin | 47.45%', 'Profit margin | 31.56%', 'Net asset value per share | ₹32.29', 'EPS | ₹16.16', 'P/E | 8.4x', 'Margins use total income.', 'EPS and P/E use FY26 profit. P/E uses the issue price of ₹136. The number of shares did not change because this was an offer for sale.'),
      promoters: lines('Promoters | Government of India and Coal India', 'Promoters before the IPO | 100%', 'Promoters after the IPO | 90%'),
      strengths: list('It is one of India’s largest coal producers.', 'It had almost no borrowings in FY26.', 'Much of its coal is sold under long-term supply agreements.'),
      risks: list('Power companies brought in 68.62% of its FY26 coal revenue, and more renewable energy could reduce demand.', 'Profit fell in both FY25 and FY26.', 'Its mines are concentrated in Odisha.', 'Mining depends on environmental approvals, government policy, weather and contractors.'),
      sources: lines(CG('mahanadi-coalfields-ipo/3247'), 'mStock | https://www.mstock.com/articles/mahanadi-coalfields-ipo', 'IPO Watch | https://ipowatch.in/mahanadi-coalfields-ipo-details/', 'Upstox | https://upstox.com/news/market-news/ipo/mahanadi-coalfields-shares-debut-at-1-5-discount-on-nse-here-s-how-much-investors-lost-per-lot/article-204062/'),
    },
  },
  {
    name: 'Watrana Rentals',
    fill: {
      sector: 'Equipment Rental', face_value: 10, lot_size: 600, allotment_date: '2026-11-25', refund_date: '2026-11-26', demat_date: '2026-11-26', fresh_issue: '₹120.1 Cr',
      sub_qib: 161.11, sub_rii: 108.71, sub_total: 150.48, registrar: 'Maashitla Securities', lead_managers: 'Oneview Corporate Advisors', market_maker: 'Basan Equity Broking', website: 'https://watranarentals.com',
      about: para(
        'Watrana Rentals was set up in 2019 and is based in Delhi. It rents out equipment for moving goods, such as forklifts, stackers and pallet trucks. It also rents out lifting platforms used for work at height.',
        'It buys and sells new and used equipment and batteries too. Its customers include car, tyre, drinks, glass, paper, logistics and manufacturing companies. It owned 2,679 machines on 30 June 2026.',
      ),
      reservation: lines('Institutions (QIB) | 23,22,000 shares', 'Non-institutional (NII / HNI) | 6,98,400 shares', 'Individual investors | 16,29,600 shares', 'Market maker | 2,52,000 shares', 'The numbers add up to all 49,02,000 shares on offer.'),
      objects: lines('Buying equipment, lifting platforms and batteries | 98.13', 'Issue expenses | 14.22', 'General corporate purposes | 7.75', 'Total | 120.10', 'Amounts in ₹ crore. One source gives a different figure for general purposes, but these amounts add up to the issue size.'),
      fin_table: lines('Period | FY24 | FY25 | FY26 | Apr–Jun 2026', 'Total income | 130.23 | 179.66 | 211.69 | 53.62', 'EBITDA | 37.98 | 51.77 | 65.01 | 18.13', 'Profit after tax | 18.05 | 24.43 | 29.16 | 7.68', 'Total assets | 147.69 | 201.82 | 287.07 | 301.71', 'Net worth | 31.96 | 56.39 | 85.55 | 93.24', 'Borrowings | 93.12 | 110.54 | 164.08 | 164.72', CR),
      kpis: lines('Measure | FY26', 'EBITDA margin | 30.76%', 'Profit margin | 13.80%', 'Return on equity | 41.08%', 'Debt to equity | 1.92', 'EPS | ₹25.49', 'P/E | 9.6x', 'Debt to equity was calculated from the borrowings and net worth above. Some sites show 2.91, which does not match those figures.', VALUE()),
      promoters: lines('Promoters | Sanjeev Kumar Watrana, Rajeev Kumar Watrana and Neha Watrana', 'Promoters before the IPO | 100%', 'Promoters after the IPO | 70%'),
      strengths: list('It rents equipment to companies in many industries.', 'Total income rose from ₹130.23 crore in FY24 to ₹211.69 crore in FY26.', 'Profit after tax rose from ₹18.05 crore to ₹29.16 crore over the same period.'),
      risks: list('Borrowings were about 1.9 times its net worth in FY26.', 'It must keep spending money on new equipment.', 'Profit could fall if too much equipment is left unused.', 'SME shares may be hard to buy or sell.'),
      sources: lines(CG('watrana-rentals-ipo/2503'), 'JM Financial Services | https://www.jmfinancialservices.in/blogs-and-articles/watrana-rentals-ipo', 'IPO Ji | https://www.ipoji.com/ipo/watrana-rentals-ipo', 'Upstox | https://upstox.com/news/market-news/ipo/watrana-rentals-shares-list-at-nearly-1-discount-on-nse-sme-here-s-how-much-investors-lost/article-204065/'),
    },
  },
  {
    name: 'Crystal Crop Protection',
    fill: {
      face_value: 10, allotment_date: '2026-11-23', refund_date: '2026-11-25', demat_date: '2026-11-25', issue_size: 'About ₹455.7 Cr', fresh_issue: 'About ₹355 Cr', ofs: 'About ₹100.7 Cr',
      registrar: 'MUFG Intime India', lead_managers: 'IIFL Capital Services, DAM Capital Advisors, Motilal Oswal Investment Advisors', website: 'https://www.crystalcropprotection.com',
      about: para(
        'Crystal Crop Protection was set up in 1994 and has its registered office in Ahmedabad, Gujarat. It makes products that protect crops from weeds, insects and disease, as well as biological products and plant nutrients. It also develops and sells field-crop and vegetable seeds.',
        'Crop protection and natural crop products brought in about 80% of FY26 revenue, and seeds brought in most of the rest. Nearly all of its sales are in India. It had 14,717 independent distributors on 30 June 2026.',
      ),
      reservation: lines('Institutions (QIB) | Up to 50% of the net offer', 'Non-institutional (NII / HNI) | At least 15% of the net offer', 'Retail | At least 35% of the net offer', 'Employees | 1,01,214 shares', 'The net offer leaves out the employee quota. Employees received a discount of ₹25 a share.'),
      objects: lines('Repaying company loans | 247.94', 'Repaying loans of its subsidiary, Saffire Crop Science | 22.06', 'Acquisitions and general corporate purposes | Sources differ', 'Amounts in ₹ crore. Money from the offer for sale goes to the selling shareholder.'),
      fin_table: lines('Period | FY24 | FY25 | FY26 | Apr–Jun 2026', 'Total income | 2,271.71 | 2,731.94 | 3,180.98 | 1,209.21', 'EBITDA | 209.06 | 315.28 | 456.23 | 241.78', 'Profit after tax | 87.24 | 118.39 | 144.91 | 135.78', 'Total assets | 2,541.92 | 3,538.43 | 3,927.24 | 4,498.27', 'Borrowings | 577.29 | 947.02 | 820.04 | 952.02', CR, 'Sales are seasonal, so do not multiply April to June profit by four to estimate the full year. Net worth is left out because the published figures do not match.'),
      kpis: lines('Measure | FY26', 'EBITDA margin | 14.47%', 'Profit margin | 4.56%', 'Return on net worth | 7.14%', 'EPS | ₹9.65', 'P/E | 28.2x', 'EBITDA margin uses revenue from operations. Profit margin uses total income.', VALUE(), 'Another source gives a diluted EPS of ₹11.06 using a different method.'),
      promoters: lines('Promoters | Nand Kishore Aggarwal, Ankur Aggarwal, Komal Aggarwal and Ankur Aggarwal KNK Family Trust', 'Promoter group before the IPO | 84.92%', 'Promoter group after the IPO | 75.84%'),
      strengths: list('It sells crop protection products and seeds.', 'It had 14,717 independent distributors on 30 June 2026.', 'Total income and profit rose in both FY25 and FY26.'),
      risks: list('Sales depend on the monsoon, pests and crop choices.', 'Borrowings were ₹952.02 crore on 30 June 2026.', 'New products need approval and can take years to launch.', 'Unsold seasonal stock can lose value. Read the legal proceedings section of the RHP too.'),
      sources: lines(CG('crystal-crop-protection-ipo/2813'), 'India Infoline | https://www.indiainfoline.com/news/ipo/crystal-crop-protection-ipo-dates-price-band-gmp-lot-size-and-financials', 'Kotak Neo | https://www.kotakneo.com/ipo/crystal-crop-protection-ltd-ipo/', 'Groww | https://groww.in/ipo/crystal-crop-protection-ipo'),
    },
  },
].map((d) => ({ ...d, fill: { ...d.fill, facts_checked: CHECKED } }));
