// public/assets/js/admin/contacts.js

document.addEventListener('DOMContentLoaded', () => {
  loadContacts();
});

async function loadContacts() {
  try {
    const res = await fetch('/api/admin/contacts', {
      credentials: 'include'
    });
    if (res.status === 401 || res.status === 403) {
      return window.location.href = '/admin/login';
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const items = await res.json();
    const tbody = document.querySelector('#contactsTable tbody');
    const subjectMap = {
      '1': 'Product Inquiry',
      '2': 'Bulk/Wholesale Order',
      '3': 'Custom Packaging Request',
      '4': 'Feedback or Suggestions',
      '5': 'Distribution Inquiry',
      '6': 'Other Queries'
    };

    tbody.innerHTML = '';

    items.forEach(c => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${c.id}</td>
        <td>${escapeHtml(c.fullname)}</td>
        <td>${escapeHtml(c.email)}</td>
        <td>${escapeHtml(c.phone)}</td>
        <td class="message-cell">${escapeHtml(c.message)}</td>
        <td>${escapeHtml(subjectMap[c.subject] || c.subject)}</td>
        <td>${new Date(c.created_at).toLocaleString()}</td>
        <td>
          <button class="btn btn-sm btn-danger delete-contact-btn" data-id="${c.id}">
            Delete
          </button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    // Attach delete handlers
    document.querySelectorAll('.delete-contact-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.id;
        if (!confirm('Delete this contact entry?')) return;
        try {
          const res2 = await fetch(`/api/admin/contacts/${encodeURIComponent(id)}`, {
            method: 'DELETE',
            credentials: 'include'
          });
          if (!res2.ok) throw new Error(`Delete failed (${res2.status})`);
          loadContacts();
        } catch (err) {
          console.error(err);
          alert(err.message);
        }
      });
    });

  } catch (err) {
    console.error('Error loading contacts:', err);
    alert('Could not load contacts.');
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
