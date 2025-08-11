document.addEventListener('DOMContentLoaded', () => {
  renderCartItems();
  updateCartCount();
  initCartUpdate();
});

// Check if user is logged in
async function isUserLoggedIn() {
  const res = await fetch('/api/user');
  const data = await res.json();
  return data ? data.id : null;
}

// Fetch cart data (from server or localStorage)
async function fetchCartItems() {
  const uid = await isUserLoggedIn();
  if (uid) {
    const res = await fetch('/api/cart');
    return await res.json();
  } else {
    return JSON.parse(localStorage.getItem('cartItems') || '[]');
  }
}

// Save cart locally
function getCartItems() {
  return JSON.parse(localStorage.getItem('cartItems') || '[]');
}

function saveCartItems(items) {
  localStorage.setItem('cartItems', JSON.stringify(items));
  updateCartCount();
}

// Render cart items
async function renderCartItems() {
  const cart = await fetchCartItems();
  const tbody = document.getElementById('cartItemsBody');
  const subtotalEl = document.getElementById('cartSubtotal');
  const totalEl = document.getElementById('cartTotal');

  if (!tbody || !subtotalEl || !totalEl) return;

  tbody.innerHTML = '';
  let subtotal = 0;

  if (cart.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="text-center">Your cart is empty</td></tr>`;
    subtotalEl.textContent = '₹0.00';
    totalEl.textContent = '₹10.00';
    return;
  }

  cart.forEach(item => {
    // Handle different data structures for logged-in vs non-logged-in users
    let itemData;
    if (item.product) {
      // Non-logged-in user: localStorage format { product: {...}, quantity: 1 }
      itemData = {
      id: item.product.id,
      name: item.product.name,
      price: parseFloat(item.product.price),
      image: item.product.main_image,   // <-- this is correct
      quantity: item.quantity
    };
    } else {
      // Logged-in user: server format with joined product data
      itemData = {
        id: item.product_id || item.id,
        name: item.name,
        price: parseFloat(item.price),
        image: item.image,
        quantity: item.quantity
      };
    }

    const itemSubtotal = itemData.price * itemData.quantity;
    subtotal += itemSubtotal;

    const row = document.createElement('tr');
    row.innerHTML = `
      <td>
        <div class="ul-cart-table-product">
          <img src="/assets/img/product/${itemData.image}" alt="${itemData.name}" style="width: 60px; margin-right: 10px;">
          <span>${itemData.name}</span>
        </div>
      </td>
      <td>₹${itemData.price.toFixed(2)}</td>
      <td>
        <div class="ul-shop-details-quantity mt-0">
          <form class="ul-product-quantity-wrapper">
            <input type="number" class="cart-qty" data-id="${itemData.id}" value="${itemData.quantity}" min="1">
            <button type="button" class="cart-decrease" data-id="${itemData.id}">–</button>
            <button type="button" class="cart-increase" data-id="${itemData.id}">+</button>
          </form>
        </div>
      </td>
      <td class="item-subtotal">₹${itemSubtotal.toFixed(2)}</td>
      <td>
        <div class="ul-cart-item-remove"><button class="btn remove-item" data-id="${itemData.id}"><i class="flaticon-close"></i></button></div>
      </td>
    `;
    tbody.appendChild(row);

    // Update only input value, do not sync or recalc
    row.querySelector('.cart-increase').addEventListener('click', () => {
      const input = row.querySelector('.cart-qty');
      input.value = parseInt(input.value, 10) + 1;
    });

    row.querySelector('.cart-decrease').addEventListener('click', () => {
      const input = row.querySelector('.cart-qty');
      const v = parseInt(input.value, 10);
      if (v > 1) input.value = v - 1;
    });

    row.querySelector('.remove-item').addEventListener('click', () => {
      const id = +row.querySelector('.remove-item').dataset.id;
      removeFromCart(id);
    });
  });

  // Set static totals until Update Cart
  subtotalEl.textContent = `₹${subtotal.toFixed(2)}`;
  totalEl.textContent = `₹${(subtotal + 10).toFixed(2)}`;
}

// Attach Update Cart button
function initCartUpdate() {
  const btn = document.querySelector('.ul-cart-update-cart-btn');
  if (!btn) return;

  btn.addEventListener('click', async () => {
    const rows = document.querySelectorAll('#cartItemsBody tr');
    const uid = await isUserLoggedIn();

    // Build an array of { id: productId, qty: newQuantity } from each row’s input
    const updates = [];
    rows.forEach(row => {
      const input = row.querySelector('.cart-qty');
      const id = +input.dataset.id;
      const qty = parseInt(input.value, 10) || 0;
      updates.push({ id, qty });
    });

    // Loop through updates
    for (const { id, qty } of updates) {
      if (uid) {
        // Logged-in: existing API logic
        await fetch(`/api/cart/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ quantity: qty })
        });
      } else {
        // Guest user: update the localStorage cart array
        let cartItems = getCartItems(); 
        // Find the index of the object whose product.id matches
        const idx = cartItems.findIndex(item => item.product.id === id);
        if (idx > -1) {
          cartItems[idx].quantity = qty;
        }
        saveCartItems(cartItems);
      }
    }

    // After updating quantities, re-render the entire cart and recalc totals
    renderCartItems();
    updateCartCount();
  });
}

// Remove item from cart
async function removeFromCart(productId) {
  const uid = await isUserLoggedIn();
  if (uid) {
    // Logged-in user: delete via API (no change here)
    await fetch(`/api/cart/${productId}`, { method: 'DELETE' });
  } else {
    // Guest user: cartItems is an array of { product: {...}, quantity }
    let cartItems = getCartItems();
    // Filter OUT any item whose nested product.id matches productId
    cartItems = cartItems.filter(item => item.product.id !== productId);
    saveCartItems(cartItems);
  }
  renderCartItems();
  updateCartCount();
}

// Update navbar cart count
async function updateCartCount() {
  const uid = await isUserLoggedIn();
  let total = 0;
  if (uid) {
    const res = await fetch('/api/cart');
    const cart = await res.json();
    total = cart.reduce((sum, item) => sum + item.quantity, 0);
  } else {
    const cart = getCartItems();
    total = cart.reduce((sum, item) => sum + item.quantity, 0);
  }

  const countEl = document.querySelector('.cart-count');
  if (countEl) {
    countEl.textContent = total;
  }
}
