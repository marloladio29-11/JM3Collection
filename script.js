// JM3 Collection storefront
// IMPORTANT: Product names, prices and photos below are editable sample catalog entries.
// Replace them with JM3's confirmed products, prices and product photos before publishing.

const products = [
  {id:1,name:"Classic Silver Necklace",category:"Necklaces",price:399,image:"https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=700&q=80",tag:"Everyday favorite"},
  {id:2,name:"Golden Layered Necklace",category:"Necklaces",price:449,image:"https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=700&q=80",tag:"New look"},
  {id:3,name:"Everyday Charm Bracelet",category:"Bracelets",price:299,image:"https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=700&q=80",tag:""},
  {id:4,name:"Gold Link Bracelet",category:"Bracelets",price:349,image:"https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=700&q=80",tag:""},
  {id:5,name:"Minimalist Stud Earrings",category:"Earrings",price:199,image:"https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=700&q=80",tag:"Best seller"},
  {id:6,name:"Classic Hoop Earrings",category:"Earrings",price:249,image:"https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=700&q=80",tag:""},
  {id:7,name:"JM3 Luxe Jewelry Set",category:"Sets",price:699,image:"https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=700&q=80",tag:"Complete set"},
  {id:8,name:"Silver Necklace Gift Set",category:"Sets",price:749,image:"https://images.unsplash.com/photo-1602173574767-37ac01994b2a?auto=format&fit=crop&w=700&q=80",tag:"Gift idea"}
];

const money = value => new Intl.NumberFormat("en-PH",{style:"currency",currency:"PHP"}).format(value);
let cart = JSON.parse(localStorage.getItem("jm3Cart") || "[]");
const productGrid = document.getElementById("productGrid");
const cartDrawer = document.getElementById("cartDrawer");
const drawerBackdrop = document.getElementById("drawerBackdrop");
const checkoutBackdrop = document.getElementById("checkoutBackdrop");
const toast = document.getElementById("toast");

function saveCart(){localStorage.setItem("jm3Cart",JSON.stringify(cart));renderCart();}
function showToast(message){toast.textContent=message;toast.classList.add("show");setTimeout(()=>toast.classList.remove("show"),2200);}
function renderProducts(category="All"){
  const shown=category==="All"?products:products.filter(p=>p.category===category);
  productGrid.innerHTML=shown.map(p=>`
    <article class="product-card">
      <div class="product-image"><img src="${p.image}" alt="${p.name}" loading="lazy">${p.tag?`<span class="product-category" style="position:absolute;top:12px;left:12px;background:#fffdf9;padding:7px 9px">${p.tag}</span>`:""}
        <button class="add-button" data-add="${p.id}">Add to bag +</button>
      </div>
      <div class="product-info"><div class="product-category">${p.category}</div><h3 class="product-name">${p.name}</h3><div class="product-price">${money(p.price)}</div></div>
    </article>`).join("");
}
function addToCart(id){
  const item=cart.find(x=>x.id===id);
  if(item)item.qty++;else cart.push({id,qty:1});
  saveCart();showToast("Added to your bag");
}
function cartTotal(){return cart.reduce((sum,item)=>{const p=products.find(x=>x.id===item.id);return sum+(p?p.price*item.qty:0);},0);}
function renderCart(){
  const count=cart.reduce((s,x)=>s+x.qty,0);
  document.getElementById("cartCount").textContent=count;
  document.getElementById("cartSubtotal").textContent=money(cartTotal());
  document.getElementById("checkoutSubtotal").textContent=money(cartTotal());
  if(!cart.length){document.getElementById("cartItems").innerHTML='<div class="empty-cart">Your bag is waiting for something lovely.<br>Explore our collection to get started.</div>';return;}
  document.getElementById("cartItems").innerHTML=cart.map(item=>{
    const p=products.find(x=>x.id===item.id);if(!p)return "";
    return `<div class="cart-row"><img src="${p.image}" alt="${p.name}"><div><h3>${p.name}</h3><div class="price">${money(p.price)}</div><div class="qty-controls"><button data-qty="${p.id}" data-change="-1" aria-label="Decrease quantity">−</button><span>${item.qty}</span><button data-qty="${p.id}" data-change="1" aria-label="Increase quantity">+</button></div></div><button class="remove-item" data-remove="${p.id}">Remove</button></div>`;
  }).join("");
}
function openCart(){cartDrawer.classList.add("open");drawerBackdrop.classList.add("show");cartDrawer.setAttribute("aria-hidden","false");}
function closeCart(){cartDrawer.classList.remove("open");drawerBackdrop.classList.remove("show");cartDrawer.setAttribute("aria-hidden","true");}
document.getElementById("filters").addEventListener("click",e=>{const btn=e.target.closest("[data-category]");if(!btn)return;document.querySelectorAll(".filter").forEach(x=>x.classList.remove("active"));btn.classList.add("active");renderProducts(btn.dataset.category);});
productGrid.addEventListener("click",e=>{const btn=e.target.closest("[data-add]");if(btn)addToCart(Number(btn.dataset.add));});
document.getElementById("cartItems").addEventListener("click",e=>{
  const qty=e.target.closest("[data-qty]");const remove=e.target.closest("[data-remove]");
  if(qty){const id=Number(qty.dataset.qty),item=cart.find(x=>x.id===id);if(item){item.qty+=Number(qty.dataset.change);if(item.qty<=0)cart=cart.filter(x=>x.id!==id);saveCart();}}
  if(remove){cart=cart.filter(x=>x.id!==Number(remove.dataset.remove));saveCart();}
});
document.getElementById("openCart").addEventListener("click",openCart);
document.getElementById("closeCart").addEventListener("click",closeCart);
document.getElementById("continueShopping").addEventListener("click",closeCart);
drawerBackdrop.addEventListener("click",closeCart);
document.getElementById("checkoutButton").addEventListener("click",()=>{
  if(!cart.length){showToast("Your bag is empty");return;}
  closeCart();checkoutBackdrop.classList.add("show");
});
document.getElementById("closeCheckout").addEventListener("click",()=>checkoutBackdrop.classList.remove("show"));
checkoutBackdrop.addEventListener("click",e=>{if(e.target===checkoutBackdrop)checkoutBackdrop.classList.remove("show");});
document.getElementById("checkoutForm").addEventListener("submit",e=>{
  e.preventDefault();if(!cart.length){showToast("Your bag is empty");return;}
  const data=new FormData(e.currentTarget);
  const lines=cart.map(item=>{const p=products.find(x=>x.id===item.id);return `• ${p.name} x${item.qty} — ${money(p.price*item.qty)}`;}).join("\n");
  const message=`Hello JM3 Collection! I would like to place an order:\n\n${lines}\n\nSubtotal: ${money(cartTotal())}\n\nCUSTOMER DETAILS\nName: ${data.get("name")}\nMobile: ${data.get("phone")}\nDelivery address: ${data.get("address")}\nPayment preference: ${data.get("payment")}\nOrder notes: ${data.get("notes")||"None"}\n\nPlease confirm product availability, delivery fee, and payment instructions. Thank you!`;
  const url="https://wa.me/639206658278?text="+encodeURIComponent(message);
  window.open(url,"_blank","noopener");
  showToast("Your order message is ready in WhatsApp");
});
document.getElementById("menuToggle").addEventListener("click",()=>document.getElementById("mainNav").classList.toggle("show"));
document.querySelectorAll("#mainNav a").forEach(a=>a.addEventListener("click",()=>document.getElementById("mainNav").classList.remove("show")));
document.getElementById("year").textContent=new Date().getFullYear();
renderProducts();renderCart();
