
/* =========================================
   JM3 COLLECTION
   Website Interactions
========================================= */

document.addEventListener("DOMContentLoaded", function () {

  // AUTOMATIC FOOTER YEAR
  const year = document.getElementById("year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // MOBILE NAVIGATION
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");

  if (menuToggle && mainNav) {

    menuToggle.addEventListener("click", function () {
      const isOpen = mainNav.classList.toggle("show");

      menuToggle.textContent = isOpen ? "×" : "☰";
      menuToggle.setAttribute("aria-expanded", isOpen);
    });

    // CLOSE MENU AFTER CLICKING A LINK
    const navLinks = mainNav.querySelectorAll("a");

    navLinks.forEach(function (link) {

      link.addEventListener("click", function () {
        mainNav.classList.remove("show");
        menuToggle.textContent = "☰";
        menuToggle.setAttribute("aria-expanded", "false");
      });

    });

  }

  // CLOSE MOBILE MENU WHEN CLICKING OUTSIDE
  document.addEventListener("click", function (event) {

    if (
      mainNav &&
      menuToggle &&
      !mainNav.contains(event.target) &&
      !menuToggle.contains(event.target)
    ) {
      mainNav.classList.remove("show");
      menuToggle.textContent = "☰";
      menuToggle.setAttribute("aria-expanded", "false");
    }

  });

  // SMOOTH SCROLL FOR INTERNAL LINKS
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {

    link.addEventListener("click", function (event) {

      const targetId = link.getAttribute("href");

      if (targetId && targetId !== "#") {

        const target = document.querySelector(targetId);

        if (target) {
          event.preventDefault();

          target.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });

          history.replaceState(null, "", targetId);
        }

      }

    });

  });

});
