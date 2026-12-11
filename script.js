
// JM3 Collection - Shopify Integrated Storefront

document.addEventListener("DOMContentLoaded", function () {

  // MOBILE NAVIGATION
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", function () {
      mainNav.classList.toggle("show");
    });

    document.querySelectorAll("#mainNav a").forEach(function (link) {
      link.addEventListener("click", function () {
        mainNav.classList.remove("show");
      });
    });
  }

  // AUTOMATIC FOOTER YEAR
  const year = document.getElementById("year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // HIDE OLD CUSTOM SHOPPING CART
  const oldCartButton = document.getElementById("openCart");
  const oldCartDrawer = document.getElementById("cartDrawer");
  const oldDrawerBackdrop = document.getElementById("drawerBackdrop");
  const oldCheckout = document.getElementById("checkoutBackdrop");

  if (oldCartButton) oldCartButton.style.display = "none";
  if (oldCartDrawer) oldCartDrawer.style.display = "none";
  if (oldDrawerBackdrop) oldDrawerBackdrop.style.display = "none";
  if (oldCheckout) oldCheckout.style.display = "none";

  // HIDE OLD PRODUCT FILTERS
  const filters = document.getElementById("filters");

  if (filters) {
    filters.style.display = "none";
  }

  // REMOVE OLD PRODUCT GRID CONTENT
  const productGrid = document.getElementById("productGrid");

  if (productGrid) {
    productGrid.innerHTML = "";
  }

  // CLEAN UP OLD CART DATA
  localStorage.removeItem("jm3Cart");

});
