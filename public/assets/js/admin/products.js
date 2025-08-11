document.addEventListener('DOMContentLoaded', () => {
  const tableBody = document.querySelector('#productsTable tbody');
  const modal       = document.getElementById('productModal');
  const form        = document.getElementById('productForm');
  const newBtn      = document.getElementById('newProductBtn');

  // Custom file management for thumbnails
  let selectedThumbnails = [];

  // Helper to show modal (Bootstrap's JS still handles the animation)
  function showModal() {
    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();
  }

  // 1) Load & render all products
  async function loadProducts() {
    try {
      const res = await fetch('/api/admin/products', { credentials: 'include' });
      if (res.status === 401 || res.status === 403) {
        return window.location.href = '/admin/login';
      }
      if (!res.ok) throw new Error(res.statusText);

      const products = await res.json();
      tableBody.innerHTML = '';

      products.forEach(p => {
        const tr = document.createElement('tr');
        // If out of stock, highlight row in red
        if (p.stock <= 0) {
          tr.classList.add('table-danger');
        } else if (p.stock < 5) {
          // low–stock (optional): highlight in yellow
          tr.classList.add('table-warning');
        }
        tr.innerHTML = `
          <td>${p.id}</td>
          <td><img src="/assets/img/product/${p.main_image}" width="60" alt="${p.name}" onerror="this.src='/assets/img/placeholder.jpg'" /></td>
          <td>${p.name}</td>
          <td>₹${parseFloat(p.price).toFixed(2)}</td>
          <td>${p.weight}</td>
          <td class="stocks-admin-product">
            <span class="stock-display ${p.stock <= 0 ? 'text-danger' : p.stock < 5 ? 'text-warning' : 'text-success'}" style="font-weight: bold;">
              ${p.stock}
            </span>
            <button class="btn btn-sm btn-outline-dark ms-2 stock-btn" data-id="${p.id}" data-current="${p.stock}" title="Update Stock">
              <i class="fas fa-plus"></i>
            </button>
          </td> 
          <td>${p.category_key}</td>
          <td>${(p.short_desc || '').slice(0, 50)}${p.short_desc && p.short_desc.length > 50 ? '…' : ''}</td>
          <td>${(p.long_desc || '').slice(0, 50)}${p.long_desc && p.long_desc.length > 50 ? '…' : ''}</td>
          <td>
            <button class="btn btn-sm btn-secondary w-100 m-1 edit-btn" data-id="${p.id}">Edit</button>
            <button class="btn btn-sm btn-danger w-100 m-1 delete-btn" data-id="${p.id}">Delete</button>
          </td>
        `;
        tableBody.appendChild(tr);
      });

      // Attach handlers
      document.querySelectorAll('.edit-btn').forEach(b => b.addEventListener('click', onEdit));
      document.querySelectorAll('.delete-btn').forEach(b => b.addEventListener('click', onDelete));
      document.querySelectorAll('.stock-btn').forEach(b => b.addEventListener('click', onStockUpdate));
    } catch (err) {
      console.error('Failed to load products:', err);
      alert('Could not load products.');
    }
  }

  // Stock update handler
  async function onStockUpdate(ev) {
    const id = ev.currentTarget.dataset.id;
    const currentStock = parseInt(ev.currentTarget.dataset.current);
    console.log('🔍 onStockUpdate called.  dataset.id=', id, '  data-current=', currentStock);
    
    // Create a simple prompt for stock update
    const action = prompt(
      `Current Stock: ${currentStock}\n\n` +
      `Choose action:\n` +
      `1. Set exact stock (enter number)\n` +
      `2. Add to stock (enter +number, e.g., +10)\n` +
      `3. Subtract from stock (enter -number, e.g., -5)\n\n` +
      `Enter your choice:`,
      currentStock.toString()
    );
    
    if (action === null) return; // User cancelled
    
    let newStock;
    const trimmedAction = action.trim();
    
    if (trimmedAction.startsWith('+')) {
      // Add to current stock
      const addAmount = parseInt(trimmedAction.substring(1));
      if (isNaN(addAmount) || addAmount < 0) {
        alert('Invalid amount to add. Please enter a positive number.');
        return;
      }
      newStock = currentStock + addAmount;
    } else if (trimmedAction.startsWith('-')) {
      // Subtract from current stock
      const subtractAmount = parseInt(trimmedAction.substring(1));
      if (isNaN(subtractAmount) || subtractAmount < 0) {
        alert('Invalid amount to subtract. Please enter a positive number.');
        return;
      }
      newStock = Math.max(0, currentStock - subtractAmount);
    } else {
      // Set exact stock
      newStock = parseInt(trimmedAction);
      if (isNaN(newStock) || newStock < 0) {
        alert('Invalid stock quantity. Please enter a non-negative number.');
        return;
      }
    }
    
    const confirmMessage = `Update stock from ${currentStock} to ${newStock}?`;
    if (!confirm(confirmMessage)) return;
    
    try {
      const res = await fetch(`/api/admin/products/${id}/stock`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ stock: newStock })
      });
      
      if (!res.ok) throw new Error('Stock update failed');
      
      const result = await res.json();
      alert(result.message || 'Stock updated successfully');
      loadProducts(); // Reload to see changes
      
    } catch (err) {
      console.error('Stock update error:', err);
      alert('Failed to update stock.');
    }
  }

  // Function to update thumbnail display
  function updateThumbnailDisplay() {
    const previewContainer = document.getElementById('thumbnailPreview');
    const countDisplay = document.getElementById('thumbnailCount');
    
    previewContainer.innerHTML = '';
    
    selectedThumbnails.forEach((file, index) => {
      const previewDiv = document.createElement('div');
      previewDiv.className = 'thumbnail-preview-item';
      
      // Create preview using FileReader
      const reader = new FileReader();
      reader.onload = function(e) {
        previewDiv.innerHTML = `
          <img src="${e.target.result}" alt="Thumbnail ${index + 1}" />
          <span class="thumbnail-filename">${file.name}</span>
          <button type="button" class="btn btn-sm btn-light remove-thumb" data-index="${index}">×</button>
        `;
        
        // Add remove functionality
        previewDiv.querySelector('.remove-thumb').addEventListener('click', function() {
          removeThumbnail(index);
        });
      };
      reader.readAsDataURL(file);
      
      previewContainer.appendChild(previewDiv);
    });
    
    // Update count display
    countDisplay.textContent = `${selectedThumbnails.length}/4 images selected`;
    countDisplay.style.color = selectedThumbnails.length === 4 ? '#28a745' : '#6c757d';
    
    // Enable/disable file input based on count
    const fileInput = document.getElementById('prodThumbnailsFiles');
    if (selectedThumbnails.length >= 4) {
      fileInput.disabled = true;
      document.getElementById('thumbnailUploadText').textContent = 'Maximum 4 images reached';
    } else {
      fileInput.disabled = false;
      document.getElementById('thumbnailUploadText').textContent = `Select up to ${4 - selectedThumbnails.length} more images`;
    }
  }

  // Function to remove thumbnail
  function removeThumbnail(index) {
    selectedThumbnails.splice(index, 1);
    updateThumbnailDisplay();
  }

  // Function to add thumbnails
  function addThumbnails(files) {
    const filesArray = Array.from(files);
    const remainingSlots = 4 - selectedThumbnails.length;
    
    if (filesArray.length > remainingSlots) {
      alert(`You can only add ${remainingSlots} more image(s). Currently have ${selectedThumbnails.length}/4.`);
      return;
    }
    
    // Validate each file
    for (let file of filesArray) {
      if (!file.type.startsWith('image/')) {
        alert(`File ${file.name} is not an image.`);
        return;
      }
      
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        alert(`File ${file.name} is too large. Maximum size is 5MB.`);
        return;
      }
    }
    
    // Add files to selected thumbnails
    selectedThumbnails.push(...filesArray);
    updateThumbnailDisplay();
    
    // Clear the file input
    document.getElementById('prodThumbnailsFiles').value = '';
  }

  // 2) "New Product" button
  newBtn.addEventListener('click', () => {
    form.reset();
    document.getElementById('productId').value = '';
    
    // Clear existing image previews
    document.getElementById('currentMainImg').src = '';
    document.getElementById('currentMainImg').style.display = 'none';
    document.getElementById('currentThumbs').innerHTML = '';
    
    // Reset thumbnail management
    selectedThumbnails = [];
    updateThumbnailDisplay();
    
    // Make main image required for new products
    document.getElementById('prodMainImgFile').required = true;
    
    // Set default stock to 0 for new products
    if (document.getElementById('prodStock')) {
      document.getElementById('prodStock').value = 0;
    }
    
    showModal();
  });

  // 3) Edit handler - ENHANCED with stock
  async function onEdit(ev) {
    const id = ev.currentTarget.dataset.id;
    try {
      const res = await fetch(`/api/admin/products/${id}`, { credentials: 'include' });
      if (!res.ok) throw new Error('Fetch failed');
      const p = await res.json();
      
      console.log('Fetched single product:', p);
      console.log('Thumbnails data:', p.thumbnails);
      
      // Populate form
      document.getElementById('productId').value = p.id || '';
      document.getElementById('prodName').value = p.name || '';
      document.getElementById('prodPrice').value = p.price || '';
      document.getElementById('prodWeight').value = p.weight || '';
      document.getElementById('prodCategory').value = p.category_key || '';
      document.getElementById('prodShortDesc').value = p.short_desc || '';
      document.getElementById('prodLongDesc').value = p.long_desc || '';
      
      // Set stock value if field exists
      if (document.getElementById('prodStock')) {
        document.getElementById('prodStock').value = p.stock || 0;
      }

      // Store existing filenames in hidden inputs
      document.getElementById('prodMainImgFilename').value = p.main_image || '';
      document.getElementById('prodThumbnailsFilenames').value = JSON.stringify(p.thumbnails || []);

      // Make main image optional for editing
      document.getElementById('prodMainImgFile').required = false;

      // Show current main image
      const currentMainImg = document.getElementById('currentMainImg');
      if (p.main_image) {
        currentMainImg.src = `/assets/img/product/${p.main_image}`;
        currentMainImg.style.display = 'block';
        currentMainImg.onerror = function() {
          console.error(`Failed to load main image: ${p.main_image}`);
          this.style.display = 'none';
        };
      } else {
        currentMainImg.style.display = 'none';
      }

      // Show current thumbnails
      const thumbsDiv = document.getElementById('currentThumbs');
      thumbsDiv.innerHTML = '';

      // Ensure p.thumbnails is an array
      let thumbs = [];
      
      if (Array.isArray(p.thumbnails)) {
        thumbs = p.thumbnails;
      } else if (typeof p.thumbnails === 'string') {
        try {
          thumbs = JSON.parse(p.thumbnails);
        } catch (e) {
          console.error('Failed to parse thumbnails JSON:', e);
          thumbs = [];
        }
      } else if (p.thumbnails) {
        if (Array.isArray(p.thumbnails)) {
          thumbs = p.thumbnails;
        } else if (typeof p.thumbnails === 'string') {
          try {
            thumbs = JSON.parse(p.thumbnails);
          } catch (e) {
            console.error('Failed to parse thumbnails JSON:', e);
            thumbs = [];
          }
        }
      }

      console.log('Processed thumbnails array:', thumbs);

      // Render each thumbnail
      if (thumbs && thumbs.length > 0) {
        thumbs.forEach((filename, index) => {
          if (filename && filename.trim()) {
            const img = document.createElement('img');
            img.src = `/assets/img/product/${filename}`;
            img.width = 60;
            img.height = 60;
            img.style.objectFit = 'cover';
            img.classList.add('rounded', 'border', 'me-2', 'mb-2');
            img.alt = `Thumbnail ${index + 1}`;
            
            // Add error handling for broken images
            img.onerror = function() {
              console.error(`Failed to load thumbnail: ${filename}`);
              this.style.display = 'none';
            };
            
            thumbsDiv.appendChild(img);
          }
        });
      } else {
        thumbsDiv.innerHTML = '<small class="text-muted">No thumbnails available</small>';
      }

      // Reset new thumbnail selection for editing
      selectedThumbnails = [];
      updateThumbnailDisplay();

      showModal();
    } catch (err) {
      console.error('Edit fetch error:', err);
      alert('Could not fetch product details.');
    }
  }

  // 4) Delete handler
  async function onDelete(ev) {
    const id = ev.currentTarget.dataset.id;
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (!res.ok) throw new Error('Delete failed');
      const result = await res.json();
      alert(result.message || 'Product deleted successfully');
      loadProducts();
    } catch (err) {
      console.error('Delete error:', err);
      alert('Failed to delete product.');
    }
  }

  // 5) Form submit → create or update - ENHANCED with stock
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData();
    const id = document.getElementById('productId').value;

    // Add text fields with validation
    const name = document.getElementById('prodName').value.trim();
    const price = document.getElementById('prodPrice').value;
    const weight = document.getElementById('prodWeight').value.trim();
    const category_key = document.getElementById('prodCategory').value.trim();
    const short_desc = document.getElementById('prodShortDesc').value.trim();
    const long_desc = document.getElementById('prodLongDesc').value.trim();
    const stock = document.getElementById('prodStock') ? document.getElementById('prodStock').value : 0;

    // Client-side validation
    if (!name || !price || !weight || !category_key || !short_desc || !long_desc) {
      alert('Please fill in all required fields.');
      return;
    }

    // Validate stock
    if (stock < 0) {
      alert('Stock quantity cannot be negative.');
      return;
    }

    formData.append('name', name);
    formData.append('price', price);
    formData.append('weight', weight);
    formData.append('category_key', category_key);
    formData.append('short_desc', short_desc);
    formData.append('long_desc', long_desc);
    formData.append('stock', stock);

    // If editing, pass along existing filenames for fallback
    if (id) {
      formData.append('existing_main_image', document.getElementById('prodMainImgFilename').value || '');
      formData.append('existing_thumbnails', document.getElementById('prodThumbnailsFilenames').value || '[]');
    }

    // Handle main image file
    const mainFileInput = document.getElementById('prodMainImgFile');
    if (mainFileInput.files.length > 0) {
      formData.append('main_image', mainFileInput.files[0]);
    }

    // Handle thumbnail files from our custom selection
    console.log('Selected thumbnail files:', selectedThumbnails.length);
    
    // Add each selected thumbnail file
    selectedThumbnails.forEach((file, index) => {
      formData.append('thumbnails', file);
      console.log(`Added thumbnail file ${index + 1}:`, file.name, `(${(file.size / 1024).toFixed(2)} KB)`);
    });

    // Validation for new products
    if (!id && mainFileInput.files.length === 0) {
      alert('Main image is required for new products.');
      return;
    }

    // Decide URL & method
    const url = id ? `/api/admin/products/${id}` : '/api/admin/products';
    const method = id ? 'PUT' : 'POST';

    try {
      console.log('Submitting form data...');
      console.log('Thumbnail files being sent:', selectedThumbnails.map(f => f.name));
      
      const res = await fetch(url, {
        method,
        credentials: 'include',
        body: formData
      });
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || `HTTP ${res.status}`);
      }
      
      const result = await res.json();
      console.log('Save successful:', result);
      alert(result.message || 'Product saved successfully');
      
      // Hide modal and reload
      bootstrap.Modal.getInstance(modal).hide();
      loadProducts();
      
    } catch (err) {
      console.error('Save failed:', err);
      alert(`Save failed: ${err.message}`);
    }
  });

  // Clean up modal on hide
  modal.addEventListener('hide.bs.modal', () => {
    if (document.activeElement && modal.contains(document.activeElement)) {
      document.activeElement.blur();
    }
  });
  
  // Enhanced file input change handler for thumbnails
  document.getElementById('prodThumbnailsFiles').addEventListener('change', function(e) {
    console.log('Thumbnail file input changed');
    if (e.target.files.length > 0) {
      addThumbnails(e.target.files);
    }
  });
  
  // Initial load
  loadProducts();
});