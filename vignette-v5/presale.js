// Founding pre-order. Every number and link the presale shows lives here, so the owner fills one object once the factory quote is in.
// checkout: a Webflow Ecommerce product URL or a Stripe Payment Link for that tier's deposit. Empty means the button charges nothing and says so.
// Deposit model (owner, 2026-12-08): the deposit holds the place and the tier price; the balance is charged when the set ships.
export const presale = {
  threshold: null,   // sets reserved before the production order is placed
  deadline: '',      // date the threshold must be met by, e.g. 'March 31, 2027'
  deposit: null,     // deposit per set in US dollars
  launchPrice: null, // full price after launch, US dollars
  tiers: [
    { name: 'Founding', sets: 50, discount: null, checkout: '' },
    { name: 'Early', sets: 150, discount: null, checkout: '' },
    { name: 'Standard', sets: null, discount: null, checkout: '' },
  ],
};

const later = 'After the quote';
const money = n => (n == null ? later : `$${n.toLocaleString('en-US')}`);
const tiersEl = document.getElementById('presale-tiers');
const status = document.getElementById('presale-status');

let start = 0;
// Before the factory quote (no checkout links yet), show the tiers as one quiet list and send people to the waitlist,
// instead of three cards of placeholder values (owner, 2026-12-15).
const priced = presale.tiers.some(t => t.checkout);
if (!priced) {
  document.getElementById('presale').classList.add('unpriced');
  const rows = presale.tiers.map(t => {
    const range = t.sets ? `Sets ${start + 1} to ${(start += t.sets)}` : 'After the early sets';
    return `<li><b>${t.name}</b><span>${range}</span></li>`;
  }).join('');
  tiersEl.innerHTML = `<ol class="tier-list" aria-label="Pre-order tiers">${rows}</ol><p class="tier-note">Prices, discounts and the deposit post when the factory quotes are in. Leave your email below and you hear first. Nothing is charged before then.</p>`;
} else
tiersEl.innerHTML = presale.tiers.map(t => {
  const range = t.sets ? `Sets ${start + 1} to ${(start += t.sets)}` : 'After the early sets';
  const price = t.discount != null && presale.launchPrice != null ? money(Math.round(presale.launchPrice * (1 - t.discount / 100))) : later;
  const open = Boolean(t.checkout);
  return `<article class="tier"><p class="count">${range}</p><h3>${t.name}</h3><dl>
<div><dt>Discount</dt><dd>${t.discount == null ? later : `${t.discount}% off launch`}</dd></div>
<div><dt>Your price</dt><dd>${price}</dd></div>
<div><dt>Deposit today</dt><dd>${money(presale.deposit)}</dd></div></dl>
<a href="${open ? t.checkout : '#presale'}" ${open ? '' : 'aria-disabled="true" data-closed'}>Reserve ${t.name.toLowerCase()} set</a></article>`;
}).join('');

tiersEl.addEventListener('click', event => {
  const link = event.target.closest('a[data-closed]');
  if (!link) return;
  event.preventDefault();
  status.textContent = 'Reservations open once the factory quote is in. Nothing was charged.';
});

const terms = [
  'Your deposit holds your place and your tier price.',
  presale.threshold
    ? `We place the production order once ${presale.threshold} sets are reserved. If we fall short by ${presale.deadline || 'the stated date'}, every deposit is refunded in full.`
    : 'We place the production order only once enough sets are reserved. If we fall short by the stated date, every deposit is refunded in full.',
  'Ask for a refund at any time before we charge the balance.',
  'We charge the balance when your set is ready to ship, and email you first.',
  'Reservations ship before any stock goes to other stores.',
];
document.getElementById('presale-terms').innerHTML = terms.map(t => `<li>${t}</li>`).join('');
