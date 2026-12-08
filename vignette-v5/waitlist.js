// Waitlist form. The endpoint is the form's data-endpoint attribute in index.html.
// It posts JSON {email, source}. Adjust the body here if the chosen tool wants another shape.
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
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email: email.value.trim(), source: 'vignette-landing' }),
    });
    if (!reply.ok) throw new Error(String(reply.status));
    form.reset();
    say('You are on the list. We will write when Vignette has a price and a ship date.', 'done');
  } catch {
    say('That did not go through. Check your connection and try again.', 'error');
  } finally {
    button.disabled = false;
  }
});
