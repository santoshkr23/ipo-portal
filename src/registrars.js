// IPO registrars. Links and search fields were checked on each registrar's own website on the date below.
// "checker: false" means the link goes to the registrar's main site because no clear public IPO checker was found.
export const REGISTRARS_CHECKED = '2026-11-29';

export const REGISTRARS = [
  { key: 'kfin', name: 'KFin Technologies (KFintech)', note: 'Formerly Karvy Fintech', match: /kfin|karvy/i, url: 'https://ipostatus.kfintech.com/', fields: ['PAN', 'Application number', 'Demat account'], guide: 'karvy-ipo-allotment-kfintech' },
  { key: 'mufg', name: 'MUFG Intime India', note: 'Formerly Link Intime', match: /mufg|link ?intime/i, url: 'https://in.mpms.mufg.com/Initial_Offer/public-issues.html', fields: ['PAN', 'Application number', 'DP/Client ID', 'Bank account number and IFSC'] },
  { key: 'bigshare', name: 'Bigshare Services', match: /big ?share/i, url: 'https://ipo.bigshareonline.com/IPO_Status.html', fields: ['PAN', 'Application number', 'Beneficiary ID'] },
  { key: 'cameo', name: 'Cameo Corporate Services', match: /cameo/i, url: 'https://ipo.cameoindia.com/', fields: ['PAN', 'Application number', 'DP ID and Client ID'], guide: 'cameo-ipo-allotment-status' },
  { key: 'skyline', name: 'Skyline Financial Services', match: /skyline/i, url: 'https://www.skylinerta.com/ipo.php', fields: ['Choose the company first, then follow the form'], guide: 'skyline-ipo-allotment-status' },
  { key: 'maashitla', name: 'Maashitla Securities', match: /maashitla/i, url: 'https://maashitla.com/allotment-status/public-issues', fields: ['PAN', 'Application number', 'DP ID and Client ID'] },
  { key: 'purva', name: 'Purva Sharegistry', match: /purva/i, url: 'https://www.purvashare.com/investor-service/ipo-query', fields: ['PAN', 'Application number'] },
  { key: 'mas', name: 'MAS Services', match: /\bmas services/i, url: 'https://www.masserv.com/opt.asp', fields: ['PAN', 'DP ID and Client ID'] },
  { key: 'integrated', name: 'Integrated Registry Management Services', match: /integrated registry/i, url: 'https://www.integratedregistry.in/', fields: ['See the registrar website'], checker: false },
];

export const findRegistrar = (name) => (name ? REGISTRARS.find((r) => r.match.test(name)) : undefined);
export const registrarForGuide = (slug) => REGISTRARS.find((r) => r.guide === slug);
