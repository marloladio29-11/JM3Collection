/* JM3 COLLECTION — Shopify Storefront API + custom cart */
document.addEventListener("DOMContentLoaded", () => {
  const SHOP_DOMAIN = "mc2w5c-xs.myshopify.com";
  const STOREFRONT_TOKEN = "9e9f3b82896a543aa9968ba29fdebb0e";
  const API_VERSION = "2026-10";
  const COLLECTION_GID = "gid://shopify/Collection/513748893914";
  const API_URL = "https://" + SHOP_DOMAIN + "/api/" + API_VERSION + "/graphql.json";

  const $ = (selector) => document.querySelector(selector);
  const grid = $("#productGrid");
  const status = $("#shopStatus");
  const loadMoreButton = $("#loadMoreButton");
  const drawer = $("#cartDrawer");
  const overlay = $("#cartOverlay");
  const cartItems = $("#cartItems");
  const cartCount = $("#cartCount");
  const subtotal = $("#cartSubtotal");
  const checkoutButton = $("#checkoutButton");
  let cart = null;
  let productCursor = null;
  let hasNextPage = false;
  let isLoadingProducts = false;

  $("#year").textContent = new Date().getFullYear();

  async function shopify(query, variables = {}) {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": STOREFRONT_TOKEN
      },
      body: JSON.stringify({ query, variables })
    });
    if (!response.ok) throw new Error("Shopify request failed (" + response.status + ").");
    const payload = await response.json();
    if (payload.errors && payload.errors.length) {
      throw new Error(payload.errors.map(error => error.message).join("; "));
    }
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

  function productMarkup(product) {
    const variants = product.variants.nodes || [];
    const variant = variants.find(item => item.availableForSale) || variants[0];
    const image = product.featuredImage ? product.featuredImage.url : "";
    const alt = product.featuredImage && product.featuredImage.altText
      ? product.featuredImage.altText : product.title;
    const price = product.priceRange.minVariantPrice;
    return \`
      <article class="product-card">
        <div class="product-photo">
          \${image
            ? \`<img src="\${escapeHtml(image)}" alt="\${escapeHtml(alt)}" loading="lazy">\`
            : '<div class="product-no-image">JM3 COLLECTION</div>'}
        </div>
        <div class="product-info">
          <h3>\${escapeHtml(product.title)}</h3>
          <p class="product-price">\${money(price.amount, price.currencyCode)}</p>
          <button class="add-to-bag" type="button"
            data-variant-id="\${escapeHtml(variant ? variant.id : "")}"
            \${!variant || !variant.availableForSale ? "disabled" : ""}>
            \${variant && variant.availableForSale ? "ADD TO BAG" : "SOLD OUT"}
          </button>
        </div>
      </article>\`;
  }

  async function loadProducts(append = false) {
    if (isLoadingProducts || (append && !hasNextPage)) return;
    isLoadingProducts = true;
    loadMoreButton.disabled = true;
    loadMoreButton.textContent = "LOADING...";
    if (!append) status.textContent = "Loading our collection...";
    const query = \`query CollectionProducts($id: ID!, $after: String) {
      collection(id: $id) {
        products(first: 24, after: $after) {
          edges {
            cursor
            node {
              id title handle
              featuredImage { url altText }
              priceRange { minVariantPrice { amount currencyCode } }
              variants(first: 20) { nodes { id availableForSale } }
            }
          }
          pageInfo { hasNextPage endCursor }
        }
      }
    }\`;
    try {
      const data = await shopify(query, {
        id: COLLECTION_GID,
        after: append ? productCursor : null
      });
      const connection = data.collection && data.collection.products;
      const edges = connection ? connection.edges : [];
      const products = edges.map(edge => edge.node);
      if (!append) grid.innerHTML = "";
      if (!products.length && !append) {
        status.textContent = "No products are currently available.";
      } else {
        grid.insertAdjacentHTML("beforeend", products.map(productMarkup).join(""));
        const totalLoaded = grid.querySelectorAll(".product-card").length;
        status.textContent = totalLoaded + " pieces loaded";
      }
      hasNextPage = Boolean(connection && connection.pageInfo.hasNextPage);
      productCursor = connection ? connection.pageInfo.endCursor : null;
      loadMoreButton.hidden = !hasNextPage;
    } catch (error) {
      console.error(error);
      status.textContent = "We couldn't load the collection. Please refresh or contact us.";
      if (!append) grid.innerHTML = '<p class="shop-error">Our collection is temporarily unavailable. Please try again shortly.</p>';
    } finally {
      isLoadingProducts = false;
      loadMoreButton.disabled = false;
      loadMoreButton.textContent = "Load More Products";
    }
  }

  const CART_FIELDS = \`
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
    }\`;

  function setDrawer(open) {
    drawer.classList.toggle("is-open", open);
    overlay.classList.toggle("is-visible", open);
    drawer.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("cart-is-open", open);
    if (open) $("#cartClose").focus();
    else $("#cartOpen").focus();
  }

  $("#cartOpen").addEventListener("click", () => setDrawer(true));
  $("#cartClose").addEventListener("click", () => setDrawer(false));
  overlay.addEventListener("click", () => setDrawer(false));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && drawer.classList.contains("is-open")) setDrawer(false);
  });

  function renderCart() {
    const lines = cart && cart.lines ? cart.lines.nodes : [];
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
      const product = variant.product;
      const image = product.featuredImage ? product.featuredImage.url : "";
      return \`
        <div class="cart-line">
          \${image
            ? \`<img src="\${escapeHtml(image)}" alt="\${escapeHtml(product.title)}">\`
            : '<div class="cart-line-placeholder"></div>'}
          <div class="cart-line-details">
            <strong>\${escapeHtml(product.title)}</strong>
            <span>\${money(variant.price.amount, variant.price.currencyCode)}</span>
            <div class="quantity-control">
              <button type="button" data-cart-action="decrease" data-line-id="\${escapeHtml(line.id)}" aria-label="Decrease quantity">−</button>
              <span>\${line.quantity}</span>
              <button type="button" data-cart-action="increase" data-line-id="\${escapeHtml(line.id)}" aria-label="Increase quantity">+</button>
              <button type="button" class="remove-line" data-cart-action="remove" data-line-id="\${escapeHtml(line.id)}">Remove</button>
            </div>
          </div>
        </div>\`;
    }).join("");
    const total = cart.cost && cart.cost.subtotalAmount;
    subtotal.textContent = total ? money(total.amount, total.currencyCode) : money(0);
  }

  async function addToCart(variantId, button) {
    if (!variantId) return;
    const original = button.textContent;
    button.disabled = true;
    button.textContent = "ADDING...";
    try {
      let data;
      if (cart && cart.id) {
        data = await shopify(\`mutation AddToCart($cartId: ID!, $lines: [CartLineInput!]!) {
          cartLinesAdd(cartId: $cartId, lines: $lines) {
            cart { \${CART_FIELDS} }
            userErrors { message }
          }
        }\`, { cartId: cart.id, lines: [{ merchandiseId: variantId, quantity: 1 }] });
        const result = data.cartLinesAdd;
        if (result.userErrors.length) throw new Error(result.userErrors.map(item => item.message).join("; "));
        cart = result.cart;
      } else {
        data = await shopify(\`mutation CreateCart($input: CartInput!) {
          cartCreate(input: $input) {
            cart { \${CART_FIELDS} }
            userErrors { message }
          }
        }\`, { input: { lines: [{ merchandiseId: variantId, quantity: 1 }] } });
        const result = data.cartCreate;
        if (result.userErrors.length) throw new Error(result.userErrors.map(item => item.message).join("; "));
        cart = result.cart;
      }
      localStorage.setItem("jm3CartId", cart.id);
      renderCart();
      setDrawer(true);
      button.textContent = "ADDED";
      window.setTimeout(() => {
        button.textContent = original;
        button.disabled = false;
      }, 900);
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
  loadMoreButton.addEventListener("click", () => loadProducts(true));

  cartItems.addEventListener("click", async event => {
    const button = event.target.closest("[data-cart-action]");
    if (!button || !cart || !cart.id) return;
    const lineId = button.dataset.lineId;
    const line = cart.lines.nodes.find(item => item.id === lineId);
    if (!line) return;
    button.disabled = true;
    try {
      if (button.dataset.cartAction === "remove" ||
          (button.dataset.cartAction === "decrease" && line.quantity === 1)) {
        const data = await shopify(\`mutation RemoveCartLine($cartId: ID!, $lineIds: [ID!]!) {
          cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
            cart { \${CART_FIELDS} }
            userErrors { message }
          }
        }\`, { cartId: cart.id, lineIds: [lineId] });
        const result = data.cartLinesRemove;
        if (result.userErrors.length) throw new Error(result.userErrors[0].message);
        cart = result.cart;
      } else {
        const quantity = line.quantity + (button.dataset.cartAction === "increase" ? 1 : -1);
        const data = await shopify(\`mutation UpdateCartLine($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
          cartLinesUpdate(cartId: $cartId, lines: $lines) {
            cart { \${CART_FIELDS} }
            userErrors { message }
          }
        }\`, { cartId: cart.id, lines: [{ id: lineId, quantity }] });
        const result = data.cartLinesUpdate;
        if (result.userErrors.length) throw new Error(result.userErrors[0].message);
        cart = result.cart;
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
    if (cart && cart.checkoutUrl) window.location.href = cart.checkoutUrl;
  });

  async function restoreCart() {
    const savedId = localStorage.getItem("jm3CartId");
    if (!savedId) return renderCart();
    try {
      const data = await shopify(\`query RestoreCart($id: ID!) {
        cart(id: $id) { \${CART_FIELDS} }
      }\`, { id: savedId });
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

  const menuToggle = $("#menuToggle");
  const mainNav = $("#mainNav");
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("show");
    menuToggle.textContent = isOpen ? "×" : "☰";
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  });
  mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    mainNav.classList.remove("show");
    menuToggle.textContent = "☰";
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  }));

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const id = link.getAttribute("href");
      const target = id && id !== "#" ? document.querySelector(id) : null;
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        history.replaceState(null, "", id);
      }
    });
  });

  loadProducts(false);
  restoreCart();
});