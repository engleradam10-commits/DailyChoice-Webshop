
const reviewCustomer = document.getElementById("review-customer");
const reviewProducts = document.getElementById("review-products");
const reviewSubtotal = document.getElementById("review-subtotal");
const reviewTotal = document.getElementById("review-total");
const reviewError = document.getElementById("review-error");
const confirmCheckbox = document.getElementById("confirm-data");
const confirmError = document.getElementById("confirm-error");
const finalizeButton = document.getElementById("finalize-order");

const CHECKOUT_KEY = "dailyChoiceCheckoutData";
const STOCK_KEY = "dailyChoiceStock";
const ORDER_KEY = "dailyChoiceLastOrder";

let isFinalizing = false;

// Korábban mentett készlet visszatöltése.
function loadSavedStock() {
  try {
    const savedStock = JSON.parse(localStorage.getItem(STOCK_KEY)) || {};

    products.forEach(product => {
      if (savedStock[product.id] !== undefined) {
        product.stock = Number(savedStock[product.id]);
      }
    });
  } catch (error) {
    console.error("A mentett készlet nem tölthető be.", error);
  }
}

function getCheckoutData() {
  try {
    return JSON.parse(sessionStorage.getItem(CHECKOUT_KEY));
  } catch {
    return null;
  }
}

function getReviewCart() {
  try {
    return JSON.parse(localStorage.getItem("dailyChoiceCart")) || [];
  } catch {
    return [];
  }
}

function showReviewError(message) {
  reviewError.textContent = message;
  reviewError.scrollIntoView({ behavior: "smooth", block: "center" });
}

function renderCustomer(data) {
  const address = [
    data.zip,
    data.city,
    data.street,
    data.houseNumber
  ].filter(Boolean).join(" ");

  const fullAddress = [address, data.floor]
    .filter(Boolean)
    .join(", ");

  reviewCustomer.innerHTML = `
    <div class="review-data-grid">
      <div><span>Teljes név</span><strong>${escapeHTML(data.fullName)}</strong></div>
      <div><span>E-mail</span><strong>${escapeHTML(data.email)}</strong></div>
      <div><span>Telefonszám</span><strong>${escapeHTML(data.phone)}</strong></div>
      <div><span>Szállítási cím</span><strong>${escapeHTML(fullAddress)}</strong></div>
      <div class="review-note">
        <span>Megjegyzés</span>
        <strong>${escapeHTML(data.note || "Nincs megadva")}</strong>
      </div>
    </div>
  `;
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function renderReviewProducts(cart) {
  let total = 0;

  reviewProducts.innerHTML = cart.map(item => {
    const product = products.find(
      p => Number(p.id) === Number(item.productId)
    );

    if (!product) return "";

    const quantity = Number(item.quantity);
    const subtotal = product.price * quantity;
    total += subtotal;

    return `
      <article class="review-product">
        <div class="review-product-info">
          <strong>${escapeHTML(product.name)}</strong>
          <span>${quantity} db × ${formatPrice(product.price)}</span>
        </div>
        <strong>${formatPrice(subtotal)}</strong>
      </article>
    `;
  }).join("");

  reviewSubtotal.textContent = formatPrice(total);
  reviewTotal.textContent = formatPrice(total);

  return total;
}

function validateStock(cart) {
  const problems = [];

  cart.forEach(item => {
    const product = products.find(
      p => Number(p.id) === Number(item.productId)
    );

    if (!product || product.stock < Number(item.quantity)) {
      problems.push(product ? product.name : `Termék ID: ${item.productId}`);
    }
  });

  return problems;
}

function getNextOrderId() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const datePart = `${year}${month}${day}`;

  const counterKey = `dailyChoiceOrderCounter_${datePart}`;
  const nextNumber = Number(localStorage.getItem(counterKey) || 0) + 1;

  return {
    id: `DC-${datePart}-${String(nextNumber).padStart(3, "0")}`,
    counterKey,
    nextNumber
  };
}

// Oldal betöltése.
loadSavedStock();

const checkoutData = getCheckoutData();
const cart = getReviewCart();

if (!checkoutData) {
  window.location.href = "checkout.html";
} else if (cart.length === 0) {
  window.location.href = "products.html";
} else {
  renderCustomer(checkoutData);
  renderReviewProducts(cart);
}

// Kötelező megerősítés.
confirmCheckbox.addEventListener("change", function() {
  confirmError.textContent = "";
});

// Rendelés véglegesítése.
finalizeButton.addEventListener("click", function() {
  if (isFinalizing) return;

  if (!confirmCheckbox.checked) {
    confirmError.textContent =
      "A rendelés véglegesítéséhez jelöld be a megerősítő négyzetet.";
    return;
  }

  const currentCart = getReviewCart();

  if (currentCart.length === 0) {
    showReviewError("A kosár üres. A rendelés nem véglegesíthető.");
    return;
  }

  // Készlet újbóli ellenőrzése.
  const stockProblems = validateStock(currentCart);

  if (stockProblems.length > 0) {
    showReviewError(
      "A következő termékekből már nincs elegendő készlet: " +
      stockProblems.join(", ") +
      ". Kérjük, módosítsd a kosarad mennyiségeit."
    );

    // A készlethiányos termékeket megjelöljük a kosárban.
    sessionStorage.setItem(
      "dailyChoiceStockProblems",
      JSON.stringify(stockProblems)
    );

    window.location.href = "cart.html";
    return;
  }

  isFinalizing = true;
  finalizeButton.disabled = true;
  finalizeButton.textContent = "Rendelés mentése...";

  const now = new Date();
  const orderDate = now.toLocaleDateString("hu-HU");
  const orderTime = now.toLocaleTimeString("hu-HU");

  const total = currentCart.reduce((sum, item) => {
    const product = products.find(
      p => Number(p.id) === Number(item.productId)
    );
    return sum + product.price * Number(item.quantity);
  }, 0);

  const orderItems = currentCart.map(item => {
    const product = products.find(
      p => Number(p.id) === Number(item.productId)
    );

    return {
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: Number(item.quantity),
      subtotal: product.price * Number(item.quantity)
    };
  });

  const orderNumber = getNextOrderId();

  const order = {
    orderId: orderNumber.id,
    date: orderDate,
    time: orderTime,
    customer: checkoutData,
    items: orderItems,
    shipping: "Ingyenes",
    total: total
  };

  // Új készletmennyiségek kiszámítása.
  const updatedStock = {};

  products.forEach(product => {
    updatedStock[product.id] = product.stock;
  });

  currentCart.forEach(item => {
    const product = products.find(
      p => Number(p.id) === Number(item.productId)
    );

    updatedStock[product.id] -= Number(item.quantity);
  });

  // Mentés. Hiba esetén a kosár és a rendelési adatok megmaradnak.
  try {
    const previousStock = localStorage.getItem(STOCK_KEY);
    const previousOrder = localStorage.getItem(ORDER_KEY);
    const previousCounter = localStorage.getItem(orderNumber.counterKey);

    localStorage.setItem(STOCK_KEY, JSON.stringify(updatedStock));
    localStorage.setItem(ORDER_KEY, JSON.stringify(order));
    localStorage.setItem(
      orderNumber.counterKey,
      String(orderNumber.nextNumber)
    );

    localStorage.setItem("dailyChoiceCart", JSON.stringify([]));

    // A következő oldal ugyanazt a mentett rendelést mutatja.
    window.location.href = "order-success.html";

  } catch (error) {
    console.error("Rendelés mentési hiba:", error);

    // A részleges mentést megpróbáljuk visszaállítani.
    try {
      localStorage.removeItem(STOCK_KEY);
      localStorage.removeItem(ORDER_KEY);
      localStorage.removeItem(orderNumber.counterKey);
    } catch (restoreError) {
      console.error("A mentés visszaállítása nem sikerült.", restoreError);
    }

    isFinalizing = false;
    finalizeButton.disabled = false;
    finalizeButton.textContent = "Rendelés véglegesítése";

    showReviewError(
      "A rendelés mentése nem sikerült. A kosarad és az adataid megmaradtak. Próbáld újra."
    );
  }
});
