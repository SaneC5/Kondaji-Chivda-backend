// Check if user is logged in
async function isUserLoggedIn() {
  const res = await fetch('/api/user');
  const data = await res.json();
  return data ? data.id : null;
}

// Save cart to localStorage
function getCartItems() {
  return JSON.parse(localStorage.getItem('cartItems') || '[]');
}

function saveCartItems(items) {
  localStorage.setItem('cartItems', JSON.stringify(items));
  updateCartCount();
}

// Add to Cart — supports backend or localStorage
async function addToCart(product, quantity = 1) {
  const uid = await isUserLoggedIn();

  if (uid) {
    // Logged-in: save to backend
    try {
      await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: product.id, quantity })
      });
      updateCartCount();
    } catch (err) {
      console.error('Failed to sync with server:', err);
    }
  } else {
    // Not logged-in: use localStorage
    let cart = getCartItems();
  const index = cart.findIndex(item => item.id === product.id);

  // 1) Fetch current stock via /api/products/:id
  try {
    const stockRes = await fetch(`/api/products/${product.id}`);
    const liveP = await stockRes.json(); // includes .stock
    if (liveP.stock < quantity + (index > -1 ? cart[index].quantity : 0)) {
      alert(`Only ${liveP.stock - (index > -1 ? cart[index].quantity : 0)} left in stock.`);
      return;
    }
  } catch (err) {
    console.error('Stock check failed:', err);
    alert('Unable to verify stock. Please try again.');
    return;
  }

  // 2) If enough stock, proceed
  if (index > -1) {
    cart[index].quantity += quantity;
  } else {
    cart.push({ product, quantity });
  }
  saveCartItems(cart);
  }
}

// Update cart count in header
async function updateCartCount() {
  const uid = await isUserLoggedIn();

  let total = 0;
  if (uid) {
    try {
      const res = await fetch('/api/cart');
      const cart = await res.json();
      total = cart.reduce((sum, item) => sum + item.quantity, 0);
    } catch (err) {
      console.error('Cart count error:', err);
    }
  } else {
    const cart = getCartItems();
    total = cart.reduce((sum, item) => sum + item.quantity, 0);
  }

  const countEl = document.querySelector('.cart-count');
  if (countEl) {
    countEl.textContent = total;
  }
}
