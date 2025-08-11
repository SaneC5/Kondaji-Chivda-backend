document
  .getElementById('contactForm')
  .addEventListener('submit', async function(e) {
    e.preventDefault();
    const form = e.target;
    const btn  = form.querySelector('button[type="submit"]');
    
    // 1) Check login
    const user = await fetch('/api/user').then(r => r.json());
    if (!user) {
      return window.location.replace('/auth/google?prompt=select_account');
    }

    // 2) Serialize
    const data = new URLSearchParams(new FormData(form));

    // 3) Disable + feedback
    btn.disabled = true;
    const orig = btn.innerHTML;
    btn.innerText = 'Sending…';

    // 4) Send
    try {
      const res  = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: data.toString()
      });
      const json = await res.json();

      if (res.ok && json.success) {
        // on success: swap to “Submitted”
        btn.innerText = 'Thank you for reaching out! We will get back to you soon.';
        form.reset();
      } else {
        // on error: just alert the message
        alert(json.error || 'Submission failed.');
        btn.innerHTML = orig;
      }
    } catch (err) {
      console.error(err);
      alert('Network error.');
      btn.innerHTML = orig;
    }

    // 5) restore after 3s
    setTimeout(() => {
      btn.disabled = false;
      btn.innerHTML = orig;
    }, 7000);
  });
