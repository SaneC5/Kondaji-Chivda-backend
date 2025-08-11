document.addEventListener('DOMContentLoaded', initCheckout);

async function initCheckout() {
  // Auth guard
  const user = await (await fetch('/api/user')).json();
  if (!user) return window.location.replace('/auth/google?prompt=select_account');

  // ─── CHANGED: Load LAST 5 stored order IDs from sessionStorage ───────────────
  let storedIds = [];
  const raw = sessionStorage.getItem('orderIds');
  if (raw) {
    try {
      storedIds = JSON.parse(raw);
      if (!Array.isArray(storedIds)) storedIds = [];
      // Keep only the last 5 orders
      storedIds = storedIds.slice(-5);
    } catch {
      storedIds = [];
    }
  }
  // Call showConfirmation for each stored orderId, in order
  storedIds.forEach(id => showConfirmation(id));
  // ───────────────────────────────────────────────────────────────────────────

  // Load addresses & cart
  const [addrs, cart] = await Promise.all([
    fetch('/api/addresses', { credentials: 'include' }).then(r => r.json()),
    fetch('/api/cart',      { credentials: 'include' }).then(r => r.json())
  ]);

  renderAddresses(addrs);
  renderCartSummary(cart);

  document.getElementById('saveAddressBtn')
          .addEventListener('click', saveAddress);
  document.getElementById('placeOrderBtn')
          .addEventListener('click', placeOrder);
}

function renderAddresses(addrs) {
  const container = document.getElementById('addressList');
  container.innerHTML = '';

  addrs.forEach(a => {
    // Build a label with the radio and the "delete" icon
    const html = `
      <div class="address-item" data-id="${a.id}" style="margin-bottom: 8px; position: relative; padding-right: 20px; background-color:#ffdcd6; padding:10px; border-radius:10px;">
        <label style="cursor: pointer; margin-bottom:0px;">
          <input type="radio" name="addr" value="${a.id}" style="margin:auto; width:20px;">
          <strong>${escapeHtml(a.label)}</strong> – 
          ${escapeHtml(a.fullname)}, ${escapeHtml(a.flat)}, ${escapeHtml(a.area)}, ${escapeHtml(a.city)}, ${escapeHtml(a.state)} ${escapeHtml(a.pincode)}<br>
          ${escapeHtml(a.phone)}
        </label>
        <!-- Delete icon (positioned to the right) -->
        <span class="delete-address" data-id="${a.id}" title="Delete address" 
              style="position: absolute; right: 0; top: 30%; cursor: pointer; color: #c00;">
          <i class="flaticon-close p-2"></i>
        </span>
      </div>
    `;
    container.insertAdjacentHTML('beforeend', html);
  });

  // Attach click listeners for each delete icon
  document.querySelectorAll('.delete-address').forEach(span => {
    span.addEventListener('click', () => {
      const id = span.dataset.id;
      deleteAddress(id);
    });
  });
}

/**
 * When the user clicks "Save Address," we:
 * 1) Check that all required fields are filled.
 * 2) Send POST /api/addresses (server will enforce max‐3 limit).
 * 3) On success: 
 *    • Change button text to "Saved Address" for 5 seconds.
 *    • Refresh the address list via initCheckout().
 */
async function saveAddress() {
  const btn = document.getElementById('saveAddressBtn');

  // 1) Gather form values
  const body = {
    label:    document.getElementById('addressLabel').value.trim(),
    fullname: document.getElementById('fullname').value.trim(),
    phone:    document.getElementById('mobile').value.trim(),
    flat:     document.getElementById('flat').value.trim(),
    area:     document.getElementById('area').value.trim(),
    landmark: document.getElementById('landmark').value.trim(),
    pincode:  document.getElementById('pincode').value.trim(),
    city:     document.getElementById('city').value.trim(),
    state:    document.getElementById('ul-checkout-state').value,
    country:  document.getElementById('ul-checkout-country').value
  };

  // 2) Client‐side validation: ensure no required field is blank
  const requiredFields = ['label','fullname','phone','flat','area','pincode','city','state','country'];
  for (const field of requiredFields) {
    if (!body[field] || body[field].length === 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Missing Information',
        text: 'Please fill in all required fields.',
        confirmButtonColor: '#f39c12'
      });
      return;
    }
  }

  // 3) POST to server
  try {
    const res = await fetch('/api/addresses', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify(body)
    });

    if (!res.ok) {
      // Show server‐side error (e.g. DB error, or custom 400/500)
      const data = await res.json();
      Swal.fire({
        icon: 'error',
        title: 'Save Failed',
        text: data.error || 'Failed to save address',
        confirmButtonColor: '#e74c3c'
      });
      return;
    }

    // 4) On success: change button text to "Saved Address" temporarily
    const originalText = btn.innerHTML;
    const originalBg = btn.style.backgroundColor;

    btn.innerHTML = 'SAVED ADDRESS <i class="flaticon-checked"></i>';
    btn.style.backgroundColor = '#000000';
    btn.disabled = true; 

    // Show success message
    Swal.fire({
      icon: 'success',
      title: 'Address Saved!',
      text: 'Your address has been saved successfully.',
      timer: 2000,
      showConfirmButton: false,
      toast: true,
      position: 'top-end'
    });

    setTimeout(() => {
      btn.innerHTML = originalText;
      btn.style.backgroundColor = originalBg; 
      btn.disabled = false;
    }, 5000);

    // 5) Refresh addresses & cart by re‐calling initCheckout()
    initCheckout();

  } catch (err) {
    console.error('Save address failed:', err);
    Swal.fire({
      icon: 'error',
      title: 'Network Error',
      text: 'Network or server error. Please try again.',
      confirmButtonColor: '#e74c3c'
    });
  }
}

/**
 * Deletes an address by ID: 
 *  Sends DELETE /api/addresses/:id. On success, re‐render addresses.
 */
async function deleteAddress(id) {
  const result = await Swal.fire({
    title: 'Delete Address?',
    text: 'Are you sure you want to delete this address? This action cannot be undone.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#e74c3c',
    cancelButtonColor: '#6c757d',
    confirmButtonText: 'Yes, delete it!',
    cancelButtonText: 'Cancel'
  });

  if (!result.isConfirmed) return;

  try {
    const res = await fetch(`/api/addresses/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      const data = await res.json();
      Swal.fire({
        icon: 'error',
        title: 'Delete Failed',
        text: data.error || 'Failed to delete address',
        confirmButtonColor: '#e74c3c'
      });
      return;
    }
    
    // Show success message
    Swal.fire({
      icon: 'success',
      title: 'Deleted!',
      text: 'Address has been deleted successfully.',
      timer: 2000,
      showConfirmButton: false,
      toast: true,
      position: 'top-end'
    });

    // On success, reload addresses
    initCheckout();
  } catch (err) {
    console.error('Delete address error:', err);
    Swal.fire({
      icon: 'error',
      title: 'Network Error',
      text: 'Network error. Please try again.',
      confirmButtonColor: '#e74c3c'
    });
  }
}

// Utility: escape HTML to prevent injection in insertAdjacentHTML
function escapeHtml(str) {
  return str.replace(/[&<>"'`=\/]/g, s => {
    const entityMap = {
      '&': '&amp;', '<': '&lt;', '>': '&gt;',
      '"': '&quot;', "'": '&#39;', '/': '&#x2F;',
      '`': '&#x60;', '=': '&#x3D;'
    };
    return entityMap[s];
  });
}

function renderCartSummary(cart) {
  const tbody = document.getElementById('checkoutCartBody');
  tbody.innerHTML = '';

  let subtotalSum = 0;

  // 1) Render each cart item, computing a running subtotal
  cart.forEach(item => {
    const price = parseFloat(item.price);
    const itemSubtotal = price * item.quantity;
    subtotalSum += itemSubtotal;

    tbody.insertAdjacentHTML('beforeend', `
      <tr>
        <td>${item.name}</td>
        <td>${item.quantity}</td>
        <td>₹${price.toFixed(2)}</td>
        <td>₹${itemSubtotal.toFixed(2)}</td>
      </tr>
    `);
  });

  // 2) Define a flat shipping fee of ₹10
  const shippingFee = 10.00;

  // 3) Insert a "Shipping" row
  tbody.insertAdjacentHTML('beforeend', `
    <tr>
      <td style="text-align: left; font-weight: bold;">Shipping</td>
      <td>-</td>
      <td>-</td>
      <td>₹${shippingFee.toFixed(2)}</td>
    </tr>
  `);

  // 4) Compute grand total = subtotalSum + shippingFee
  const grandTotal = subtotalSum + shippingFee;

  // 5) Update the "Total" display
  document.getElementById('checkoutTotal')
          .innerText = `₹${grandTotal.toFixed(2)}`;
}

async function placeOrder() {
  const btn = document.getElementById('placeOrderBtn');

  // 1) First, fetch the current cart from the server
  let cart = [];
  try {
    cart = await fetch('/api/cart').then(r => r.json());
  } catch (err) {
    console.error('Error fetching cart:', err);
    // If network/server error, show SweetAlert and shake as well:
    const originalText = btn.innerHTML;
    btn.innerHTML = 'Error loading cart';
    btn.classList.add('shake');
    
    Swal.fire({
      icon: 'error',
      title: 'Cart Error',
      text: 'Error loading cart. Please try again.',
      confirmButtonColor: '#e74c3c'
    });

    setTimeout(() => {
      btn.classList.remove('shake');
      btn.innerHTML = originalText;
    }, 1000);
    return;
  }

  // 2) If cart is empty → shake & show SweetAlert
  if (!Array.isArray(cart) || cart.length === 0) {
    const originalText = btn.innerHTML;
    btn.innerHTML = 'Cart is Empty <i class="flaticon-grocery-store"></i>';
    btn.classList.add('shake');
    
    Swal.fire({
      icon: 'info',
      title: 'Empty Cart',
      text: 'Your cart is empty. Add some items before placing an order.',
      confirmButtonColor: '#3498db'
    });

    // After 1 second, remove shake and restore text
    setTimeout(() => {
      btn.classList.remove('shake');
      btn.innerHTML = originalText;
    }, 1000);
    return;
  }

  // 3) If we got here, cart has items → confirm with the user
  const result = await Swal.fire({
    title: 'Place Order?',
    text: 'Are you sure you want to place this order?',
    icon: 'question',
    showCancelButton: true,
    confirmButtonColor: '#28a745',
    cancelButtonColor: '#6c757d',
    confirmButtonText: 'Yes, place order!',
    cancelButtonText: 'Cancel'
  });

  if (!result.isConfirmed) {
    // If they click "Cancel," do nothing and leave button unchanged
    return;
  }

  // 4) Actually place the order (send POST to /api/orders)
  const selectedRadio = document.querySelector('input[name="addr"]:checked');
  if (!selectedRadio) {
    Swal.fire({
      icon: 'warning',
      title: 'Address Required',
      text: 'Please select an address first.',
      confirmButtonColor: '#f39c12'
    });
    return;
  }

  let orderRes;
  try {
    orderRes = await fetch('/api/orders', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ address_id: selectedRadio.value })
    });
  } catch (err) {
    console.error('Error placing order:', err);
    Swal.fire({
      icon: 'error',
      title: 'Network Error',
      text: 'Network error. Please try again.',
      confirmButtonColor: '#e74c3c'
    });
    return;
  }

  const data = await orderRes.json();
  if (!orderRes.ok) {
    Swal.fire({
      icon: 'error',
      title: 'Order Failed',
      text: data.error || 'Order failed. Please try again.',
      confirmButtonColor: '#e74c3c'
    });
    return;
  }

  // ─── CHANGED: Maintain only last 5 orders in sessionStorage ───────────────
  const raw = sessionStorage.getItem('orderIds');
  let arr = [];
  if (raw) {
    try {
      arr = JSON.parse(raw);
      if (!Array.isArray(arr)) arr = [];
    } catch {
      arr = [];
    }
  }
  arr.push(data.orderId);
  // Keep only the last 5 orders
  if (arr.length > 5) {
    arr = arr.slice(-5);
  }
  sessionStorage.setItem('orderIds', JSON.stringify(arr));
  // ─────────────────────────────────────────────────────────────────────────

  // 5) On success → change button to "Placed successfully" + green background
  const originalText = btn.innerHTML;
  const originalBg = btn.style.backgroundColor;

  btn.innerHTML = 'Placed successfully <i class="flaticon-checked"></i>';
  btn.style.backgroundColor = 'green';
  btn.disabled = true;

  // Show success message
  Swal.fire({
    icon: 'success',
    title: 'Order Placed!',
    text: 'Thank you! Your order has been successfully placed. We appreciate your purchase!',
    timer: 3000,
    showConfirmButton: false,
    toast: true,
    position: 'top-end'
  });

  setTimeout(() => {
    btn.innerHTML = originalText;
    btn.style.backgroundColor = originalBg;
    btn.disabled = false;
  }, 5000);

  // 6) Show confirmation box for just this new order
  showConfirmation(data.orderId);
}

// ─── NEW: Function to create progress bar based on order status ──────────────
function createProgressBar(status) {
  const steps = [
    { key: 'placed', label: 'Order Placed', icon: '📋' },
    { key: 'shipped', label: 'Shipped', icon: '🚚' },
    { key: 'delivered', label: 'Delivered', icon: '📦' }
  ];

  let currentStepIndex = 0;
  const statusLower = status.toLowerCase();
  
  if (statusLower === 'shipped') currentStepIndex = 1;
  else if (statusLower === 'delivered') currentStepIndex = 2;

  let progressHtml = `
    <div class="order-progress" style="margin: 15px 0;">
      <div class="progress-steps" style="display: flex; justify-content: space-between; align-items: center; position: relative;">
  `;

  steps.forEach((step, index) => {
    const isActive = index <= currentStepIndex;
    const isCompleted = index < currentStepIndex;
    
    progressHtml += `
      <div class="progress-step" style="display: flex; flex-direction: column; align-items: center; z-index: 2;padding: 5px;">
        <div class="step-circle" style="
          width: 40px; height: 40px; border-radius: 50%; 
          display: flex; align-items: center; justify-content: center;
          background: ${isActive ? (isCompleted ? '#28a745' : '#007bff') : '#e9ecef'};
          color: ${isActive ? 'white' : '#6c757d'};
          border: 2px solid ${isActive ? (isCompleted ? '#28a745' : '#007bff') : '#dee2e6'};
          font-size: 16px;
        ">
          ${isCompleted ? '✓' : step.icon}
        </div>
        <span style="
          margin-top: 8px; font-size: 12px; text-align: center;
          color: ${isActive ? '#333' : '#6c757d'};
          font-weight: ${isActive ? 'bold' : 'normal'};
        ">${step.label}</span>
      </div>
    `;

    // Add progress line between steps (except after the last step)
    if (index < steps.length - 1) {
      progressHtml += `
        <div class="progress-line" style="
          flex: 1; height: 2px; margin: 0 10px;
          background: ${index < currentStepIndex ? '#28a745' : '#e9ecef'};
          position: relative; top: -15px;
        "></div>
      `;
    }
  });

  progressHtml += `
      </div>
    </div>
  `;

  return progressHtml;
}

// Replace your current showConfirmation(...) with this version:
async function showConfirmation(orderId) {
  const box = document.getElementById('orderConfirmationBox');

  // 1) Fetch order details inside try/catch
  let json;
  try {
    const res = await fetch(`/api/orders/${orderId}`);
    if (!res.ok) {
      console.error(`fetch /api/orders/${orderId} returned status ${res.status}`);
      return;  // bail out if server returns 404/500
    }
    json = await res.json();
  } catch (err) {
    console.error('Error fetching order details:', err);
    return;
  }

  // 2) Ensure we actually got an object with order/items/address
  if (!json || typeof json !== 'object' || !json.order || !Array.isArray(json.items) || !json.address) {
    console.error('showConfirmation: no valid order data returned:', json);
    return;
  }

  const { order, items, address } = json;

  // ─── Calculate subtotal from items (price × quantity) ──────────────────
  let subtotal = 0;
  items.forEach(i => {
    const priceNum = parseFloat(i.price);
    subtotal += priceNum * i.quantity;
  });
  // Flat shipping fee:
  const shippingFee = 10.00;
  const grandTotal = subtotal + shippingFee;
  // ────────────────────────────────────────────────────────────────────────

  // ─── Check if order status is delivered to conditionally show cancel button ───
  const isDelivered = order.status.toLowerCase() === 'delivered';
  // ─────────────────────────────────────────────────────────────────────────────

  // ─── Build the confirmation HTML with Progress Bar and conditional Cancel Button ───
  const progressBarHtml = createProgressBar(order.status);
  
  box.insertAdjacentHTML('beforeend', `
    <div class="single-order-confirmation"
         style=" padding:20px; margin:20px; 
                border-radius:8px; background-color: rgb(243, 243, 243);box-shadow: 8px 8px 15px rgb(125, 125, 125), -8px -8px 15px rgb(255, 249, 245);">
      <h4 style="color:#28a745;font-weight:bold;">Your Order has been Placed Successfully 📦</h4>
      <p><strong>Order ID:</strong> #${order.id}</p>
      <p><strong>Your order will be delivered within 1–2 working days.</strong></p>
      
      ${progressBarHtml}
      
      <p><strong>Deliver to:</strong><br>
         ${escapeHtml(address.fullname)}<br>
         ${escapeHtml(address.flat)}, ${escapeHtml(address.area)}<br>
         ${escapeHtml(address.city)}, ${escapeHtml(address.state)} ${escapeHtml(address.pincode)}<br>
         <strong>Phone:</strong> ${escapeHtml(address.phone)}
      </p>
      <h5>Items:</h5>
      <ul style="list-style-type: disc; padding-left:20px;">
        ${items.map(i => `<li>${i.quantity}× ${escapeHtml(i.name)} @ ₹${parseFloat(i.price).toFixed(2)}</li>`).join('')}
      </ul>
      <hr style="margin:12px 0;">

      <p><strong>Subtotal:</strong> ₹${subtotal.toFixed(2)}</p>
      <p><strong>Shipping:</strong> ₹${shippingFee.toFixed(2)}</p>
      <p><strong>Total Paid:</strong> ₹${grandTotal.toFixed(2)}</p>

      ${!isDelivered ? `
        <button class="cancelOrderBtn" data-orderid="${order.id}"
                style="margin-top:10px; padding:8px 12px; border:none; background:#dc3545; color:white; 
                       border-radius:4px; cursor:pointer;">
          Cancel Order
        </button>
      ` : `
        <p style="margin-top:10px; padding:8px 12px; background:#28a745; color:white; 
                  border-radius:4px; text-align:center; font-weight:bold;">
          ✅ Order Delivered - Cannot be cancelled
        </p>
      `}
    </div>
  `);
  // ───────────────────────────────────────────────────────────────────────────

  // ─── Remove d-none so the container becomes visible (only once) ────────────
  box.classList.remove('d-none');
  // ───────────────────────────────────────────────────────────────────────────

  // ─── Wire up "Cancel Order" for this new block (only if not delivered) ──────────────
  if (!isDelivered) {
    document.querySelectorAll('.cancelOrderBtn').forEach(btn => {
      // If this button's data-orderid matches, attach a click handler
      if (btn.dataset.orderid.toString() === orderId.toString()) {
        btn.addEventListener('click', async () => {
          const { value: reason } = await Swal.fire({
            title: 'Cancel Order',
            input: 'textarea',
            inputLabel: 'Why are you cancelling this order?',
            inputPlaceholder: 'Please provide a reason for cancellation...',
            inputAttributes: {
              'aria-label': 'Cancellation reason'
            },
            showCancelButton: true,
            confirmButtonText: 'Cancel Order',
            cancelButtonText: 'Keep Order',
            confirmButtonColor: '#e74c3c',
            cancelButtonColor: '#6c757d',
            inputValidator: (value) => {
              if (!value || !value.trim()) {
                return 'Please provide a reason for cancellation';
              }
            }
          });

          if (!reason) return;

          try {
            const res = await fetch(`/api/orders/${orderId}/cancel`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ reason: reason.trim() })
            });

            if (!res.ok) {
              const data = await res.json();
              Swal.fire({
                icon: 'error',
                title: 'Cancellation Failed',
                text: data.error || 'Cancellation failed. Please try again.',
                confirmButtonColor: '#e74c3c'
              });
              return;
            }

            // remove this confirmation box
            btn.closest('.single-order-confirmation').remove();

            // also remove from sessionStorage
            const raw = sessionStorage.getItem('orderIds') || '[]';
            const arr = JSON.parse(raw).filter(id => id !== orderId);
            sessionStorage.setItem('orderIds', JSON.stringify(arr));

            Swal.fire({
              icon: 'success',
              title: 'Order Cancelled',
              text: 'Your order has been cancelled successfully.',
              timer: 2000,
              showConfirmButton: false,
              toast: true,
              position: 'top-end'
            });
          } catch (err) {
            console.error('Cancel error:', err);
            Swal.fire({
              icon: 'error',
              title: 'Network Error',
              text: 'Network error. Please try again.',
              confirmButtonColor: '#e74c3c'
            });
          }
        });
      }
    });
  }
}