document
  .getElementById('distributorForm')
  .addEventListener('submit', async function(e) {
    e.preventDefault();

    // 1) Check login
    const user = await fetch('/api/user').then(r => r.json());
    if (!user) {
      // Show login required message with SweetAlert
      const result = await Swal.fire({
        title: 'Login Required',
        text: 'You need to be logged in to submit a distributor application.',
        icon: 'info',
        showCancelButton: true,
        confirmButtonColor: '#3498db',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'Login Now',
        cancelButtonText: 'Cancel'
      });

      if (result.isConfirmed) {
        window.location.href = '/auth/google';
      }
      return;
    }

    // 2) Gather form data
    const form = e.target;
    const submitButton = form.querySelector('button[type="submit"]');
    const span = submitButton.querySelector('span'); // 👈 Only target the span
    const originalText = span.textContent;

    // Show loading state
    span.textContent = 'Submitting...';
    submitButton.disabled = true;

    const payload = {
      uid: user.uid, 
      full_name: form['full-name'].value,
      email:     form['email'].value,
      phone_number: form['phone-number'].value,
      company_name: form['company-name'].value,
      business_type: form['business-type'].value,
      business_address: form['business-address'].value,
      experience: form['experience'].value,
      currently_distributing: form['current-distribution'].value,
      additional_info: form['additional-info'].value
    };

    try {
      // 3) Submit to backend
      const res = await fetch('/api/distributors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        // Success: Reset form and show success message
        form.reset();
        span.textContent = 'Thanks! Our team will reach out shortly';

        // Show success SweetAlert
        Swal.fire({
          icon: 'success',
          title: 'Application Submitted!',
          text: 'Thank you for your interest in becoming a distributor. Our team will review your application and reach out to you shortly.',
          confirmButtonColor: '#28a745',
          timer: 5000,
          timerProgressBar: true
        });

        // Restore button text after 8 seconds
        setTimeout(() => {
          span.textContent = originalText;
          submitButton.disabled = false;
        }, 8000);

      } else {
        // Handle server errors
        const err = await res.json();
        
        // Restore button state
        span.textContent = originalText;
        submitButton.disabled = false;

        // Show error message with SweetAlert
        Swal.fire({
          icon: 'error',
          title: 'Submission Failed',
          text: err.error || 'Something went wrong. Please try again.',
          confirmButtonColor: '#e74c3c',
          footer: 'If the problem persists, please contact support.'
        });
      }

    } catch (error) {
      // Handle network errors
      console.error('Network error:', error);
      
      // Restore button state
      span.textContent = originalText;
      submitButton.disabled = false;

      // Show network error message
      Swal.fire({
        icon: 'error',
        title: 'Network Error',
        text: 'Unable to submit your application. Please check your internet connection and try again.',
        confirmButtonColor: '#e74c3c',
        showCancelButton: true,
        confirmButtonText: 'Try Again',
        cancelButtonText: 'OK'
      }).then((result) => {
        if (result.isConfirmed) {
          // Trigger form submission again
          form.dispatchEvent(new Event('submit'));
        }
      });
    }
  });