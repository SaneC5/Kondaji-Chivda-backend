document.addEventListener("DOMContentLoaded", function () {
  const sidebarToggle = document.getElementById("sidebarToggle");
  const sidebar = document.getElementById("sidebar");
  const sidebarOverlay = document.getElementById("sidebarOverlay");
  const mainContent = document.getElementById("mainContent");

  function toggleSidebar() {
    sidebar.classList.toggle("active");
    sidebarOverlay.classList.toggle("active");
  }

  function closeSidebar() {
    sidebar.classList.remove("active");
    sidebarOverlay.classList.remove("active");
  }

  sidebarToggle.addEventListener("click", toggleSidebar);
  sidebarOverlay.addEventListener("click", closeSidebar);

  // Close sidebar when clicking on nav links on mobile
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      if (window.innerWidth < 992) {
        closeSidebar();
      }
    });
  });

  // Handle responsive behavior
  function handleResize() {
    if (window.innerWidth >= 992) {
      closeSidebar();
    }
  }

  window.addEventListener("resize", handleResize);
});


//WLCM PART IN ADMIN
fetch("/api/user")
  .then((r) => r.json())
  .then((u) => {
    if (u && u.is_admin === 1) {
      const welcome = document.getElementById("welcomeAdmin");
      if (welcome) welcome.innerText = "Welcome, " + u.name;
    }
  });
