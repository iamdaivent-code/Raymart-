const products = [
 {id:1,name:"The Muse Tote",category:"Tote",price:2499,oldPrice:2999,tag:"BESTSELLER",color:"Midnight blue",image:"https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=85",desc:"A beautifully considered everyday tote with room for all your essentials."},
 {id:2,name:"The Nomad Basket",category:"Tote",price:2899,oldPrice:0,tag:"NEW",color:"Warm caramel",image:"https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=800&q=85",desc:"A relaxed woven silhouette made for slow mornings and weekend escapes."},
 {id:3,name:"Smooth Leather Tote",category:"Shoulder",price:3299,oldPrice:0,tag:"NEW ARRIVAL",color:"Sage green",image:"https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=85",desc:"Soft structure, elegant lines and a versatile shape for the modern pace."},
 {id:4,name:"Evening Pouch",category:"Evening",price:1799,oldPrice:2199,tag:"LIMITED",color:"Butter yellow",image:"https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&w=800&q=85",desc:"A compact statement piece that brings a little charm to every evening."},
 {id:5,name:"Soft Clutch",category:"Clutch",price:1599,oldPrice:0,tag:"EVERYDAY",color:"Powder blue",image:"https://images.unsplash.com/photo-1564422170194-896b89110ef8?auto=format&fit=crop&w=800&q=85",desc:"An understated clutch for everyday sophistication and special plans."},
 {id:6,name:"The City Shoulder",category:"Shoulder",price:2199,oldPrice:2599,tag:"POPULAR",color:"Chocolate",image:"https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=85",desc:"A polished shoulder bag with a practical interior and timeless finish."},
 {id:7,name:"Mini Day Bag",category:"Shoulder",price:1899,oldPrice:0,tag:"NEW",color:"Cream",image:"https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=85",desc:"A light, easy companion for days when you want to carry just enough."},
 {id:8,name:"The Gala Clutch",category:"Evening",price:1999,oldPrice:2399,tag:"OCCASION",color:"Sand",image:"https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=800&q=85",desc:"A refined finishing touch for celebrations, dinners and everything after."}
];
const money = n => "₹" + Number(n).toLocaleString("en-IN");
let cart = JSON.parse(localStorage.getItem("raymartCart") || "[]");
let wishlist = JSON.parse(localStorage.getItem("raymartWishlist") || "[]");
let activeCategory = "All", coupon = 0;
const $ = id => document.getElementById(id);
function save(){localStorage.setItem("raymartCart",JSON.stringify(cart));localStorage.setItem("raymartWishlist",JSON.stringify(wishlist));}
function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2200);}
function renderProducts(){
 const term=($("searchInput").value||"").toLowerCase();
 let list=products.filter(p=>(activeCategory==="All"||p.category===activeCategory)&&(`${p.name} ${p.category} ${p.color}`).toLowerCase().includes(term));
 const sort=$("sortSelect").value;
 if(sort==="low")list.sort((a,b)=>a.price-b.price);if(sort==="high")list.sort((a,b)=>b.price-a.price);if(sort==="name")list.sort((a,b)=>a.name.localeCompare(b.name));
 $("productGrid").innerHTML=list.map(p=>`<article class="product-card">
  <div class="product-photo" data-view="${p.id}"><img src="${p.image}" alt="${p.name}" loading="lazy"><span class="product-tag">${p.tag}</span>
  <button class="heart-btn ${wishlist.includes(p.id)?"liked":""}" data-heart="${p.id}" aria-label="Add to wishlist">${wishlist.includes(p.id)?"♥":"♡"}</button>
  <button class="quick-add" data-add="${p.id}">Add to bag +</button></div>
  <div class="product-info"><small>${p.category.toUpperCase()} · ${p.color.toUpperCase()}</small><h3>${p.name}</h3><div class="product-meta"><strong>${money(p.price)}</strong>${p.oldPrice?`<del>${money(p.oldPrice)}</del>`:""}</div></div></article>`).join("");
 $("emptyState").hidden=list.length>0;
}
function addToCart(id){const item=cart.find(x=>x.id===id);if(item)item.qty++;else cart.push({id,qty:1});save();renderCart();toast("Added to your bag");}
function changeQty(id,delta){const item=cart.find(x=>x.id===id);if(!item)return;item.qty+=delta;if(item.qty<1)cart=cart.filter(x=>x.id!==id);save();renderCart();}
function totals(){let subtotal=cart.reduce((s,x)=>s+products.find(p=>p.id===x.id).price*x.qty,0);let discount=coupon?Math.round(subtotal*coupon):0;let shipping=subtotal===0||subtotal>=1999?0:99;return {subtotal,discount,shipping,total:subtotal-discount+shipping};}
function renderCart(){
 const count=cart.reduce((s,x)=>s+x.qty,0);$("cartCount").textContent=count;$("drawerCount").textContent=`(${count})`;
 $("cartItems").innerHTML=cart.length?cart.map(x=>{const p=products.find(p=>p.id===x.id);return `<div class="cart-line"><img src="${p.image}" alt=""><div><h4>${p.name}</h4><small>${money(p.price)} · ${p.color}</small><div class="qty-controls"><button data-qty="${p.id}" data-delta="-1">−</button><span>${x.qty}</span><button data-qty="${p.id}" data-delta="1">+</button></div><button class="remove-btn" data-remove="${p.id}">Remove</button></div><strong>${money(p.price*x.qty)}</strong></div>`}).join(""):'<p class="muted" style="text-align:center;padding:45px 0">Your bag is waiting for something lovely.</p>';
 const t=totals();$("subtotal").textContent=money(t.subtotal);$("total").textContent=money(t.total);$("shippingCost").textContent=t.shipping?money(t.shipping):"Free";$("checkoutTotal").textContent=money(t.total);
}
function openCart(){$("overlay").classList.add("show");$("cartDrawer").classList.add("open");}
function closeCart(){$("overlay").classList.remove("show");$("cartDrawer").classList.remove("open");}
function openModal(id){$(id).classList.add("show");}
function closeModal(id){$(id).classList.remove("show");}
function showProduct(id){const p=products.find(x=>x.id===id);$("productModalContent").innerHTML=`<button class="close-btn modal-close" data-close="productModal">×</button><img src="${p.image}" alt="${p.name}"><div class="details"><p class="eyebrow">${p.category.toUpperCase()} · ${p.tag}</p><h2>${p.name}</h2><strong>${money(p.price)}</strong><p>${p.desc}</p><p><b>Colour:</b> ${p.color}<br><b>Availability:</b> In stock</p><button class="dark-btn full-btn" data-add="${p.id}">Add to bag ↗</button><button class="filter-chip" style="margin-top:12px" data-heart="${p.id}">♡ Add to wishlist</button></div>`;openModal("productModal");}
document.addEventListener("click",e=>{
 const add=e.target.closest("[data-add]");if(add){addToCart(Number(add.dataset.add));if(add.closest("#productModal"))closeModal("productModal");}
 const heart=e.target.closest("[data-heart]");if(heart){const id=Number(heart.dataset.heart);wishlist.includes(id)?wishlist=wishlist.filter(x=>x!==id):wishlist.push(id);save();renderProducts();toast(wishlist.includes(id)?"Saved to wishlist":"Removed from wishlist");}
 const qty=e.target.closest("[data-qty]");if(qty)changeQty(Number(qty.dataset.qty),Number(qty.dataset.delta));
 const remove=e.target.closest("[data-remove]");if(remove){cart=cart.filter(x=>x.id!==Number(remove.dataset.remove));save();renderCart();}
 const view=e.target.closest("[data-view]");if(view&&!e.target.closest("button"))showProduct(Number(view.dataset.view));
 const close=e.target.closest("[data-close]");if(close)closeModal(close.dataset.close);
 const cat=e.target.closest("[data-category]");if(cat){activeCategory=cat.dataset.category;document.querySelectorAll(".filter-chip").forEach(b=>b.classList.toggle("active",b.dataset.category===activeCategory));renderProducts();$("shop").scrollIntoView({behavior:"smooth"});}
});
$("filters").addEventListener("click",()=>{});$("searchInput").addEventListener("input",renderProducts);$("sortSelect").addEventListener("change",renderProducts);
$("cartOpen").onclick=openCart;$("cartClose").onclick=closeCart;$("overlay").onclick=closeCart;$("wishlistNav").onclick=()=>{activeCategory="All";$("searchInput").value="";renderProducts();toast(`You have ${wishlist.length} saved item(s)`);$("shop").scrollIntoView({behavior:"smooth"});};
$("accountBtn").onclick=()=>openModal("accountModal");$("searchToggle").onclick=()=>{$("searchInput").focus();$("shop").scrollIntoView({behavior:"smooth"});};
$("menuBtn").onclick=()=>document.querySelector(".desktop-nav").classList.toggle("mobile-open");
document.querySelectorAll(".modal").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)closeModal(m.id);}));
$("couponApply").onclick=()=>{const code=$("couponInput").value.trim().toUpperCase();if(code==="RAY30"){coupon=.30;$("couponMessage").textContent="30% discount applied!";}else if(code==="WELCOME10"){coupon=.10;$("couponMessage").textContent="10% discount applied!";}else{$("couponMessage").textContent="Invalid code. Try RAY30 or WELCOME10.";coupon=0;}renderCart();};
$("checkoutBtn").onclick=()=>{if(!cart.length){toast("Your bag is empty");return;}closeCart();openModal("checkoutModal");};
$("checkoutForm").addEventListener("submit",async e=>{
 e.preventDefault();const form=Object.fromEntries(new FormData(e.target).entries());const t=totals();
 // Real payment: set RAYMART_API_URL and implement the secure backend shown in README.
 try{
  const response=await fetch("/api/create-order",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({amount:t.total,customer:form,items:cart})});
  if(response.ok){const order=await response.json();if(!window.Razorpay)throw new Error("Razorpay checkout script unavailable");const rzp=new Razorpay({key:order.keyId,amount:order.amount,currency:order.currency,order_id:order.id,name:"Raymart",description:"Raymart order",prefill:{name:form.name,email:form.email,contact:form.phone},handler:async result=>{const verify=await fetch("/api/verify-payment",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(result)});if(!verify.ok)throw new Error("Payment verification failed");finishOrder(form,t);}});rzp.open();return;}
 }catch(err){console.warn(err);}
 toast("Demo checkout only — connect the secure Razorpay backend to accept payments.");
 finishOrder(form,t);
});
function finishOrder(customer,t){const orderId="RM"+Date.now().toString().slice(-8);localStorage.setItem("raymartLastOrder",JSON.stringify({orderId,customer,total:t.total,items:cart,created:new Date().toISOString()}));cart=[];coupon=0;save();renderCart();closeModal("checkoutModal");$("checkoutForm").reset();toast("Demo order placed: "+orderId);}
$("newsletterForm").onsubmit=e=>{e.preventDefault();$("newsletterMsg").textContent="Thank you for subscribing!";e.target.reset();};
$("shippingLink").onclick=e=>{e.preventDefault();alert("Shipping is free above ₹1,999. Standard delivery typically takes 4–7 business days. Returns are accepted within 7 days for eligible unused items.");};
$("faqLink").onclick=e=>{e.preventDefault();alert("Need help? Email hello@raymart.example. Replace this demo contact with your real support email.");};
renderProducts();renderCart();
