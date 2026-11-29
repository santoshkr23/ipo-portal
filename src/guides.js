// Starter guides. Each one is added once (see seed.js), then edited in Admin > Pages.
// Facts were checked against the linked sources on 29 Nov 2026.
// Only headings, paragraphs, lists, bold and links are used, so the visual editor keeps everything.
export const GUIDES_VERSION = '2026-11-29';

const a = (url, text) => `<a href="${url}">${text}</a>`;
const list = (tag, items) => `<${tag}>${items.map((i) => `<li>${i}</li>`).join('')}</${tag}>`;
const ul = (...items) => list('ul', items);
const ol = (...items) => list('ol', items);
const sources = (...items) => `<h2>Sources</h2>${ul(...items)}<p>Facts checked on 29 November 2026.</p>`;

const NOT_FOUND = ul(
  '<strong>The company is missing from the list:</strong> the result may not be out yet, or another registrar may be handling the IPO. Check the registrar’s name in the prospectus.',
  '<strong>No record found:</strong> check for typing mistakes, then try another ID if the form allows it. Use the PAN of the person who applied.',
  '<strong>The site is slow:</strong> registrar sites get busy on allotment day. Try again later, or use the exchange’s checker.',
  '<strong>You got no shares:</strong> your bank should release the blocked money. If it doesn’t, contact your bank or the registrar with your application number.',
);
const EXCHANGES = `<p>You can also try the ${a('https://www.bseindia.com/investors/appli_check.aspx', 'BSE application checker')} or the ${a('https://www.nseindia.com/invest/check-trades-bids-verify-ipo-bids', 'NSE bid and allotment checker')}. Use the exchange where the IPO will list. If it’s listing on both, use the one your application went through.</p>`;
const SAFETY = '<p><strong>Stay safe:</strong> an allotment check never needs your UPI PIN, bank password or OTP. Type the web address yourself or use the official link on this page, not a link from a message.</p>';

export const GUIDES = [
  {
    slug: 'cameo-ipo-allotment-status',
    title: 'How to Check IPO Allotment Status on Cameo',
    meta_title: 'Cameo IPO Allotment Status: Official Link and Steps',
    meta_description: 'Check your IPO allotment on Cameo Corporate Services with your PAN, application number or DP ID. Includes the official link and fixes for common problems.',
    content: `<p>To check your allotment, open ${a('https://ipo.cameoindia.com/', 'Cameo’s official IPO page')} and choose one of its status links. Select your company, enter your PAN, application number or DP ID and Client ID, then complete the captcha. This only works for IPOs where <strong>Cameo Corporate Services</strong> is the registrar.</p>
<h2>What you need</h2>${ul('The company name', 'One of these: your PAN, application number, or DP ID and Client ID')}
<h2>Steps</h2>${ol(`Go to ${a('https://ipo.cameoindia.com/', 'ipo.cameoindia.com')}.`, 'Choose Link 1, Link 2 or Link 3. If one doesn’t open, try another.', 'Select your company from the list.', 'Choose the type of ID you want to use, then enter it.', 'Enter the captcha, submit the form and compare the shares allotted with the shares you applied for.')}
<h2>If it doesn’t work</h2>${NOT_FOUND}
<h2>Check on the exchange instead</h2>${EXCHANGES}
${SAFETY}
<p>Not sure which registrar is handling your IPO? Use our ${a('/ipo-registrars', 'list of IPO registrars')} or ${a('/ipo-allotment-status', 'recent IPO allotment dates')}.</p>
${sources(a('https://ipo.cameoindia.com/', 'Cameo IPO page'), a('https://ipostatus1.cameoindia.com/', 'Cameo allotment checker'))}`,
  },
  {
    slug: 'skyline-ipo-allotment-status',
    title: 'How to Check IPO Allotment Status on Skyline',
    meta_title: 'Skyline IPO Allotment Status: Official Link and Steps',
    meta_description: 'Check IPO allotment with Skyline Financial Services on its official website. See the steps, which details to keep ready and what to do if your result is missing.',
    content: `<p>To check your allotment, open ${a('https://www.skylinerta.com/ipo.php', 'Skyline’s official IPO page')}, select your company and click <strong>Search</strong>. Then enter the details the form asks for. This only works for IPOs where <strong>Skyline Financial Services</strong> is the registrar. Many of these are SME IPOs.</p>
<h2>What you need</h2><p>Skyline asks for your details after you choose a company. Keep these ready:</p>${ul('Your PAN', 'Your application number', 'Your DP ID and Client ID')}
<h2>Steps</h2>${ol(`Go to ${a('https://www.skylinerta.com/ipo.php', 'skylinerta.com/ipo.php')}.`, 'Under <strong>Check Application Status</strong>, select your company.', 'Click <strong>Search</strong>.', 'Enter the details the form asks for and submit it.', 'Compare the shares allotted with the shares you applied for.')}
<h2>If it doesn’t work</h2>${NOT_FOUND}
<h2>Check on the exchange instead</h2><p>SME IPOs usually list on only one exchange, so check whether yours is listing on NSE Emerge or BSE SME.</p>${EXCHANGES}
${SAFETY}
<p>See also: ${a('/ipo-registrars', 'all IPO registrars')} and ${a('/sme-ipo-meaning', 'what is an SME IPO?')}</p>
${sources(a('https://www.skylinerta.com/ipo.php', 'Skyline IPO page'), a('https://hdfcsky.com/news/neetu-yoshi-ipo-allotment-status-heres-how-to-check-via-bse-and-skyline-financial', 'HDFC Sky: a past Skyline allotment'))}`,
  },
  {
    slug: 'karvy-ipo-allotment-kfintech',
    title: 'Karvy IPO Allotment Status: Check It on KFintech',
    meta_title: 'Karvy IPO Allotment Status: Use KFintech’s Official Link',
    meta_description: 'Karvy Fintech became KFin Technologies (KFintech) in 2019. Check IPO allotment on KFintech’s official page with your PAN, application number or demat account.',
    content: `<p>Karvy Fintech, which worked as an IPO registrar, changed its name to <strong>KFin Technologies</strong> (KFintech) on 5 December 2019. If KFintech is the registrar for your IPO, use its ${a('https://ipostatus.kfintech.com/', 'official allotment checker')}.</p>
<h2>Is KFintech the same as Karvy Stock Broking?</h2><p>No. This change was for Karvy Fintech, the registrar business. The KFintech checker shows IPO allotments, not old broker accounts.</p>
<h2>Steps</h2>${ol(`Go to ${a('https://ipostatus.kfintech.com/', 'ipostatus.kfintech.com')}.`, 'Select your IPO.', 'Choose <strong>Application No</strong>, <strong>Demat Account</strong> or <strong>PAN</strong>.', 'Enter the matching details and click <strong>Submit</strong>.')}
<h2>If it doesn’t work</h2>${NOT_FOUND}
<h2>Check on the exchange instead</h2>${EXCHANGES}
${SAFETY}
<p>For other registrars, including MUFG Intime (formerly Link Intime) and Bigshare, see our ${a('/ipo-registrars', 'list of IPO registrars')}.</p>
${sources(a('https://ipostatus.kfintech.com/', 'KFintech allotment checker'), a('https://business-standard.com/article/companies/karvy-fintech-renames-itself-appoints-m-v-nair-as-non-executive-chairman-119120200943_1.html', 'Business Standard: Karvy Fintech’s new name'), a('https://trendlyne.com/posts/2160115/mahindra-mahindra-ltd-500520-change-of-name-of-karvy-fintech-private-limited-share-transfer-agent-of-the-company-to-kfin-technologies-private-limited', 'Mahindra & Mahindra notice about the name change'))}`,
  },
  {
    slug: 'kostak-rate-meaning',
    title: 'What Is the Kostak Rate in an IPO?',
    meta_title: 'Kostak Rate Meaning: Example, Risks and Kostak vs GMP',
    meta_description: 'The Kostak rate is the unofficial price of an IPO application, whether or not shares are allotted. See a simple example, the risks, and how it differs from GMP.',
    content: `<p>The <strong>Kostak rate</strong> is a fixed amount a grey-market buyer agrees to pay for an entire IPO application, <strong>whether or not it gets shares</strong>. It’s an unofficial deal and isn’t set by NSE, BSE or SEBI.</p>
<h2>Simple example</h2><p>Suppose you apply for an IPO worth ₹15,000 and someone offers a Kostak rate of ₹500.</p>${ul('<strong>If you get no shares:</strong> the deal says the buyer pays you ₹500.', '<strong>If you get shares:</strong> the buyer still owes you ₹500, and the profit or loss on the shares goes to them under the deal.')}
<p>These numbers are only an example. The shares, the money and any tax are still in your name. If the other person doesn’t pay, you may have little protection.</p>
<h2>Kostak, Subject to Sauda and GMP</h2>${ul('<strong>Kostak rate:</strong> a fixed amount for the whole application, whether or not it gets shares.', '<strong>Subject to Sauda:</strong> an amount for the application that applies only if it gets shares.', '<strong>GMP (grey market premium):</strong> the unofficial premium for each share. For example, if the issue price is ₹100 and GMP is ₹10, the grey market suggests a price of ₹110. It doesn’t predict the actual listing price.')}
<h2>Main risks</h2>${ul('These deals happen outside the exchanges and aren’t regulated, so you may not be able to recover your money.', 'Rates can change quickly, and different people may quote different rates.', 'The price can fall after listing, and either side may refuse to honour the deal.', 'A deal linked to your application could cause legal or tax problems. Get professional advice.')}
<p>This page explains the term. It doesn’t encourage grey-market trading. For GMP figures, see ${a('/ipo-gmp', 'IPO GMP')} or ${a('/sme-ipo-gmp', 'SME IPO GMP')}.</p>
${sources(a('https://www.chittorgarh.com/faq_pg/what-is-kostak-rates-ipo-grey-market/4621/', 'Chittorgarh: Kostak rates'), a('https://www.ipomarket.in/news/what-is-kostak-rate-in-ipo-grey-market', 'IPOMarket: Kostak rate'), a('https://shoonya.com/blog/what-are-kostak-rates-in-ipo-grey-market/', 'Shoonya: Kostak rates'))}`,
  },
  {
    slug: 'ipo-timing',
    title: 'IPO Timing: What Time Can You Apply on the Last Day?',
    meta_title: 'IPO Timing: Last-Day Cut-Off and UPI Mandate Deadline',
    meta_description: 'IPO cut-off times vary by bank, broker and investor type. See Zerodha’s window, the usual 5 PM UPI mandate deadline and how to avoid missing the last day.',
    content: `<p>There’s <strong>no single cut-off time for everyone</strong>. On the last day, it depends on your bank or broker, how you apply and your investor type. UPI mandates usually need approval by <strong>5:00 PM</strong>, but your bank or broker may stop taking applications much earlier. Check its time for your IPO.</p>
<h2>Who sets the time?</h2>${ul('<strong>The IPO:</strong> the prospectus gives the bidding dates and official closing times. These can change.', '<strong>Your broker:</strong> it may stop taking applications before the official closing time.', '<strong>Your bank:</strong> for ASBA applications through a bank, each bank sets its own time. Chittorgarh’s July 2026 list shows last-day times for retail investors from about 2:00 PM to 4:45 PM.', '<strong>Your UPI app:</strong> approving the mandate is a separate step, and your application isn’t complete without it.')}
<h2>Example: Zerodha</h2><p>Zerodha’s support page gives these times:</p>${ul('Orders are accepted from 10:00 AM to 4:45 PM on trading days.', 'On the last day, orders after 3:00 PM are processed on a best-effort basis, so they might not go through.', 'The window for high net worth investors (HNIs) closes at 4:00 PM on the last day.', 'UPI mandates must be accepted by 5:00 PM on the last day.')}
<p>These times apply to Zerodha only. Other brokers and banks can have different times.</p>
<h2>How to avoid missing the deadline</h2>${ol('Apply at least one day before the IPO closes.', 'Approve the UPI mandate as soon as it arrives. Check the amount and who is asking for it first.', 'Make sure the money is in your account and the amount is blocked.', 'Check that your application appears in your broker or bank app. If the mandate doesn’t arrive, contact them before the cut-off.')}
<h2>What happens after the IPO closes?</h2><p>For main IPOs, shares normally list three working days after the IPO closes. This is called <strong>T+3</strong>. Check the dates for each issue on our ${a('/ipo-calendar', 'IPO calendar')}, then check your ${a('/ipo-allotment-status', 'allotment status')}.</p>
${sources(a('https://support.zerodha.com/category/trading-and-markets/ipo/ipo-application/articles/ipo-order-window', 'Zerodha: IPO order window'), a('https://dhan.co/support/portfolio-and-investments/ipo/by-when-can-i-approve-the-upi-mandate-request/', 'Dhan: UPI mandate deadline'), a('https://www.chittorgarh.com/article/ipo-bidding-time-limit-last-day/357/', 'Chittorgarh: last-day cut-off times'), a('https://aliceblueonline.com/blog/sebi-t3-ipo-rule-allotment-refund-listing-guide', 'Alice Blue: T+3 listing'))}`,
  },
  {
    slug: 'sme-ipo-meaning',
    title: 'What Is an SME IPO?',
    meta_title: 'SME IPO Meaning: Minimum Investment, Rules and Risks',
    meta_description: 'An SME IPO lists a smaller company on NSE Emerge or BSE SME. See the two-lot minimum, SEBI’s proposed changes, key risks, and how SME and mainboard IPOs differ.',
    content: `<p>An <strong>SME IPO</strong> is when a small or medium-sized company sells shares to the public and lists on <strong>NSE Emerge</strong> or <strong>BSE SME</strong>. These IPOs usually need a larger minimum investment than mainboard IPOs. The shares can also be harder to sell after listing.</p>
<h2>How much do you need to apply?</h2><p>For SME IPOs, NSE rules say individual investors must apply for <strong>two lots worth more than ₹2 lakh in total</strong>. This has applied since 1 July 2025.</p>
<p><strong>Example:</strong> if one lot is 800 shares and the price is ₹180, one lot costs ₹1,44,000. Two lots cost <strong>₹2,88,000</strong>.</p>
<p><strong>This rule may change.</strong> On 14 October 2026, SEBI proposed a minimum of four lots, with each lot worth at least ₹25,000. That would make the minimum ₹1 lakh. As of 29 November 2026, we hadn’t found a final decision, so check the prospectus for your IPO.</p>
<h2>How is it different from a mainboard IPO?</h2>${ul('<strong>Company size:</strong> under current rules, an SME company’s paid-up capital after the issue can’t be more than ₹25 crore. SEBI has proposed using market value instead.', '<strong>Where it lists:</strong> SME shares trade on NSE Emerge or BSE SME. Mainboard shares list on the main NSE or BSE platform, or both.', '<strong>How it trades:</strong> SME shares usually trade in lots, so you may not be able to sell just one share.', '<strong>Market maker:</strong> a market maker must offer buy and sell prices for a set time after listing. This doesn’t guarantee your price or profit.')}
<h2>Risks to check first</h2>${ul('There may be few buyers when you want to sell.', 'The price can move sharply when few shares are traded.', 'The company may have a short track record, or depend on a few customers.', 'GMP is unofficial and doesn’t predict the listing price.')}
<h2>Before you apply</h2>${ol('Read the risk factors, customer details, debts and planned use of the money in the prospectus.', 'Work out the cost of at least two lots, not one.', 'Check the dates, registrar and exchange.', 'Think about whether you could hold the shares if there are no buyers.')}
<p>See ${a('/sme-ipo', 'current SME IPOs')}, ${a('/sme-ipo-gmp', 'SME IPO GMP')} and ${a('/drhp-vs-rhp', 'how to read a DRHP or RHP')}.</p>
${sources(a('https://nsearchives.nseindia.com/content/circulars/IPO68604.pdf', 'NSE circular: SME IPO changes'), a('https://groww.in/blog/nse-and-bse-issue-new-rules-for-sme-ipos', 'Groww: rules from 1 July 2025'), a('https://www.business-standard.com/amp/markets/news/sebi-proposes-market-cap-based-sme-listing-norms-lower-application-size-126101400870_1.html', 'Business Standard: SEBI’s October 2026 proposal'), a('https://www.kotakneo.com/investing-guide/ipos/sme-ipo/', 'Kotak Neo: SME IPOs'), a('https://www.chittorgarh.com/keyword/sme-ipo-process/50/', 'Chittorgarh: introduction to SME IPOs'))}`,
  },
  {
    slug: 'drhp-vs-rhp',
    title: 'DRHP vs RHP: What They Mean and How to Read Them',
    meta_title: 'DRHP vs RHP: Differences and What to Check in an IPO',
    meta_description: 'A DRHP is the draft IPO document. The RHP comes later and adds key issue details. See the differences and which sections to read before you apply.',
    content: `<p>A <strong>DRHP</strong> (Draft Red Herring Prospectus) is the first draft of an IPO document. An <strong>RHP</strong> (Red Herring Prospectus) comes later, with updated details of the issue. Read the latest RHP before you apply, because the numbers may have changed since the DRHP.</p>
<h2>The three main documents</h2>${ul('<strong>DRHP:</strong> covers the business, accounts and risks before the IPO price is set. Mainboard companies file it with SEBI for review. The exchange reviews SME IPO documents.', '<strong>RHP:</strong> the updated version used for the offer. It has more details of the issue, but not the final issue price. The price band may be announced separately.', '<strong>Prospectus:</strong> the final document, with the issue price and number of shares.')}
<p>SEBI’s review <strong>doesn’t mean it recommends the IPO</strong>, and filing a DRHP doesn’t guarantee that the IPO will open.</p>
<h2>What to read first</h2>${ol('<strong>Risk factors:</strong> look for major customers, debts, court cases and dependence on one product.', '<strong>Objects of the issue:</strong> see how the company will use the money. Money from an offer for sale goes to the selling shareholders, not the company.', '<strong>Financial information:</strong> compare revenue, profit, debt and cash flow over several years.', '<strong>Basis for issue price:</strong> compare the valuation with similar listed companies.', '<strong>Promoters and litigation:</strong> check who controls the company and any important cases.', '<strong>Issue details:</strong> confirm the dates, lot size and registrar.')}
<h2>A quick way to find problems</h2><p>Search the PDF for words such as “customer”, “borrowings”, “related party”, “negative cash flow” and “litigation”. Read the pages around each result, because a search can miss important details.</p>
<h2>Where to find them</h2><p>Look on the SEBI, NSE, BSE, company or lead manager website. Check the company name and date to make sure you have the latest version. Our ${a('/ipo', 'IPO pages')} include DRHP and RHP links when we have them.</p>
${sources(a('https://www.nism.ac.in/2024/01/understanding-drhp-rhp-and-prospectus/', 'NISM: DRHP, RHP and prospectus'), a('https://groww.in/blog/draft-red-herring-prospectus', 'Groww: what is a DRHP?'), a('https://upstox.com/learning-center/ipo/what-are-drhp-and-rhp-in-ipo/article-532/', 'Upstox: DRHP and RHP'), a('https://www.chittorgarh.com/keyword/sme-ipo-process/50/', 'Chittorgarh: SME IPO process'))}`,
  },
  {
    slug: 'book-building-ipo-types',
    title: 'Book Building and Types of IPO Explained',
    meta_title: 'Book Building in IPOs: Simple Example and IPO Types',
    meta_description: 'See how bids set the issue price in a book-built IPO, with a simple example. Learn about price bands, cut-off bids and fixed-price IPOs.',
    content: `<p>In a <strong>book-built IPO</strong>, investors bid within a price band, and the bids help set the final price. In a <strong>fixed-price IPO</strong>, you know the price before you apply.</p>
<h2>Simple book-building example</h2><p>Suppose a company offers 100 shares with a price band of ₹95 to ₹100. It receives these bids:</p>${ul('40 shares at ₹100', '35 shares at ₹98', '50 shares at ₹96')}
<p>There are bids for 75 shares at ₹98 or more, so not all 100 shares would be sold. At ₹96 or more, there are bids for 125 shares. In this example, <strong>₹96</strong> is the highest of these bid prices that covers all 100 shares. Bids below the final price aren’t eligible for shares.</p>
<p>Real IPOs are more complex. They have separate investor categories and allotment rules. The company and its lead managers decide the final price. If there are more bids than shares, you may get fewer shares or none.</p>
<h2>Important terms</h2>${ul('<strong>Floor price:</strong> the lowest price in the band.', '<strong>Cap price:</strong> the highest price in the band. It can’t be more than 120% of the floor price.', '<strong>Cut-off price:</strong> where available, choosing “cut-off” means you agree to pay the final issue price. The higher band price is usually used to block your money. Any extra is released.', '<strong>Bidding period:</strong> normally at least three working days. Offer documents generally give a maximum of ten working days, including extensions.')}
<h2>Types of IPO</h2><h3>By how the price is set</h3>${ul('<strong>Book-built issue:</strong> investors bid within a price band.', '<strong>Fixed-price issue:</strong> the price is set before investors apply.')}
<h3>By who gets the money</h3>${ul('<strong>Fresh issue:</strong> the company creates new shares and receives the money.', '<strong>Offer for sale (OFS):</strong> existing shareholders sell their shares and receive the money.', '<strong>Fresh issue and OFS:</strong> the IPO includes both.')}
<h3>By where the shares list</h3>${ul('<strong>Mainboard IPO:</strong> the shares list on the main NSE or BSE platform, or both.', `<strong>SME IPO:</strong> the shares list on NSE Emerge or BSE SME. Read our ${a('/sme-ipo-meaning', 'SME IPO guide')}.`)}
<p>To find these details in an offer document, read ${a('/drhp-vs-rhp', 'DRHP vs RHP')}.</p>
${sources(a('https://www.nseindia.com/static/products-services/initial-public-offerings-faqs', 'NSE: IPO FAQs'), a('https://www.sebi.gov.in/sebi_data/meetingfiles/jan-2022/1642414722087_1.pdf', 'SEBI: board paper on price bands and book building'), a('https://www.citigroup.com/rcs/citigpa/storage/public/India/regulatory-disclosures/General_Informational_Document.pdf', 'General Information Document for public issues'), a('https://groww.in/blog/book-building-process', 'Groww: book building'))}`,
  },
  {
    slug: 'ipo-glossary',
    title: 'IPO Terms Explained: A Simple Glossary',
    meta_title: 'IPO Glossary: Underwriter, OFS, ASBA, QIB and More',
    meta_description: 'Simple meanings of common IPO terms, including underwriter, OFS, ASBA, QIB, NII, lock-in, GMP, public issue, private placement and preference shares.',
    content: `<p>Use this page to look up common IPO terms. For an actual IPO, check the prospectus, as the rules can differ.</p>
<h2>Applying for an IPO</h2>${ul('<strong>ASBA:</strong> your bank blocks the application money but doesn’t debit it unless you get shares.', '<strong>UPI mandate:</strong> your approval to block the money through UPI.', '<strong>Lot size:</strong> the number of shares in one lot. An SME IPO may need more than one lot.', '<strong>Cut-off price:</strong> where available, an option to accept the final issue price.', '<strong>IPO discount:</strong> a lower price for an eligible group, such as employees or policyholders, if the IPO offers one.')}
<h2>Types of shares and offers</h2>${ul('<strong>Public issue or public offering:</strong> shares or other securities offered to the public. An IPO is a company’s first public offering of shares.', '<strong>Private placement or private offering:</strong> securities offered to a selected group, not the general public.', '<strong>Fresh issue:</strong> new shares sold to raise money for the company.', '<strong>Offer for sale (OFS):</strong> shares sold by existing shareholders, who receive the money.', '<strong>Non-cumulative preference shares:</strong> if a dividend isn’t paid on these preference shares, it doesn’t carry forward to later years. These are different from the ordinary equity shares usually sold in an IPO.')}
<h2>Types of investor</h2>${ul('<strong>QIB:</strong> a qualified institutional buyer, such as a mutual fund or insurance company that meets the rules.', '<strong>NII:</strong> a non-institutional investor. In mainboard IPOs, this includes people who apply for more than the retail limit.', '<strong>Anchor investor:</strong> a qualified institutional investor that gets shares before the IPO opens to the public.')}
<h2>Companies that help with an IPO</h2>${ul('<strong>Lead manager:</strong> a merchant bank that helps prepare and manage the IPO.', '<strong>IPO underwriter:</strong> a firm that supports the sale of the IPO. Depending on its agreement, it may have to buy shares that aren’t sold. This doesn’t mean the IPO is a good investment.', `<strong>Registrar:</strong> handles applications, allotments and refund records. See our ${a('/ipo-registrars', 'list of registrars')}.`)}
<h2>Price, allotment and listing</h2>${ul('<strong>IPO valuation:</strong> the value of the company based on its issue price. Multiplying the price by the total number of shares after the IPO gives its market value.', '<strong>Oversubscribed:</strong> investors applied for more shares than were available.', '<strong>Allotment:</strong> the process that decides who gets shares and how many.', `<strong>GMP:</strong> an unofficial grey-market premium. Read about ${a('/kostak-rate-meaning', 'Kostak rates and GMP')}.`, '<strong>Listing price:</strong> the price when the shares first start trading. It can be above or below the issue price.', '<strong>Post-IPO equity:</strong> shares in the company after the IPO, or each owner’s percentage after the new shares are included.', '<strong>Lock-in:</strong> a period when certain shareholders can’t sell some or all of their shares.')}
<p>Learn more: ${a('/drhp-vs-rhp', 'DRHP vs RHP')}, ${a('/book-building-ipo-types', 'book building')} and ${a('/ipo-timing', 'IPO timing')}.</p>
${sources(a('https://www.nseindia.com/static/products-services/initial-public-offerings-faqs', 'NSE: IPO FAQs'), a('https://www.kotakneo.com/investing-guide/ipos/role-of-underwriter-in-ipos', 'Kotak Neo: IPO underwriters'), a('https://anandrathi.com/ar-finshala/ipo/underwriters-role-in-ipo-process', 'Anand Rathi: the underwriter’s role'))}`,
  },
  {
    slug: 'largest-ipos-in-india',
    title: 'Largest IPOs in India by Issue Size',
    meta_title: 'Largest IPOs in India: Jio, Hyundai, NSE, LIC and More',
    meta_description: 'See India’s largest IPOs by issue size, including Jio Platforms, Hyundai Motor India, NSE, LIC and Paytm. Includes listing dates, prices and sources.',
    content: `<p><strong>Jio Platforms</strong> had India’s largest IPO by issue size in the reports we checked, at about ₹30,213 crore. It listed on 28 October 2026. Hyundai Motor India was second, at about ₹27,859 crore.</p>
<h2>India’s 8 largest IPOs</h2><p>The sizes are in crore rupees and aren’t adjusted for inflation.</p>${ol('<strong>Jio Platforms:</strong> about ₹30,213 crore. Listed 28 October 2026. Issue price ₹1,119, opening price ₹1,358.', '<strong>Hyundai Motor India:</strong> about ₹27,859 crore. Listed 22 October 2024. Issue price ₹1,960, NSE opening price ₹1,934.', '<strong>National Stock Exchange (NSE):</strong> about ₹22,562 crore. Listed on BSE on 24 September 2026. Issue price ₹1,785, opening price ₹1,800.', '<strong>LIC:</strong> about ₹20,557 crore. Listed 17 May 2022. Issue price ₹949, NSE opening price ₹872.', '<strong>Paytm (One 97 Communications):</strong> about ₹18,300 crore. Listed 18 November 2021. Issue price ₹2,150, NSE opening price ₹1,950.', '<strong>Tata Capital:</strong> about ₹15,512 crore. Listed 13 October 2025. Issue price ₹326, NSE opening price ₹330.', '<strong>Coal India:</strong> about ₹15,199 crore. Listed 4 November 2010. Issue price ₹245, NSE opening price ₹291.', '<strong>HDB Financial Services:</strong> about ₹12,500 crore. Listed 2 July 2025. Issue price ₹740.')}
<h2>Why is this a top 8, not a top 10?</h2><p>The next three IPOs are very close in size: LG Electronics India (about ₹11,600 crore), Reliance Power (about ₹11,563 crore) and Swiggy (about ₹11,327 crore). Reports give slightly different sizes for LG, and some lists leave out Reliance Power. We stopped where the order was clear.</p>
<p>Reports also differ on some sizes above. They give ₹30,188 to ₹30,213 crore for Jio and ₹22,562 to ₹22,652 crore for NSE. These differences don’t change the order.</p>
<h2>Does a bigger IPO mean bigger gains?</h2><p>No. On their first day of trading, Jio and Coal India opened above their issue prices. Hyundai, LIC and Paytm opened below theirs. An IPO’s size doesn’t tell you whether it’s a good investment.</p>
<p>See ${a('/ipo-listing-today', 'recent IPO listings')} for newer IPOs.</p>
${sources(a('https://hdfcsky.com/news/jio-platforms-listing-revisiting-the-debut-performance-of-10-major-indian-ipos', 'HDFC Sky: how major IPOs performed on listing day'), a('https://hdfcsky.com/news/jio-platforms-shares-debut-at-rs-1358-on-nse-and-bse-against-rs-1119-issue-price', 'HDFC Sky: Jio listing'), a('https://ipocentral.in/all-time-biggest-ipos-in-india-glance/', 'IPO Central: India’s largest IPOs'), a('https://ipocentral.in/biggest-ipos-of-2026/', 'IPO Central: largest IPOs of 2026'), a('https://www.sahi.com/blogs/largest-ipos-in-indian-stock-market-history', 'Sahi: largest IPOs before Jio and NSE listed'))}`,
  },

  // ---- Language drafts: not public until a fluent speaker has checked them ----
  {
    slug: 'ipo-meaning-in-marathi', lang: 'mr', status: 'draft',
    title: 'आयपीओ म्हणजे काय?',
    meta_title: 'IPO Meaning in Marathi: आयपीओ म्हणजे काय?',
    meta_description: 'आयपीओ म्हणजे काय, तो कसा काम करतो, अर्ज कसा करायचा आणि कोणते धोके आहेत, हे सोप्या मराठीत जाणून घ्या.',
    content: `<p><strong>आयपीओ (IPO)</strong> म्हणजे <strong>इनिशियल पब्लिक ऑफरिंग</strong>. एखादी कंपनी पहिल्यांदा सर्वसामान्य लोकांना शेअर्स विकते, त्याला आयपीओ म्हणतात. त्यानंतर कंपनीचे शेअर्स NSE किंवा BSE वर खरेदी-विक्रीसाठी उपलब्ध होतात.</p>
<h2>सोपे उदाहरण</h2><p>समजा, एका लॉटमध्ये 100 शेअर्स आहेत आणि एका शेअरची किंमत ₹140 आहे. एका लॉटसाठी अर्जाची रक्कम 100 × ₹140 = <strong>₹14,000</strong> असेल. अर्ज केला म्हणजे शेअर्स मिळतीलच असे नाही.</p>
<h2>पैसे कोणाला मिळतात?</h2>${ul('<strong>फ्रेश इश्यू:</strong> कंपनी नवीन शेअर्स विकते आणि पैसे कंपनीला मिळतात.', '<strong>ऑफर फॉर सेल (OFS):</strong> सध्याचे शेअरधारक आपले शेअर्स विकतात आणि पैसे त्यांना मिळतात.')}
<h2>अर्ज कसा करायचा?</h2>${ol('डिमॅट खाते, पॅन आणि बँक खाते तयार ठेवा.', 'आयपीओच्या तारखा, किंमत आणि लॉट साइज तपासा.', 'ब्रोकर किंवा बँकेमार्फत अर्ज करा.', 'UPI वापरत असाल, तर वेळेत मँडेट मंजूर करा.', 'अलॉटमेंटची स्थिती तपासा.')}
<h2>मुख्य धोके</h2><p>लिस्टिंगनंतर शेअरची किंमत आयपीओच्या किमतीपेक्षा कमी होऊ शकते. GMP अधिकृत नसतो आणि तो नफ्याची हमी देत नाही. अर्ज करण्यापूर्वी RHP वाचा.</p>
<p>${a('/ipo', 'सध्याचे आयपीओ')} आणि ${a('/ipo-allotment-status', 'अलॉटमेंट स्थिती')} पाहा.</p>`,
  },
  {
    slug: 'ipo-meaning-in-tamil', lang: 'ta', status: 'draft',
    title: 'ஐபிஓ என்றால் என்ன?',
    meta_title: 'IPO Meaning in Tamil: ஐபிஓ என்றால் என்ன?',
    meta_description: 'ஐபிஓ என்றால் என்ன, அது எப்படி செயல்படுகிறது, எப்படி விண்ணப்பிப்பது, அதன் அபாயங்கள் என்ன என்பதை எளிய தமிழில் அறியுங்கள்.',
    content: `<p><strong>ஐபிஓ (IPO)</strong> என்பது <strong>Initial Public Offering</strong> என்பதன் சுருக்கம். ஒரு நிறுவனம் முதல் முறையாகப் பொதுமக்களுக்குத் தன் பங்குகளை விற்பதே ஐபிஓ. அதன் பிறகு, அந்தப் பங்குகளை NSE அல்லது BSE-இல் வாங்கவும் விற்கவும் முடியும்.</p>
<h2>எளிய உதாரணம்</h2><p>ஒரு லாட்டில் 100 பங்குகள் இருப்பதாகவும், ஒரு பங்கின் விலை ₹140 என்றும் வைத்துக்கொள்வோம். ஒரு லாட்டுக்கான விண்ணப்பத் தொகை 100 × ₹140 = <strong>₹14,000</strong>. விண்ணப்பித்தால் பங்குகள் கட்டாயம் கிடைக்கும் என்று அர்த்தமில்லை.</p>
<h2>பணம் யாருக்குச் செல்கிறது?</h2>${ul('<strong>புதிய வெளியீடு (Fresh issue):</strong> நிறுவனம் புதிய பங்குகளை விற்கிறது. பணம் நிறுவனத்துக்குச் செல்கிறது.', '<strong>விற்பனைச் சலுகை (OFS):</strong> தற்போதைய பங்குதாரர்கள் தங்கள் பங்குகளை விற்கிறார்கள். பணம் அவர்களுக்குச் செல்கிறது.')}
<h2>எப்படி விண்ணப்பிப்பது?</h2>${ol('டிமேட் கணக்கு, பான் மற்றும் வங்கிக் கணக்கைத் தயாராக வைத்திருங்கள்.', 'ஐபிஓ தேதிகள், விலை மற்றும் லாட் அளவைச் சரிபாருங்கள்.', 'உங்கள் புரோக்கர் அல்லது வங்கி மூலம் விண்ணப்பியுங்கள்.', 'UPI பயன்படுத்தினால், உரிய நேரத்தில் மேண்டேட்டை அங்கீகரியுங்கள்.', 'பங்கு ஒதுக்கீட்டு நிலையைச் சரிபாருங்கள்.')}
<h2>முக்கிய அபாயங்கள்</h2><p>பட்டியலிடப்பட்ட பிறகு, பங்கின் விலை ஐபிஓ விலையை விடக் குறையலாம். GMP அதிகாரப்பூர்வமானது அல்ல; அது லாபத்துக்கு உத்தரவாதம் தராது. விண்ணப்பிக்கும் முன் RHP ஆவணத்தைப் படியுங்கள்.</p>
<p>${a('/ipo', 'தற்போதைய ஐபிஓக்கள்')} மற்றும் ${a('/ipo-allotment-status', 'ஒதுக்கீட்டு நிலை')} பக்கங்களைப் பாருங்கள்.</p>`,
  },
  {
    slug: 'ipo-meaning-in-telugu', lang: 'te', status: 'draft',
    title: 'ఐపీఓ అంటే ఏమిటి?',
    meta_title: 'IPO Meaning in Telugu: ఐపీఓ అంటే ఏమిటి?',
    meta_description: 'ఐపీఓ అంటే ఏమిటి, అది ఎలా పనిచేస్తుంది, ఎలా దరఖాస్తు చేయాలి, దాని రిస్కులు ఏమిటో సులభమైన తెలుగులో తెలుసుకోండి.',
    content: `<p><strong>ఐపీఓ (IPO)</strong> అంటే <strong>Initial Public Offering</strong>. ఒక కంపెనీ తన షేర్లను మొదటిసారి ప్రజలకు విక్రయించడాన్ని ఐపీఓ అంటారు. ఆ తర్వాత ఆ షేర్లను NSE లేదా BSEలో కొనవచ్చు, అమ్మవచ్చు.</p>
<h2>సులభమైన ఉదాహరణ</h2><p>ఒక లాట్‌లో 100 షేర్లు ఉన్నాయని, ఒక్కో షేర్ ధర ₹140 అని అనుకుందాం. ఒక లాట్‌కు దరఖాస్తు మొత్తం 100 × ₹140 = <strong>₹14,000</strong>. దరఖాస్తు చేసినంత మాత్రాన షేర్లు తప్పకుండా వస్తాయని కాదు.</p>
<h2>డబ్బు ఎవరికి వెళ్తుంది?</h2>${ul('<strong>ఫ్రెష్ ఇష్యూ:</strong> కంపెనీ కొత్త షేర్లను విక్రయిస్తుంది. డబ్బు కంపెనీకి వెళ్తుంది.', '<strong>ఆఫర్ ఫర్ సేల్ (OFS):</strong> ప్రస్తుత షేర్‌హోల్డర్లు తమ షేర్లను విక్రయిస్తారు. డబ్బు వారికి వెళ్తుంది.')}
<h2>ఎలా దరఖాస్తు చేయాలి?</h2>${ol('డీమ్యాట్ ఖాతా, పాన్, బ్యాంక్ ఖాతా సిద్ధంగా ఉంచుకోండి.', 'ఐపీఓ తేదీలు, ధర, లాట్ సైజ్ చూడండి.', 'మీ బ్రోకర్ లేదా బ్యాంక్ ద్వారా దరఖాస్తు చేయండి.', 'UPI ఉపయోగిస్తే, సమయానికి మాండేట్‌ను ఆమోదించండి.', 'షేర్ల కేటాయింపు స్థితిని చూడండి.')}
<h2>ముఖ్యమైన రిస్కులు</h2><p>లిస్టింగ్ తర్వాత షేర్ ధర ఐపీఓ ధర కంటే తగ్గవచ్చు. GMP అధికారికం కాదు, అది లాభానికి హామీ ఇవ్వదు. దరఖాస్తు చేసే ముందు RHP చదవండి.</p>
<p>${a('/ipo', 'ప్రస్తుత ఐపీఓలు')}, ${a('/ipo-allotment-status', 'కేటాయింపు స్థితి')} చూడండి.</p>`,
  },
];
