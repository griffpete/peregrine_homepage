const form = document.getElementById('contact-form');
const formStatus = document.getElementById('contact-status');
const sendButton = form.querySelector('[type="submit"]');

function showStatus(html, isError) {
  formStatus.innerHTML = html;
  formStatus.classList.toggle('is-error', isError);
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  sendButton.disabled = true;
  sendButton.textContent = 'Sending…';
  showStatus('', false);

  try {
    const response = await fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) throw new Error(response.status);
    form.reset();
    showStatus('Thanks, I got it. I’ll get back to you soon.', false);
  } catch {
    showStatus('That didn’t send. Please email me at <a href="mailto:griffin@peregrine.dev">griffin@peregrine.dev</a> instead.', true);
  }

  sendButton.disabled = false;
  sendButton.textContent = 'Send message';
});
