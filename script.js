/* JM3 COLLECTION — custom storefront powered by Shopify Storefront API */
document.addEventListener("DOMContentLoaded", () => {
  const SHOP_DOMAIN = "mc2w5c-xs.myshopify.com";
  const STOREFRONT_TOKEN = "9e9f3b82896a543aa9968ba29fdebb0e";
  const API_VERSION = "2026-10";
  const COLLECTION_GID = "gid://shopify/Collection/513748893914";
  const API_URL = `https://${SHOP_DOMAIN}/api/${API_VERSION}/graphql.json`;

  const grid = document.getElementById("productGrid");
  const status = document.getElementById("shopStatus");
  const drawer = document.getElementById("cartDrawer");
  const overlay = document.getElementById("cartOverlay");
  const cartItems = document.getElementById("cartItems");
  const cartCount = document.getElementById("cartCount");
  const subtotal = document.getElementById("cartSubtotal");
  const checkoutButton = document.getElementById("checkoutButton");
  let cart = null;

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");
  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const open = mainNav.classList.toggle("show");
      menuToggle.textContent = open ? "×" : "☰";
      menuToggle.setAttribute("aria-expanded", String(open));
    });
    mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      mainNav.classList.remove("show");
      menuToggle.textContent = "☰";
      menuToggle.setAttribute("aria-expanded", "false");
    }));
  }

  async function shopify(query, variables = {}) {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": STOREFRONT_TOKEN
      },
      body: JSON.stringify({ query, variables })
    });
    if (!response.ok) throw new Error(`Shopify request failed (${response.status}).`);
    const payload = await response.json();
    if (payload.errors?.length) throw new Error(payload.errors.map(e => e.message).join("; "));
    return payload.data;
  }

  function money(amount, currency = "PHP") {
    return new Intl.NumberFormat("en-PH", {
      style: "currency", currency, maximumFractionDigits: 2
    }).format(Number(amount || 0));
  }

  function escapeHtml(value = "") {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  function renderProducts(products) {
    if (!products.length) {
      status.textContent = "No products are currently available.";
      grid.innerHTML = "";
      return;
    }
    status.textContent = `${products.length} pieces to discover`;
    grid.innerHTML = products.map(product => {
      const variant = product.variants.nodes.find(item => item.availableForSale) || product.variants.nodes[0];
      const image = product.featuredImage?.url || "";
      const alt = product.featuredImage?.altText || product.title;
      const price = product.priceRange.minVariantPrice;
      return `
        <article class="product-card">
          <div class="product-photo">
            ${image ? `<img src="${escapeHtml(image)}" alt="${escapeHtml(alt)}" loading="lazy">` : '<div class="product-no-image">JM3 COLLECTION</div>'}
          </div>
          <div class="product-info">
            <h3>${escapeHtml(product.title)}</h3>
            <p class="product-price">${money(price.amount, price.currencyCode)}</p>
            <button class="add-to-bag" type="button" data-variant-id="${escapeHtml(variant?.id || "")}" ${!variant?.availableForSale ? "disabled" : ""}>
              ${variant?.availableForSale ? "ADD TO BAG" : "SOLD OUT"}
            </button>
          </div>
        </article>`;
    }).join("");
  }

  async function loadProducts() {
    const query = `query CollectionProducts($id: ID!) {
      collection(id: $id) {
        products(first: 50) {
          nodes {
            id title handle
            featuredImage { url altText }
            priceRange { minVariantPrice { amount currencyCode } }
            variants(first: 20) { nodes { id availableForSale } }
          }
        }
      }
    }`;
    try {
      const data = await shopify(query, { id: COLLECTION_GID });
      const products = data.collection?.products?.nodes || [];
      renderProducts(products);
    } catch (error) {
      console.error(error);
      status.textContent = "We couldn't load the collection. Please refresh or contact us.";
      grid.innerHTML = '<p class="shop-error">Our collection is temporarily unavailable. Please try again shortly.</p>';
    }
  }

  const CART_FIELDS = `
    id checkoutUrl
    cost { subtotalAmount { amount currencyCode } }
    lines(first: 50) {
      nodes {
        id quantity
        merchandise {
          ... on ProductVariant {
            id title
            product { title featuredImage { url altText } }
            price { amount currencyCode }
          }
        }
      }
    }`;

  function setDrawer(open) {
    drawer.classList.toggle("is-open", open);
    overlay.classList.toggle("is-visible", open);
    drawer.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("cart-is-open", open);
  }
  document.getElementById("cartOpen").addEventListener("click", () => setDrawer(true));
  document.getElementById("cartClose").addEventListener("click", () => setDrawer(false));
  overlay.addEventListener("click", () => setDrawer(false));

  function renderCart() {
    const lines = cart?.lines?.nodes || [];
    const count = lines.reduce((sum, line) => sum + line.quantity, 0);
    cartCount.textContent = count;
    checkoutButton.disabled = !lines.length;
    if (!lines.length) {
      cartItems.innerHTML = '<p class="cart-empty">Your bag is waiting for something beautiful.</p>';
      subtotal.textContent = money(0);
      return;
    }
    cartItems.innerHTML = lines.map(line => {
      const variant = line.merchandise;
      const image = variant.product.featuredImage?.url || "";
      return `
        <div class="cart-line">
          ${image ? `<img src="${escapeHtml(image)}" alt="${escapeHtml(variant.product.title)}">` : '<div class="cart-line-placeholder"></div>'}
          <div class="cart-line-details">
            <strong>${escapeHtml(variant.product.title)}</strong>
            <span>${money(variant.price.amount, variant.price.currencyCode)}</span>
            <div class="quantity-control">
              <button type="button" data-cart-action="decrease" data-line-id="${escapeHtml(line.id)}" aria-label="Decrease quantity">−</button>
              <span>${line.quantity}</span>
              <button type="button" data-cart-action="increase" data-line-id="${escapeHtml(line.id)}" aria-label="Increase quantity">+</button>
              <button type="button" class="remove-line" data-cart-action="remove" data-line-id="${escapeHtml(line.id)}">Remove</button>
            </div>
          </div>
        </div>`;
    }).join("");
    const total = cart.cost?.subtotalAmount;
    subtotal.textContent = total ? money(total.amount, total.currencyCode) : "";
  }

  async function refreshCart() {
    if (!cart?.id) return renderCart();
    const query = `query CartDetails($id: ID!) { cart(id: $id) { ${CART_FIELDS} } }`;
    const data = await shopify(query, { id: cart.id });
    cart = data.cart;
    renderCart();
  }

  async function addToCart(variantId, button) {
    if (!variantId) return;
    const original = button.textContent;
    button.disabled = true;
    button.textContent = "ADDING...";
    try {
      let data;
      if (cart?.id) {
        data = await shopify(`mutation AddToCart($cartId: ID!, $lines: [CartLineInput!]!) {
          cartLinesAdd(cartId: $cartId, lines: $lines) { cart { ${CART_FIELDS} } userErrors { message } }
        }`, { cartId: cart.id, lines: [{ merchandiseId: variantId, quantity: 1 }] });
        const result = data.cartLinesAdd;
        if (result.userErrors?.length) throw new Error(result.userErrors.map(e => e.message).join("; "));
        cart = result.cart;
      } else {
        data = await shopify(`mutation CreateCart($input: CartInput!) {
          cartCreate(input: $input) { cart { ${CART_FIELDS} } userErrors { message } }
        }`, { input: { lines: [{ merchandiseId: variantId, quantity: 1 }] } });
        const result = data.cartCreate;
        if (result.userErrors?.length) throw new Error(result.userErrors.map(e => e.message).join("; "));
        cart = result.cart;
      }
      localStorage.setItem("jm3CartId", cart.id);
      renderCart();
      setDrawer(true);
      button.textContent = "ADDED";
      setTimeout(() => { button.textContent = original; button.disabled = false; }, 900);
    } catch (error) {
      console.error(error);
      button.textContent = "TRY AGAIN";
      button.disabled = false;
      alert(error.message || "Unable to add this item. Please try again.");
    }
  }

  grid.addEventListener("click", event => {
    const button = event.target.closest(".add-to-bag");
    if (button && !button.disabled) addToCart(button.dataset.variantId, button);
  });

  cartItems.addEventListener("click", async event => {
    const button = event.target.closest("[data-cart-action]");
    if (!button || !cart?.id) return;
    const lineId = button.dataset.lineId;
    const line = cart.lines.nodes.find(item => item.id === lineId);
    if (!line) return;
    button.disabled = true;
    try {
      if (button.dataset.cartAction === "remove" || (button.dataset.cartAction === "decrease" && line.quantity === 1)) {
        const data = await shopify(`mutation RemoveCartLine($cartId: ID!, $lineIds: [ID!]!) {
          cartLinesRemove(cartId: $cartId, lineIds: $lineIds) { cart { ${CART_FIELDS} } userErrors { message } }
        }`, { cartId: cart.id, lineIds: [lineId] });
        if (data.cartLinesRemove.userErrors?.length) throw new Error(data.cartLinesRemove.userErrors[0].message);
        cart = data.cartLinesRemove.cart;
      } else {
        const quantity = line.quantity + (button.dataset.cartAction === "increase" ? 1 : -1);
        const data = await shopify(`mutation UpdateCartLine($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
          cartLinesUpdate(cartId: $cartId, lines: $lines) { cart { ${CART_FIELDS} } userErrors { message } }
        }`, { cartId: cart.id, lines: [{ id: lineId, quantity }] });
        if (data.cartLinesUpdate.userErrors?.length) throw new Error(data.cartLinesUpdate.userErrors[0].message);
        cart = data.cartLinesUpdate.cart;
      }
      renderCart();
      if (!cart.lines.nodes.length) localStorage.removeItem("jm3CartId");
    } catch (error) {
      console.error(error);
      alert(error.message || "Unable to update your bag.");
      button.disabled = false;
    }
  });

  checkoutButton.addEventListener("click", () => {
    if (cart?.checkoutUrl) window.location.href = cart.checkoutUrl;
  });

  async function restoreCart() {
    const savedId = localStorage.getItem("jm3CartId");
    if (!savedId) return renderCart();
    try {
      const query = `query RestoreCart($id: ID!) { cart(id: $id) { ${CART_FIELDS} } }`;
      const data = await shopify(query, { id: savedId });
      cart = data.cart;
      if (!cart || !cart.lines.nodes.length) {
        localStorage.removeItem("jm3CartId");
        cart = null;
      }
      renderCart();
    } catch (error) {
      console.warn("Saved cart could not be restored.", error);
      localStorage.removeItem("jm3CartId");
      cart = null;
      renderCart();
    }
  }

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const targetId = link.getAttribute("href");
      const target = targetId && targetId !== "#" ? document.querySelector(targetId) : null;
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        history.replaceState(null, "", targetId);
      }
    });
  });

  loadProducts();
  restoreCart();
});
