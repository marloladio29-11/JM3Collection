// ====== EDIT THESE ======
const WHATSAPP_NUMBER = "639170000000"; // country code + number, digits only (no + or spaces)
const STORE_NAME = "LUMÉ Jewelry";
// ========================

const PRODUCTS = [
  {id:1,name:"Everyday Chunky Hoops",cat:"Earrings",price:1290,type:"hoop"},
  {id:2,name:"Dainty Gold Hoops",cat:"Earrings",price:890,type:"hoop"},
  {id:3,name:"Pearl Drop Studs",cat:"Earrings",price:990,type:"stud"},
  {id:4,name:"Crestata Pearl Pendant",cat:"Necklaces",price:1890,type:"pendant"},
  {id:5,name:"Slim Chain Necklace",cat:"Necklaces",price:1490,type:"pendant"},
  {id:6,name:"Initial Charm Necklace",cat:"Necklaces",price:1690,type:"pendant"},
  {id:7,name:"Möbius Infinity Band",cat:"Rings",price:2290,type:"ring"},
  {id:8,name:"Stackable Twist Ring",cat:"Rings",price:1190,type:"ring"},
  {id:9,name:"Signet Dome Ring",cat:"Rings",price:1590,type:"ring"},
  {id:10,name:"Tennis Bracelet",cat:"Bracelets",price:2490,type:"bracelet"},
  {id:11,name:"Paperclip Chain Bracelet",cat:"Bracelets",price:1390,type:"bracelet"},
  {id:12,name:"Cuff Bangle",cat:"Bracelets",price:1790,type:"bracelet"}
];
const CATS = ["All","Necklaces","Earrings","Rings","Bracelets"];
const G = 'stroke="#b8935a" fill="none" stroke-width="6" stroke-linecap="round"';
const ART = {
  hoop:`<svg viewBox="0 0 100 100"><circle cx="50" cy="55" r="30" ${G}/><circle cx="50" cy="25" r="4" fill="#b8935a"/></svg>`,
  stud:`<svg viewBox="0 0 100 100"><circle cx="50" cy="40" r="14" fill="#fff" stroke="#d9c9a8" stroke-width="3"/><path d="M50 54v22" ${G}/><circle cx="50" cy="82" r="5" fill="#b8935a"/></svg>`,
  pendant:`<svg viewBox="0 0 100 100"><path d="M18 22q32 60 64 0" ${G} stroke-width="3"/><circle cx="50" cy="62" r="11" fill="#fff" stroke="#b8935a" stroke-width="3"/></svg>`,
  ring:`<svg viewBox="0 0 100 100"><ellipse cx="50" cy="58" rx="26" ry="28" ${G} stroke-width="8"/><circle cx="50" cy="28" r="7" fill="#fff" stroke="#b8935a" stroke-width="3"/></svg>`,
  bracelet:`<svg viewBox="0 0 100 100"><ellipse cx="50" cy="50" rx="34" ry="26" ${G} stroke-dasharray="1 9" stroke-width="7"/><ellipse cx="50" cy="50" rx="34" ry="26" ${G} stroke-width="1.5"/></svg>`
};
const peso = n => "₱" + n.toLocaleString("en-PH");
const $ = id => document.getElementById(id);
const esc = s => s.replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

let cart = [];
try { cart = JSON.parse(localStorage.getItem("lume-cart")) || []; } catch(e) {}
let activeCat = "All";

function renderFilters(){
  $("filters").innerHTML = CATS.map(c => `<button class="chip" aria-pressed="${c===activeCat}" data-cat="${c}">${c}</button>`).join("");
}
function renderProducts(){
  const q = $("search").value.trim().toLowerCase();
  const list = PRODUCTS.filter(p => (activeCat==="All"||p.cat===activeCat) && (p.name+" "+p.cat).toLowerCase().includes(q));
  $("grid").innerHTML = list.map(p => `<article class="card"><div class="art">${ART[p.type]}</div><div class="info"><span class="cat">${p.cat}</span><h3>${esc(p.name)}</h3><span class="price">${peso(p.price)}</span><button class="btn" data-add="${p.id}">Add to cart</button></div></article>`).join("");
  $("empty").hidden = list.length > 0;
}
function save(){ try{ localStorage.setItem("lume-cart", JSON.stringify(cart)); }catch(e){} }
function total(){ return cart.reduce((s,i)=>s+PRODUCTS.find(p=>p.id===i.id).price*i.qty,0); }
function renderCart(){
  const count = cart.reduce((s,i)=>s+i.qty,0);
  $("cartCount").textContent = count;
  $("subtotal").textContent = peso(total());
  $("cartItems").innerHTML = cart.length ? cart.map(i => {
    const p = PRODUCTS.find(x=>x.id===i.id);
    return `<div class="line"><div class="thumb">${ART[p.type]}</div><div><h4>${esc(p.name)}</h4><small>${peso(p.price)}</small><br><div class="qty"><button data-dec="${p.id}" aria-label="Decrease quantity">−</button><span>${i.qty}</span><button data-inc="${p.id}" aria-label="Increase quantity">+</button></div></div><button class="rm" data-rm="${p.id}">Remove</button></div>`;
  }).join("") : `<p class="cart-empty">Your cart is empty. Add a piece from the collection.</p>`;
  $("checkoutBtn").disabled = !cart.length;
  if(!cart.length){ $("checkout").hidden = true; $("checkoutBtn").hidden = false; }
  save();
}
function toast(msg){ const t=$("toast"); t.textContent=msg; t.classList.add("show"); clearTimeout(toast.t); toast.t=setTimeout(()=>t.classList.remove("show"),1800); }
function openCart(){ $("drawer").classList.add("open"); $("drawer").setAttribute("aria-hidden","false"); $("overlay").hidden=false; $("closeCart").focus(); }
function closeCart(){ $("drawer").classList.remove("open"); $("drawer").setAttribute("aria-hidden","true"); $("overlay").hidden=true; }
function change(id,d){ const i=cart.find(x=>x.id===id); if(!i) return; i.qty+=d; if(i.qty<=0) cart=cart.filter(x=>x.id!==id); renderCart(); }

document.addEventListener("click", e => {
  const t = e.target;
  if(t.dataset.cat){ activeCat=t.dataset.cat; renderFilters(); renderProducts(); }
  if(t.dataset.add){ const id=+t.dataset.add, i=cart.find(x=>x.id===id); i?i.qty++:cart.push({id,qty:1}); renderCart(); toast("Added to cart"); }
  if(t.dataset.inc) change(+t.dataset.inc,1);
  if(t.dataset.dec) change(+t.dataset.dec,-1);
  if(t.dataset.rm) change(+t.dataset.rm,-999);
  if(t.closest(".nav a")) closeMenu();
});
function closeMenu(){ $("nav").classList.remove("open"); $("menuBtn").setAttribute("aria-expanded","false"); }
$("menuBtn").onclick = () => { const o=$("nav").classList.toggle("open"); $("menuBtn").setAttribute("aria-expanded",o); };
$("search").oninput = renderProducts;
$("cartBtn").onclick = openCart;
$("closeCart").onclick = closeCart;
$("overlay").onclick = closeCart;
document.addEventListener("keydown", e => { if(e.key==="Escape") closeCart(); });
$("checkoutBtn").onclick = () => { $("checkout").hidden=false; $("checkoutBtn").hidden=true; $("checkout").scrollIntoView({behavior:"smooth"}); };

$("checkout").onsubmit = e => {
  e.preventDefault();
  const f = new FormData(e.target), v = k => (f.get(k)||"").trim();
  if(!cart.length) return;
  if(!v("name")||!v("phone")||!v("address")){ $("formError").textContent="Please fill in your name, mobile number and delivery address."; return; }
  $("formError").textContent="";
  const lines = cart.map(i=>{const p=PRODUCTS.find(x=>x.id===i.id);return `• ${p.name} x${i.qty} - ${peso(p.price*i.qty)}`;});
  const msg = `Hello ${STORE_NAME}! I'd like to place an order inquiry.\n\n${lines.join("\n")}\n\nSubtotal: ${peso(total())}\n\nName: ${v("name")}\nMobile: ${v("phone")}\nAddress: ${v("address")}${v("notes")?"\nNotes: "+v("notes"):""}`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`,"_blank","noopener");
};

$("waLink").href = `https://wa.me/${WHATSAPP_NUMBER}`;
$("year").textContent = new Date().getFullYear();
renderFilters(); renderProducts(); renderCart();
