// public/assets/js/admin/reviews.js

// Wait until DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
  loadReviews();
});

// Fetch and render all reviews
async function loadReviews() {
  try {
    const res = await fetch('/api/admin/reviews', { credentials: 'include' });
    if (res.status === 401 || res.status === 403) {
      return window.location.href = '/admin/login';
    }
    if (!res.ok) throw new Error('Failed to load reviews');

    const revs = await res.json();
    const tbody = document.querySelector('#reviewsTable tbody');
    tbody.innerHTML = '';

    revs.forEach(r => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${r.id}</td>
        <td>${escapeHtml(r.product_name)}</td>
        <td>${escapeHtml(r.reviewer_name)}</td>
        <td>${r.rating} ★</td>
        <td>${escapeHtml(r.message)}</td>
        <td>${new Date(r.created_at).toLocaleDateString()}</td>
        <td>
          <button class="btn btn-sm btn-danger delete-review-btn" data-id="${r.id}">
            Delete
          </button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    // Attach delete handlers
    document.querySelectorAll('.delete-review-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.id;
        if (!confirm('Delete this review?')) return;
        try {
          const res2 = await fetch(`/api/admin/reviews/${encodeURIComponent(id)}`, {
            method: 'DELETE',
            credentials: 'include'
          });
          if (!res2.ok) throw new Error('Failed to delete review');
          // reload list
          loadReviews();
        } catch (err) {
          console.error(err);
          alert(err.message);
        }
      });
    });

  } catch (err) {
    console.error('Error loading reviews:', err);
    alert('Could not load reviews.');
  }
}

// Utility to escape HTML to prevent XSS
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
