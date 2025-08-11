// public/assets/js/admin/distributors.js

document.addEventListener('DOMContentLoaded', () => {
  loadDistributors();
});

async function loadDistributors() {
  try {
    const res = await fetch('/api/admin/distributors', {
      credentials: 'include'
    });
    if (res.status === 401 || res.status === 403) {
      // not authorized → force login
      return window.location.href = '/admin/login';
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const dists = await res.json();
    const tbody = document.querySelector('#distTable tbody');
    tbody.innerHTML = '';

    dists.forEach(d => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${d.id}</td>
        <td>${escapeHtml(d.full_name)}</td>
        <td>${escapeHtml(d.email)}</td>
        <td>${escapeHtml(d.phone_number)}</td>
        <td>${escapeHtml(d.company_name)}</td>
        <td>${escapeHtml(d.business_type)}</td>
        <td>${escapeHtml(d.business_address)}</td>
        <td>${escapeHtml(d.experience)}</td>
        <td>${escapeHtml(d.currently_distributing)}</td>
        <td>
          <span class="badge bg-${getStatusBadgeClass(d.status)}">${escapeHtml(d.status)}</span>
        </td>
        <td>
          ${d.status === 'Pending'
            ? `<button class="btn btn-sm btn-success me-2 change-dist-status-btn" 
                       data-id="${d.id}" 
                       data-status="Approved"
                       data-name="${escapeHtml(d.full_name)}">
                 Approve
               </button>
               <button class="btn btn-sm btn-warning change-dist-status-btn" 
                       data-id="${d.id}" 
                       data-status="Denied"
                       data-name="${escapeHtml(d.full_name)}">
                 Deny
               </button>`
            : `<small class="text-muted">No actions available</small>`}
        </td>
      `;
      tbody.appendChild(tr);
    });

    // Wire up the status-change buttons
    document.querySelectorAll('.change-dist-status-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const id = btn.dataset.id;
        const status = btn.dataset.status;
        const name = btn.dataset.name;
        
        if (status === 'Approved') {
          await handleApproval(id, name);
        } else if (status === 'Denied') {
          await handleDenial(id, name);
        }
      });
    });

  } catch (err) {
    console.error('Error loading distributors:', err);
    alert('Could not load distributor list.');
  }
}

async function handleApproval(id, name) {
  if (!confirm(`Approve distributor application for ${name}?\n\nAn approval email will be sent automatically.`)) {
    return;
  }

  try {
    const res = await fetch(`/api/admin/distributors/${encodeURIComponent(id)}/status`, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Approved' })
    });
    
    if (!res.ok) throw new Error(`Failed (${res.status})`);
    
    const result = await res.json();
    alert(`Distributor approved successfully!${result.emailSent ? '\nApproval email has been sent.' : ''}`);
    loadDistributors(); // refresh
  } catch (err) {
    console.error(err);
    alert(`Error: ${err.message}`);
  }
}

async function handleDenial(id, name) {
  // Show modal or prompt for denial reason
  const reason = prompt(`Deny distributor application for ${name}?\n\nPlease provide a reason (optional):`);
  
  if (reason === null) return; // User cancelled
  
  if (!confirm(`Deny distributor application for ${name}?${reason ? `\n\nReason: ${reason}` : ''}\n\nA notification email will be sent.`)) {
    return;
  }

  try {
    const res = await fetch(`/api/admin/distributors/${encodeURIComponent(id)}/status`, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        status: 'Denied',
        reason: reason.trim()
      })
    });
    
    if (!res.ok) throw new Error(`Failed (${res.status})`);
    
    const result = await res.json();
    alert(`Distributor application denied.${result.emailSent ? '\nNotification email has been sent.' : ''}`);
    loadDistributors(); // refresh
  } catch (err) {
    console.error(err);
    alert(`Error: ${err.message}`);
  }
}

function getStatusBadgeClass(status) {
  switch (status) {
    case 'Approved': return 'success';
    case 'Denied': return 'danger';
    case 'Pending': return 'warning';
    default: return 'secondary';
  }
}

// Utility to escape HTML
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
