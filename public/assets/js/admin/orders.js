// public/assets/js/admin/orders.js

document.addEventListener('DOMContentLoaded', () => {
  // Load Pending orders by default
  loadOrders('Pending');

  // Tab click handler
  document.querySelectorAll('#orderTabs .nav-link').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      // Remove active class from all tabs
      document.querySelectorAll('#orderTabs .nav-link').forEach(l => l.classList.remove('active'));
      // Activate the clicked tab
      link.classList.add('active');
      // Load orders for that status
      const status = link.dataset.status;
      loadOrders(status);
    });
  });
});

async function loadOrders(status) {
  try {
    const res = await fetch(`/api/admin/orders?status=${encodeURIComponent(status)}`, {
      credentials: 'include'
    });
    if (res.status === 401 || res.status === 403) {
      return window.location.href = '/admin/login';
    }
    if (!res.ok) throw new Error(`Failed to load orders: ${res.status}`);

    const orders = await res.json();
    const tbody = document.querySelector('#ordersTable tbody');
    tbody.innerHTML = '';

    orders.forEach(o => {
      // Build items list
      const itemsList = o.items.map(i => `${i.quantity}× ${i.name}`).join('<br>');

      // Calculate subtotal if shipping included
      const shippingFee = 10.00;
      const grandTotal = parseFloat(o.total);
      const subTotal = (grandTotal - shippingFee).toFixed(2);

      // Build cancel reason display for cancelled orders
      let cancelReasonDisplay = '';
      if (status === 'Cancelled' && o.cancel_reason) {
        cancelReasonDisplay = `
          <div style="margin-top: 8px; padding: 6px; background-color: #fff3cd; border: 1px solid #ffeaa7; border-radius: 4px;">
            <strong style="color: #856404;">Cancel Reason:</strong><br>
            <span style="color: #856404; font-size: 0.9em;">${escapeHtml(o.cancel_reason)}</span>
            ${o.cancelled_at ? `<br><small style="color: #6c757d;">Cancelled: ${new Date(o.cancelled_at).toLocaleString()}</small>` : ''}
          </div>
        `;
      }

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${o.id}</td>
        <td>${o.customer_name || o.fullname}</td>
        <td>
          ${escapeHtml(o.fullname)}, ${escapeHtml(o.flat)}, ${escapeHtml(o.area)},<br>
          ${escapeHtml(o.city)}, ${escapeHtml(o.state)} ${escapeHtml(o.pincode)}
        </td>
        <td>${itemsList}</td>
        <td>₹${subTotal}</td>
        <td>₹${shippingFee.toFixed(2)}</td>
        <td>₹${grandTotal.toFixed(2)}</td>
        <td>${new Date(o.placed_at).toLocaleString()}</td>
        <td>
          <span class="badge ${getStatusBadgeClass(o.status)}">${escapeHtml(o.status)}</span>
          ${cancelReasonDisplay}
        </td>
        <td>
          ${getActionButtons(o.status, o.id)}
        </td>
      `;
      tbody.appendChild(tr);
    });

    // Attach change-status handlers
    document.querySelectorAll('.change-status-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.id;
        const newStatus = btn.dataset.status;
        try {
          const res2 = await fetch(`/api/admin/orders/${encodeURIComponent(id)}/status`, {
            method: 'PUT',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus })
          });
          if (!res2.ok) throw new Error('Failed to update status');
          // Reload current tab
          loadOrders(status);
        } catch (err) {
          alert(err.message);
        }
      });
    });

  } catch (err) {
    console.error('Error loading orders:', err);
    alert('Could not load orders.');
  }
}

// Function to get appropriate badge class for order status
function getStatusBadgeClass(status) {
  switch (status) {
    case 'Pending':
      return 'bg-warning text-dark';
    case 'Shipped':
      return 'bg-info text-white';
    case 'Delivered':
      return 'bg-success text-white';
    case 'Cancelled':
      return 'bg-danger text-white';
    default:
      return 'bg-secondary text-white';
  }
}

// Function to generate action buttons based on current status
function getActionButtons(currentStatus, orderId) {
  switch (currentStatus) {
    case 'Pending':
      return `
        <button class="btn btn-sm btn-info change-status-btn w-100 my-1" data-id="${orderId}" data-status="Shipped">Mark Shipped</button>
        <button class="btn btn-sm btn-success change-status-btn w-100 my-1" data-id="${orderId}" data-status="Delivered">Mark Delivered</button>
        <button class="btn btn-sm btn-warning change-status-btn w-100 my-1" data-id="${orderId}" data-status="Cancelled">Cancel</button>
      `;
    case 'Shipped':
      return `
        <button class="btn btn-sm btn-success change-status-btn w-100 my-1" data-id="${orderId}" data-status="Delivered">Mark Delivered</button>
        <button class="btn btn-sm btn-warning change-status-btn w-100 my-1" data-id="${orderId}" data-status="Cancelled">Cancel</button>
      `;
    case 'Delivered':
    case 'Cancelled':
      return '<span class="text-muted">No actions available</span>';
    default:
      return '';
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