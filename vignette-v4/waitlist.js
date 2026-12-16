// Waitlist form. Posts to the Supabase function public.join_waitlist (project otto-gatherings).
// The form's data-endpoint is the RPC URL and data-key the publishable key (safe in a browser:
// the key can only call that function, which stores the email and never returns rows).
// Export the list later from the Supabase dashboard: SQL editor, `select * from waitlist.signups`, Download CSV.
const form = document.getElementById('waitlist');
const status = document.getElementById('waitlist-status');
const email = document.getElementById('waitlist-email');
const button = form.querySelector('button');

function say(text, state) {
  status.textContent = text;
  status.dataset.state = state;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (form.company.value) return;
  if (!email.checkValidity()) {
    email.setAttribute('aria-invalid', 'true');
    say('Enter an email address like name@example.com.', 'error');
    email.focus();
    return;
  }
  email.removeAttribute('aria-invalid');
  const endpoint = form.dataset.endpoint;
  if (!endpoint) {
    say('Signups are not connected yet. Nothing was sent.', 'error');
    return;
  }
  button.disabled = true;
  say('Sending…', 'busy');
  try {
    const reply = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', apikey: form.dataset.key || '' },
      body: JSON.stringify({ p_email: email.value.trim(), p_source: 'vignette-landing' }),
    });
    if (!reply.ok) {
      const detail = await reply.text().catch(() => '');
      if (/too many/i.test(detail)) { say('Too many tries from here. Wait ten minutes and try again.', 'error'); return; }
      if (/invalid email/i.test(detail)) { email.setAttribute('aria-invalid', 'true'); say('Enter an email address like name@example.com.', 'error'); return; }
      throw new Error(String(reply.status));
    }
    form.reset();
    say('You are on the list. We will write when Vignette has a price and a ship date.', 'done');
  } catch {
    say('That did not go through. Check your connection and try again.', 'error');
  } finally {
    button.disabled = false;
  }
});
