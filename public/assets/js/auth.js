document.addEventListener("DOMContentLoaded", () => {
  fetch('/api/user')
    .then(res => res.json())
    .then(user => {
      const authSection = document.getElementById('auth-section');
      if (user) {
        const photo = user.photo || 'assets/img/loginuser.png'; // fallback
        authSection.innerHTML = `
          <div style="display: flex; align-items: center; gap: 8px;">
            <img src="${photo}" alt="profile" style="width: 25px; height: 25px; border-radius: 50%; border: 1px solid white;background-color:white;">
            <span>${user.name}</span>
            <a href="/logout" style="margin-left: 10px;"> <span style="font-size: 15px; font-weight: bold;">|</span>  <img src="assets/img/power-off.png" style="width:20px;"></a>
          </div>`;
      } else {
        authSection.innerHTML = `<a href="/auth/google?prompt=select_account"><i class="flaticon-user-2"></i> Login</a>`;
      }
    });
});
