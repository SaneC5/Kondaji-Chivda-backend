// public/assets/js/admin/users.js

document.addEventListener('DOMContentLoaded', () => {
  loadUsers();
});

async function loadUsers() {
  try {
    // ① tell fetch not to auto-follow redirects, and ensure cookies go out
    const res = await fetch('/api/admin/users', {
      credentials: 'include',
      redirect: 'manual'
    });

    // ② if the server sent a redirect (302) back, or we got HTML instead of JSON, send the user to /admin/login
    if (res.status === 302 || !res.headers.get('content-type')?.includes('application/json')) {
      window.location.href = '/admin/login';
      return;
    }

    // ③ still handle explicit 401/403
    if (res.status === 401 || res.status === 403) {
      window.location.href = '/admin/login';
      return;
    }

    // ④ only now parse JSON
    const users = await res.json();
    const tbody = document.querySelector('#usersTable tbody');
    tbody.innerHTML = '';

    users.forEach(u => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${u.uid}</td>
        <td>${u.name}</td>
        <td>${u.email}</td>
        <td>${u.is_admin ? 'Yes' : 'No'}</td>
        <td>${u.is_admin ? `<button class="btn btn-sm btn-secondary" disabled title="Cannot delete admin">Admin</button>` : `<button class="btn btn-sm btn-danger delete-btn" data-uid="${u.uid}">Delete</button>`} </td>
      `;
      tbody.appendChild(tr);
    });

    // Attach event listeners AFTER rows exist
    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', () => deleteUser(btn.dataset.uid));
    });
  } catch (err) {
    console.error('Error loading users:', err);
    alert('Could not load users. Please ensure you are logged in as admin.');
  }
}


async function changeRole(uid, action) {
  try {
    let endpoint;
    if (action === 'promote') {
      endpoint = `/api/admin/users/${uid}/promote`;
    } else {
      endpoint = `/api/admin/users/${uid}/demote`;
    }
    const res = await fetch(endpoint, { method: 'PUT' });

    // If session expired, redirect to login
    if (res.status === 302 || res.status === 401) {
      window.location.href = '/admin/login';
      return;
    }
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to change role');
    }
    loadUsers(); // refresh
  } catch (err) {
    alert(err.message);
  }
}

async function deleteUser(uid) {
  if (!confirm('Are you sure you want to delete this user?')) return;
  try {
    const res = await fetch(`/api/admin/users/${uid}`, { method: 'DELETE' });
    // If not authorized, redirect to login
    if (res.status === 302 || res.status === 401) {
      window.location.href = '/admin/login';
      return;
    }
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to delete user');
    }
    loadUsers();
  } catch (err) {
    alert(err.message);
  }
}
