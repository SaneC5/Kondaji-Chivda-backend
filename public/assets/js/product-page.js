document.addEventListener('DOMContentLoaded', async () => {
  const products = await fetch('/api/products').then(r => r.json());
  const allGrid = document.getElementById('all');
  const catList = document.getElementById('categoryList');
  const detailsCon = document.getElementById('detailsContainer');

  // 1) Render category list (besides “All”)
  products.forEach(p => {
    const li = document.createElement('li');
    li.textContent = p.name;
    li.dataset.cat = p.category_key;
    catList.appendChild(li);
  });

  // 2) Render “All” grid
  products.forEach(p => {
    const col = document.createElement('div');
    col.className = 'col-12 col-lg-6 col-md-9 col-sm-6 m-auto';
    // 1) If p.stock <= 0, disable the button and show “Out of stock”
    let stockBadgeHtml = '';
    if (p.stock <= 0) {
      stockBadgeHtml = `<div class="text-danger font-weight-bold">Out of stock</div>`;
    } 
    // else {
    //   stockBadgeHtml = `<div class="text-info small">${p.stock} left</div>`;
    // }

    col.innerHTML = `
      <div class="product-card m-auto my-1">
        <img src="/assets/img/product/${p.main_image}" class="img-fluid mb-3">
        <h5>${p.name}</h5>
        <p>Price: ₹${p.price} (${p.weight})</p>
        ${stockBadgeHtml}
        <div class="d-flex flex-column mb-2">
          <div class="ul-shop-details-option ul-shop-details-quantity m-0 mb-3 d-flex justify-content-center">
            <span class="title">Quantity</span>
            <form class="ul-product-quantity-wrapper">
              <input type="number" class="ul-product-quantity" value="1" min="1" ${p.stock <= 0 ? 'disabled' : ''} readonly>
              <div class="btns">
                <button type="button" class="quantityIncreaseButton"><i class="flaticon-plus"></i></button>
                <button type="button" class="quantityDecreaseButton"><i class="flaticon-minus-1"></i></button>
              </div>
            </form>
          </div>
          <div class="d-flex">
            <button class="add-to-cart mx-1" ${p.stock <= 0 ? 'disabled' : ''}>${p.stock <= 0 ? 'Out of stock' : 'Add to Cart'}
              <span class="icon"><i class="flaticon-cart"></i></span>
            </button>
            <button class="view-btn mx-1" data-cat="${p.category_key}">
              View <span class="icon">
                <img src="/assets/img/product-view.png" style="width:17px;">
              </span>
            </button>
          </div>
        </div>
      </div>
    `;

    // for the quantity button
    const incBtn = col.querySelector('.quantityIncreaseButton');
    const decBtn = col.querySelector('.quantityDecreaseButton');
    const qtyInput = col.querySelector('.ul-product-quantity');

    incBtn.addEventListener('click', () => {
      let val = parseInt(qtyInput.value, 10) || 1;
      if (val < p.stock) qtyInput.value = val + 1;
    });

    decBtn.addEventListener('click', () => {
      let val = parseInt(qtyInput.value, 10) || 1;
      if (val > 1) qtyInput.value = val - 1;
    });


    allGrid.appendChild(col);
    //for the add to cart
    const addBtn = col.querySelector('.add-to-cart');
    addBtn.addEventListener('click', () => {
      const quantity = parseInt(col.querySelector('.ul-product-quantity').value || 1, 10);
      // If somehow quantity > stock, clamp it
      const qtyToAdd = Math.min(quantity, p.stock);
      addToCart(
        {
          id: p.id,
          name: p.name,
          price: p.price,
          weight: p.weight,
          main_image: p.main_image    // ← add this field
        },
        qtyToAdd
      );

      const originalText = addBtn.innerHTML;
      addBtn.innerHTML = 'Added to Cart <span class="icon"><i class="flaticon-checked"></i></span>';
      addBtn.disabled = true;
      setTimeout(() => {
        addBtn.innerHTML = originalText;
        // if stock is now 0 (after an AJAX call may have reduced it), keep disabled
        addBtn.disabled = p.stock <= 0;
      }, 3000);
    });

  });

  // 3) Render detailed panels
  products.forEach(p => {
    const panel = document.createElement('div');
    panel.className = 'tab-content d-none';
    panel.id = p.category_key;

    const thumbs = p.thumbnails.map((img, i) =>
      `<img src="/assets/img/product/${img}" class="thumb-img ${i === 0 ? 'active' : ''}" alt="thumb${i + 1}">`
    ).join('');

    panel.innerHTML = `
      <section class="ul-shop-details ul-section-spacing">
        <div class="ul-container">
          <div class="row ul-bs-row align-items-start">
            <div class="col-md-2 thumbnails">
              <div class="thumb-gallery">${thumbs}</div>
            </div>
            <div class="col-md-4 position-relative main-image-container">
              <img id="mainProductImage" src="/assets/img/product/${p.main_image}" class="main-product-image">
            </div>
            <div class="col-md-6 col-12">
              <div class="ul-shop-details-txt">
                <div class="ul-shop-details-txt-header d-flex justify-content-between">
                  <div class="left">  
                    <h3 class="ul-shop-details-title">${p.name}</h3>
                    <div class="ul-shop-details-rating">
                      <span class="rating">
                        <i class="flaticon-star"></i>
                        <i class="flaticon-star"></i>
                        <i class="flaticon-star"></i>
                        <i class="flaticon-star"></i>
                        <i class="flaticon-star"></i>
                      </span>
                    </div>
                  </div>
                  <div class="right">
                    <span class="ul-shop-details-price">Rs. ${p.price} (${p.weight})</span>
                  </div>
                </div>
                <p class="ul-shop-details-descr">${p.short_desc}</p>
                <div class="ul-shop-details-option ul-shop-details-quantity">
                  <span class="title">Quantity</span>
                  <form class="ul-product-quantity-wrapper">
                    <input type="number" class="ul-product-quantity" value="1" min="1" readonly>
                    <div class="btns">
                      <button type="button" class="quantityIncreaseButton"><i class="flaticon-plus"></i></button>
                      <button type="button" class="quantityDecreaseButton"><i class="flaticon-minus-1"></i></button>
                    </div>
                  </form>
                </div>
                <div class="ul-shop-details-actions">
                  <div class="left">
                    <button class="add-to-cart"${p.stock <= 0 ? 'disabled' : ''}>${p.stock <= 0 ? 'Out of stock' : 'Add to Cart'} <span class="icon"><i class="flaticon-cart"></i></span></button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="ul-shop-details-bottom">
            <div class="ul-shop-details-long-descr-wrapper">
              <h3 class="ul-shop-details-inner-title">Product Description</h3>
              <p>${p.long_desc}</p>
            </div>
            <div class="ul-shop-details-review" data-product-id="${p.id}">
              <div class="review-list w-100">Loading reviews...</div>
            </div>
            <div class="ul-shop-details-review-form-wrapper">
              <h3 class="ul-shop-details-inner-title">Write A Review</h3>
              <span class="note">Your email address will not be published. Required fields are marked *</span>

              <form class="ul-shop-details-review-form" data-product-id="${p.id}">
                <div class="form-group rating-field-wrapper">
                  <span class="title">Rate this product? *</span>
                  <div class="rating-field">
                    ${Array.from({ length: 5 }).map(() =>
                      `<button type="button"><i class="flaticon-star-2"></i></button>`
                    ).join('')}
                  </div>
                </div>

                <div class="row row-cols-2 row-cols-xxs-1 ul-bs-row">
                  <div class="form-group">
                    <input type="text" name="review-name" placeholder="Your Name" required>
                  </div>
                  <div class="form-group">
                    <input type="email" name="review-email" placeholder="Your Email" required>
                  </div>
                  <div class="form-group col-12">
                    <textarea name="review-message" placeholder="Your Review" required></textarea>
                  </div>
                </div>

                <div class="form-group">
                  <button type="submit">Post Review</button>
                </div>
              </form>
            </div>

          </div>
        </div>
      </section>
    `;

    //Quantity part
    const incBtn2 = panel.querySelector('.quantityIncreaseButton');
    const decBtn2 = panel.querySelector('.quantityDecreaseButton');
    const qtyInput2 = panel.querySelector('.ul-product-quantity');

    incBtn2.addEventListener('click', () => {
      qtyInput2.value = parseInt(qtyInput2.value, 10) + 1;
    });
    decBtn2.addEventListener('click', () => {
      const v = parseInt(qtyInput2.value, 10);
      if (v > 1) qtyInput2.value = v - 1;
    });

    detailsCon.appendChild(panel);
    //for the add to cart
    const addBtn = panel.querySelector('.add-to-cart');
    addBtn.addEventListener('click', () => {
      const quantity = parseInt(panel.querySelector('.ul-product-quantity')?.value || 1);

      const productData = {
        id: p.id,
        name: p.name,
        price: p.price,
        weight: p.weight,
        main_image: p.main_image 
      };

      addToCart(productData, quantity);

      const originalText = addBtn.innerHTML;
      addBtn.innerHTML = 'Added to Cart <span class="icon"><i class="flaticon-checked"></i></span>';
      addBtn.disabled = true;
      setTimeout(() => {
        addBtn.innerHTML = originalText;
        addBtn.disabled = false;
      }, 3000);
    });


    loadReviews(p.id);
    

    // Get the form inside this panel
    const form = panel.querySelector('.ul-shop-details-review-form');

    if (form) {
      const ratingField = form.querySelector('.rating-field');
      const stars = ratingField.querySelectorAll('button');

      // STAR selection logic (single time per panel)
      stars.forEach((btn, index) => {
        btn.addEventListener('click', () => {
          stars.forEach((b, i) => {
            const icon = b.querySelector('i');
            if (i <= index) {
              icon.classList.remove('flaticon-star-2');
              icon.classList.add('flaticon-star');
            } else {
              icon.classList.remove('flaticon-star');
              icon.classList.add('flaticon-star-2');
            }
          });
          ratingField.dataset.rating = index + 1;
        });
      });

      // REVIEW SUBMIT logic (single time per form)
      form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const user = await fetch('/api/user').then(res => res.json());
        if (!user) {
          // not logged in → kick off Google OAuth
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

        const productId = form.dataset.productId;
        const name = form.querySelector('[name="review-name"]').value.trim();
        const email = form.querySelector('[name="review-email"]').value.trim();
        const message = form.querySelector('[name="review-message"]').value.trim();
        const rating = ratingField.dataset.rating;

        if (!name || !email || !message || !rating) {
          showConfirmation(form, 'Please fill all fields and rate the product.', true);
          return;
        }

        try {
          const res = await fetch(`/api/products/${productId}/reviews`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, message, rating })
          });

          const result = await res.json();
          if (res.ok) {
            // Change button text
            const submitBtn = form.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.innerText = 'Thank you!!';
            Swal.fire({
              icon: 'success',
              title: 'Review Posted!',
              text: 'Thank you for your review. It will be visible after moderation.',
              confirmButtonColor: '#28a745',
              timer: 4000,
              timerProgressBar: true
            });

            loadReviews(productId);
            form.reset();
            ratingField.dataset.rating = '';
            form.querySelectorAll('.flaticon-star').forEach(icon => {
              icon.classList.remove('flaticon-star');
              icon.classList.add('flaticon-star-2');
            });

            // Optional: Reset button after 3 seconds
            setTimeout(() => {
              submitBtn.disabled = false;
              submitBtn.innerText = 'Post Review';
            }, 8000);
          } else {
            showConfirmation(form, result.error || 'Something went wrong.', true);
          }
        } catch (err) {
          console.error('❌ Review submission error:', err);
          showConfirmation(form, 'Server or network error. Please try again later.', true);
        }
      });
    }


    
  });

  // 4) Call interactive logic
  initFilteringAndThumbnails();
});

// Your refactored init function
function initFilteringAndThumbnails() {
  const categories = document.querySelectorAll('#categoryList li');
  const panels = document.querySelectorAll('.tab-content');

  categories.forEach(item => {
    item.addEventListener('click', () => {
      categories.forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      const cat = item.dataset.cat;
      panels.forEach(p => {
        if (p.id === cat) p.classList.remove('d-none');
        else p.classList.add('d-none');
      });
      window.location.hash = cat;
      document.getElementById('sidebar').classList.remove('open');
    });
  });

  document.getElementById('filterToggle').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });

  document.querySelectorAll('.view-btn').forEach(btn => {
    btn.addEventListener('click', function () {
      const category = this.getAttribute('data-cat');
      const targetLi = document.querySelector(`#categoryList li[data-cat="${category}"]`);
      if (targetLi) {
        targetLi.click();
      }

      window.location.hash = category;
    });
  });

  document.querySelectorAll('.thumb-img').forEach(img => {
    img.addEventListener('click', function () {
      changeImage(this);
    });
  });

//reviw form rating(flaticon)
  document.querySelectorAll('.rating-field').forEach(ratingField => {
  const stars = ratingField.querySelectorAll('button');

  stars.forEach((btn, index) => {
    btn.addEventListener('click', () => {
      stars.forEach((b, i) => {
        const icon = b.querySelector('i');
        if (i <= index) {
          icon.classList.remove('flaticon-star-2');
          icon.classList.add('flaticon-star');
        } else {
          icon.classList.remove('flaticon-star');
          icon.classList.add('flaticon-star-2');
        }
      });
      ratingField.dataset.rating = index + 1;
    });
  });
});



  // Hash-based routing to panel
  const hash = window.location.hash;
  if (hash) {
    const targetPanel = document.querySelector(hash);
    if (targetPanel) {
      panels.forEach(p => p.classList.add('d-none'));
      targetPanel.classList.remove('d-none');

      const targetLi = document.querySelector(`#categoryList li[data-cat="${hash.substring(1)}"]`);
      if (targetLi) {
        categories.forEach(li => li.classList.remove('active'));
        targetLi.classList.add('active');
      }

      targetPanel.scrollIntoView({ behavior: 'smooth' });
    }
  }
}




// Helper to change main image
function changeImage(imgElement) {
  const panel = imgElement.closest('.tab-content');
  const mainImg = panel.querySelector('.main-product-image');

  if (mainImg) {
    mainImg.src = imgElement.src;
  }

  panel.querySelectorAll('.thumb-img').forEach(el => el.classList.remove('active'));
  imgElement.classList.add('active');
}


//for the review(past review) date ie may,2025  

function formatDateMonthYear(dateStr) {
  const date = new Date(dateStr);
  const options = { month: 'short', year: 'numeric' };
  return date.toLocaleDateString('en-US', options); // e.g., "Apr 2025"
}


//review code
function loadReviews(productId) {
  const reviewBlock = document.querySelector(`.ul-shop-details-review[data-product-id="${productId}"]`);
  if (!reviewBlock) return;

  const reviewList = reviewBlock.querySelector('.review-list');
  if (!reviewList) return;

  fetch(`/api/products/${productId}/reviews`)
    .then(res => res.json())
    .then(reviews => {
      if (!Array.isArray(reviews) || reviews.length === 0) {
        reviewList.innerHTML = '<p>No reviews yet.</p>';
        return;
      }

      // Start wrapping the review list in your layout
      reviewList.innerHTML = `
        <div class="ul-shop-details-reviews">
          <h3 class="ul-shop-details-inner-title">Reviews</h3>
          ${reviews.map(r => `
            <div class="ul-shop-details-review">
              <div class="ul-shop-details-review-txt">
                <div class="header">
                  <div class="left">
                    <h4 class="reviewer-name">${r.reviewer_name}</h4>
                    <h5 class="review-date">${formatDateMonthYear(r.date)}, ${r.place}</h5>
                  </div>
                  <div class="right">
                    <div class="rating">
                      ${Array.from({ length: 5 }).map((_, i) =>
                        `<i class="${i < r.rating ? 'flaticon-star' : 'flaticon-star-2'}"></i>`
                      ).join('')}
                    </div>
                  </div>
                </div>
                <p>“${r.message}”</p>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    })
    .catch(err => {
      console.error('❌ Error loading reviews:', err);
      reviewList.innerHTML = '<p>Error loading reviews.</p>';
    });
}

//review form

function showConfirmation(form, message, isError = false) {
  let existing = form.querySelector('.review-success');
  if (existing) existing.remove();

  const confirmation = document.createElement('p');
  confirmation.className = 'review-success';
  confirmation.innerText = message;
  if (isError) confirmation.style.color = 'red';

  form.appendChild(confirmation);
  setTimeout(() => confirmation.remove(), 2000);
}






