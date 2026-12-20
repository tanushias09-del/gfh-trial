const dishes = [
  { id: 1, name: "Chole Bhature", price: 99, detail: "2 pieces", category: "Meals", accent: "CB" },
  { id: 2, name: "Chole Chawal", price: 79, detail: "Comfort bowl", category: "Meals", accent: "CC" },
  { id: 3, name: "Puri Sabji", price: 79, detail: "6 pieces", category: "Meals", accent: "PS" },
  { id: 4, name: "Aloo Paratha", price: 79, detail: "2 pieces", category: "Paratha Specials", accent: "AP" },
  { id: 5, name: "Aloo Paratha with Aloo ki Sabji", price: 79, detail: "2 pieces", category: "Paratha Specials", accent: "AS" },
  { id: 6, name: "Chole with Aloo Paratha", price: 79, detail: "2 pieces", category: "Paratha Specials", accent: "CA" },
  { id: 7, name: "Chole Puri", price: 79, detail: "6 pieces", category: "Meals", accent: "CP" },
  { id: 8, name: "Aloo ki Sabji with Rice", price: 79, detail: "Wholesome meal", category: "Meals", accent: "AR" },
  { id: 9, name: "Gobhi Paratha with Chole", price: 99, detail: "2 pieces", category: "Paratha Specials", accent: "GP" },
  { id: 10, name: "Pyaaz Paratha with Chole", price: 99, detail: "2 pieces", category: "Paratha Specials", accent: "PP" },
  { id: 11, name: "Triangle Butter Paratha", price: 79, detail: "2 pieces", category: "Paratha Specials", accent: "TB" }
];

const money = value => `₹${value}`;
const menuGrid = document.querySelector("#menuGrid");
const cartDrawer = document.querySelector("#cartDrawer");
const cartBody = document.querySelector("#cartBody");
const scrim = document.querySelector("#scrim");
const checkoutBackdrop = document.querySelector("#checkoutBackdrop");
const checkoutContent = document.querySelector("#checkoutContent");
const checkoutTemplate = checkoutContent.innerHTML;
let activeCategory = "All";
let cart = JSON.parse(localStorage.getItem("gfh-cart") || "{}");

function totals() {
  const count = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  const subtotal = dishes.reduce((sum, dish) => sum + dish.price * (cart[dish.id] || 0), 0);
  const delivery = subtotal === 0 || subtotal >= 299 ? 0 : 25;
  return { count, subtotal, delivery, total: subtotal + delivery };
}

function saveCart() {
  localStorage.setItem("gfh-cart", JSON.stringify(cart));
  updateCartUI();
}

function renderMenu() {
  const list = dishes.filter(dish => activeCategory === "All" || dish.category === activeCategory);
  menuGrid.innerHTML = list.map((dish, index) => `
    <article class="dish-card" style="--delay:${index * 35}ms">
      <div class="dish-picture">
        <img src="assets/rajwada-food-hero.png" alt="" aria-hidden="true">
        <span>${dish.accent}</span><small>${dish.category}</small>
      </div>
      <div class="dish-content">
        <div><h3>${dish.name}</h3><p>${dish.detail}</p></div>
        <div class="dish-bottom"><strong>${money(dish.price)}</strong><button type="button" data-add="${dish.id}" aria-label="Add ${dish.name} to cart">Add <span>+</span></button></div>
      </div>
    </article>`).join("");
}

function updateCartUI() {
  const { count, subtotal, delivery, total } = totals();
  document.querySelector("#headerCount").textContent = count;
  document.querySelector("#mobileCount").textContent = `${count} item${count === 1 ? "" : "s"}`;
  document.querySelector("#mobileTotal").textContent = `View cart • ${money(total)}`;
  document.querySelector("#mobileCart").classList.toggle("show", count > 0);
  const items = dishes.filter(dish => cart[dish.id]);
  if (!items.length) {
    cartBody.innerHTML = `<div class="empty-cart"><img src="assets/gfh-logo.png" alt=""><h3>Your cart is waiting</h3><p>Add a fresh dish from our menu to begin.</p><button type="button" data-close-cart>Explore menu</button></div>`;
    return;
  }
  cartBody.innerHTML = `
    <div class="cart-items">${items.map(dish => `<div class="cart-item"><span class="mini-dish">${dish.accent}</span><div><strong>${dish.name}</strong><small>${money(dish.price)} each</small></div><div class="quantity"><button type="button" data-change="-1" data-id="${dish.id}">−</button><b>${cart[dish.id]}</b><button type="button" data-change="1" data-id="${dish.id}">+</button></div></div>`).join("")}</div>
    ${subtotal < 299 ? `<p class="delivery-note">Add ${money(299 - subtotal)} more for free delivery.</p>` : ""}
    <div class="cart-totals"><p><span>Subtotal</span><b>${money(subtotal)}</b></p><p><span>Delivery</span><b>${delivery ? money(delivery) : "FREE"}</b></p><p class="grand-total"><span>Total</span><b>${money(total)}</b></p></div>
    <button class="checkout-button" type="button" data-checkout>Proceed to checkout →</button>`;
}

function openCart() {
  cartDrawer.classList.add("open"); scrim.classList.add("show"); cartDrawer.setAttribute("aria-hidden", "false"); document.body.classList.add("no-scroll");
}

function closeCart() {
  cartDrawer.classList.remove("open"); scrim.classList.remove("show"); cartDrawer.setAttribute("aria-hidden", "true"); document.body.classList.remove("no-scroll");
}

function openCheckout() {
  closeCart(); checkoutContent.innerHTML = checkoutTemplate; checkoutBackdrop.classList.add("show"); document.body.classList.add("no-scroll");
  document.querySelector("#checkoutTotal").textContent = money(totals().total);
  bindCheckoutForm();
}

function closeCheckout() {
  checkoutBackdrop.classList.remove("show"); document.body.classList.remove("no-scroll");
}

function bindCheckoutForm() {
  document.querySelector("#checkoutForm").addEventListener("submit", event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const id = `GFH-${Math.floor(1000 + Math.random() * 9000)}`;
    const order = { id, name: form.get("name"), phone: form.get("phone"), address: form.get("address"), payment: form.get("payment"), items: cart, total: totals().total, status: "Order received — kitchen confirmation pending", createdAt: new Date().toISOString() };
    localStorage.setItem(`gfh-order-${id}`, JSON.stringify(order));
    cart = {}; saveCart();
    checkoutContent.innerHTML = `<div class="order-success"><span>✓</span><p>Order request received</p><h2>Thank you!</h2><p>Your order ID is</p><strong>${id}</strong><small>Save this ID to track your order on this device.</small><button type="button" data-track-id="${id}">Track my order</button></div>`;
  });
}

menuGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const id = Number(button.dataset.add); cart[id] = (cart[id] || 0) + 1; saveCart(); openCart();
});

document.querySelector(".filters").addEventListener("click", event => {
  const button = event.target.closest("[data-category]"); if (!button) return;
  activeCategory = button.dataset.category;
  document.querySelectorAll("[data-category]").forEach(item => item.classList.toggle("active", item === button)); renderMenu();
});

cartBody.addEventListener("click", event => {
  if (event.target.closest("[data-close-cart]")) closeCart();
  if (event.target.closest("[data-checkout]")) openCheckout();
  const button = event.target.closest("[data-change]");
  if (button) { const id = Number(button.dataset.id); cart[id] = Math.max(0, (cart[id] || 0) + Number(button.dataset.change)); if (!cart[id]) delete cart[id]; saveCart(); }
});

document.querySelector("#trackForm").addEventListener("submit", event => {
  event.preventDefault();
  const id = document.querySelector("#trackInput").value.trim().toUpperCase();
  const saved = localStorage.getItem(`gfh-order-${id}`);
  document.querySelector("#trackOutput").textContent = saved ? JSON.parse(saved).status : "Order not found on this device. Please check the order ID.";
});

checkoutContent.addEventListener("click", event => {
  const target = event.target.closest("[data-track-id]"); if (!target) return;
  document.querySelector("#trackInput").value = target.dataset.trackId; closeCheckout(); document.querySelector("#track").scrollIntoView({ behavior: "smooth" });
});

document.querySelector("#cartOpen").addEventListener("click", openCart);
document.querySelector("#mobileCart").addEventListener("click", openCart);
document.querySelector("#cartClose").addEventListener("click", closeCart);
document.querySelector("#checkoutClose").addEventListener("click", closeCheckout);
scrim.addEventListener("click", closeCart);
checkoutBackdrop.addEventListener("click", event => { if (event.target === checkoutBackdrop) closeCheckout(); });
document.addEventListener("keydown", event => { if (event.key === "Escape") { closeCart(); closeCheckout(); } });

renderMenu(); updateCartUI();
