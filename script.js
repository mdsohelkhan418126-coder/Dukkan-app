// ════════════════════════════════════════════════════════════
// 📌 DATA DEFINITIONS
// ════════════════════════════════════════════════════════════

const TAX_RATE = 0.05;
const MAX_QTY = 10;
const CATEGORIES = ["All", "Food", "Books", "Electronics", "Clothing"];

const PRODUCTS = [
  { id: 1, name: "Mango Pickle",  price: 120,  stock: 15, cat: "Food",        icon: "🥭" },
  { id: 2, name: "Python Book",   price: 480,  stock: 3,  cat: "Books",       icon: "📘" },
  { id: 3, name: "Headphones",    price: 850,  stock: 8,  cat: "Electronics", icon: "🎧" },
  { id: 4, name: "T-Shirt",       price: 350,  stock: 12, cat: "Clothing",    icon: "👕" },
  { id: 5, name: "Chocolate",     price: 45,   stock: 20, cat: "Food",        icon: "🍫" },
  { id: 6, name: "Earbuds",       price: 1200, stock: 4,  cat: "Electronics", icon: "🎵" },
  { id: 7, name: "JS Handbook",   price: 520,  stock: 6,  cat: "Books",       icon: "📙" },
  { id: 8, name: "Notebook",      price: 80,   stock: 25, cat: "Books",       icon: "📓" },
];

// ════════════════════════════════════════════════════════════
// 📌 STATE MANAGEMENT
// ════════════════════════════════════════════════════════════

let cart = [];
let currentFilter = "All";

// ════════════════════════════════════════════════════════════
// 📌 UTILITY FUNCTIONS
// ════════════════════════════════════════════════════════════

function getDiscount(qty) {
  if (qty >= 5) return 0.15;
  if (qty >= 3) return 0.08;
  return 0;
}

const formatPrice = (amount) => "৳" + Number(amount).toLocaleString();

const getStockInfo = (stock) => {
  if (stock === 0) return { label: "Out of Stock", color: "text-danger" };
  if (stock < 5) return { label: `Low Stock (${stock})`, color: "text-warning" };
  return { label: "In Stock", color: "text-success" };
};

// ════════════════════════════════════════════════════════════
// 📌 DOM ELEMENTS
// ════════════════════════════════════════════════════════════

const elements = {
  productGrid: document.getElementById("product-grid"),
  categoryFilters: document.getElementById("category-filters"),
  cartItems: document.getElementById("cart-items"),
  cartEmpty: document.getElementById("cart-empty"),
  cartSummary: document.getElementById("cart-summary"),
  cartCount: document.getElementById("cart-count"),
  clearCartBtn: document.getElementById("clear-cart"),
  subtotal: document.getElementById("subtotal"),
  totalDiscount: document.getElementById("total-discount"),
  discountRow: document.getElementById("discount-row"),
  taxAmount: document.getElementById("tax-amount"),
  grandTotal: document.getElementById("grand-total"),
  savingsBadge: document.getElementById("savings-badge"),
  savingsAmount: document.getElementById("savings-amount"),
  lowStockAlert: document.getElementById("low-stock-alert"),
  lowStockCount: document.getElementById("low-stock-count"),
  checkoutBtn: document.getElementById("checkout-btn"),
  checkoutModal: document.getElementById("checkout-modal"),
  closeModalBtn: document.getElementById("close-modal"),
};

// ════════════════════════════════════════════════════════════
// 📌 RENDERING LOGIC
// ════════════════════════════════════════════════════════════

function renderCategoryFilters() {
  elements.categoryFilters.innerHTML = CATEGORIES.map(cat => `
    <button onclick="setFilter('${cat}')" class="px-4 py-1.5 rounded-full text-sm transition-all border ${
      currentFilter === cat 
        ? "bg-info/10 border-info text-info" 
        : "bg-transparent border-slate-700 text-slate-400 hover:border-slate-500"
    }">
      ${cat}
    </button>
  `).join("");
}

function renderProducts() {
  const filtered = currentFilter === "All" 
    ? PRODUCTS 
    : PRODUCTS.filter(p => p.cat === currentFilter);

  let lowCount = PRODUCTS.filter(p => p.stock > 0 && p.stock < 5).length;

  if(lowCount > 0) {
    elements.lowStockAlert.classList.remove("hidden");
    elements.lowStockCount.textContent = lowCount;
  } else {
    elements.lowStockAlert.classList.add("hidden");
  }

  elements.productGrid.innerHTML = filtered.map(p => {
    const inCart = cart.find(item => item.id === p.id);
    const stock = getStockInfo(p.stock);
    const disc = inCart ? getDiscount(inCart.qty) : 0;

    return `
      <div class="glass p-5 rounded-2xl flex flex-col group hover:border-info/30 transition-all ${p.stock === 0 ? "opacity-60" : ""}">
        <div class="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">${p.icon}</div>
        <div class="flex-1">
          <h3 class="font-bold text-lg mb-1">${p.name}</h3>
          <p class="text-xs text-slate-500 mb-3">${p.cat}</p>
          <div class="text-xl font-bold mb-1">${formatPrice(p.price)}</div>
          ${disc > 0 ? `<p class="text-[10px] text-success font-medium mb-1">−${disc * 100}% bulk discount</p>` : ""}
          <p class="text-[11px] mb-4 ${stock.color}">${stock.label}</p>
        </div>
        <button 
          onclick="addToCart(${p.id})"
          ${p.stock === 0 ? "disabled" : ""}
          class="w-full py-2.5 rounded-xl text-sm font-semibold transition-all ${
            inCart 
              ? "bg-success/10 text-success border border-success/20" 
              : "bg-slate-800 text-white hover:bg-slate-700"
          }"
        >
          ${inCart ? `✓ In Cart (${inCart.qty})` : "+ Add to Cart"}
        </button>
      </div>
    `;
  }).join("");
}

function renderCart() {
  const hasItems = cart.length > 0;
  
  elements.cartEmpty.classList.toggle("hidden", hasItems);
  elements.cartSummary.classList.toggle("hidden", !hasItems);
  elements.clearCartBtn.classList.toggle("hidden", !hasItems);
  elements.cartCount.classList.toggle("hidden", !hasItems);

  if (hasItems) {
    let subtotal = 0;
    let totalDiscount = 0;
    let totalQty = 0;

    elements.cartItems.innerHTML = cart.map(item => {
      const line = item.price * item.qty;
      const discPercent = getDiscount(item.qty);
      const disc = line * discPercent;
      
      subtotal += line;
      totalDiscount += disc;
      totalQty += item.qty;

      return `
        <div class="p-3 bg-slate-800/50 rounded-xl flex items-center gap-3 group">
          <div class="text-2xl">${item.icon}</div>
          <div class="flex-1 min-w-0">
            <h4 class="text-sm font-medium truncate">${item.name}</h4>
            <p class="text-[10px] text-slate-500">
              ${formatPrice(item.price)} × ${item.qty}
              ${discPercent > 0 ? `<span class="text-success ml-1">−${discPercent * 100}%</span>` : ""}
            </p>
          </div>
          <div class="flex items-center gap-2">
            <button onclick="updateQty(${item.id}, -1)" class="w-6 h-6 flex items-center justify-center rounded-md bg-slate-700 hover:bg-slate-600 text-xs">−</button>
            <span class="text-xs font-mono w-4 text-center">${item.qty}</span>
            <button onclick="updateQty(${item.id}, 1)" class="w-6 h-6 flex items-center justify-center rounded-md bg-slate-700 hover:bg-slate-600 text-xs">+</button>
          </div>
        </div>
      `;
    }).join("");

    const tax = (subtotal - totalDiscount) * TAX_RATE;
    const total = subtotal - totalDiscount + tax;

    elements.cartCount.textContent = `(${totalQty} items)`;
    elements.subtotal.textContent = formatPrice(subtotal);
    elements.taxAmount.textContent = formatPrice(tax);
    elements.grandTotal.textContent = formatPrice(total);

    if (totalDiscount > 0) {
      elements.discountRow.classList.remove("hidden");
      elements.totalDiscount.textContent = "−" + formatPrice(totalDiscount);
      elements.savingsBadge.classList.remove("hidden");
      elements.savingsAmount.textContent = formatPrice(totalDiscount);
    } else {
      elements.discountRow.classList.add("hidden");
      elements.savingsBadge.classList.add("hidden");
    }
  }
}

// ════════════════════════════════════════════════════════════
// 📌 EVENT HANDLERS
// ════════════════════════════════════════════════════════════

window.setFilter = (cat) => {
  currentFilter = cat;
  renderCategoryFilters();
  renderProducts();
};

window.addToCart = (productId) => {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product || product.stock === 0) return;

  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.qty = Math.min(existing.qty + 1, MAX_QTY);
  } else {
    cart.push({ ...product, qty: 1 });
  }

  renderProducts();
  renderCart();
};

window.updateQty = (id, delta) => {
  const item = cart.find(i => i.id === id);
  if (item) {
    item.qty += delta;
    if (item.qty <= 0) {
      cart = cart.filter(i => i.id !== id);
    } else if (item.qty > MAX_QTY) {
      item.qty = MAX_QTY;
    }
  }
  renderProducts();
  renderCart();
};

elements.clearCartBtn.onclick = () => {
  cart = [];
  renderProducts();
  renderCart();
};

// ════════════════════════════════════════════════════════════
// 📌 MODAL HANDLERS
// ════════════════════════════════════════════════════════════

elements.checkoutBtn.onclick = () => {
  if (cart.length === 0) return;
  elements.checkoutModal.classList.remove("opacity-0", "pointer-events-none");
  elements.checkoutModal.querySelector('div').classList.remove("scale-95");
  elements.checkoutModal.querySelector('div').classList.add("scale-100");
};

elements.closeModalBtn.onclick = () => {
  elements.checkoutModal.classList.add("opacity-0", "pointer-events-none");
  elements.checkoutModal.querySelector('div').classList.remove("scale-100");
  elements.checkoutModal.querySelector('div').classList.add("scale-95");
  
  cart = [];
  renderProducts();
  renderCart();
};

// ════════════════════════════════════════════════════════════
// 📌 INITIALIZATION
// ════════════════════════════════════════════════════════════

function init() {
  renderCategoryFilters();
  renderProducts();
  renderCart();
}

init();
