
const successContent = document.getElementById("success-content");
const noOrder = document.getElementById("no-order");

function escapeSuccessHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function loadLastOrder() {
  try {
    return JSON.parse(localStorage.getItem("dailyChoiceLastOrder"));
  } catch (error) {
    console.error("A rendelés betöltése nem sikerült.", error);
    return null;
  }
}

function displayCustomer(customer) {
  const address = [
    customer.zip,
    customer.city,
    customer.street,
    customer.houseNumber
  ].filter(Boolean).join(" ");

  const fullAddress = [address, customer.floor]
    .filter(Boolean)
    .join(", ");

  document.getElementById("success-customer").innerHTML = `
    <div class="success-data-grid">
      <div>
        <span>Teljes név</span>
        <strong>${escapeSuccessHTML(customer.fullName)}</strong>
      </div>
      <div>
        <span>E-mail-cím</span>
        <strong>${escapeSuccessHTML(customer.email)}</strong>
      </div>
      <div>
        <span>Telefonszám</span>
        <strong>${escapeSuccessHTML(customer.phone)}</strong>
      </div>
      <div>
        <span>Szállítási cím</span>
        <strong>${escapeSuccessHTML(fullAddress)}</strong>
      </div>
      <div class="success-note">
        <span>Megjegyzés</span>
        <strong>${escapeSuccessHTML(customer.note || "Nincs megadva")}</strong>
      </div>
    </div>
  `;
}

function displayItems(items) {
  document.getElementById("success-items").innerHTML =
    items.map(item => `
      <div class="success-item">
        <div>
          <strong>${escapeSuccessHTML(item.name)}</strong>
          <span>${Number(item.quantity)} db × ${formatPrice(item.price)}</span>
        </div>
        <strong>${formatPrice(item.subtotal)}</strong>
      </div>
    `).join("");
}

function displayOrder(order) {
  if (!order || !order.orderId || !order.customer || !Array.isArray(order.items)) {
    successContent.hidden = true;
    noOrder.hidden = false;
    return;
  }

  noOrder.hidden = true;
  successContent.hidden = false;

  document.getElementById("success-order-id").textContent = order.orderId;
  document.getElementById("success-date").textContent = order.date || "";
  document.getElementById("success-time").textContent = order.time || "";

  displayCustomer(order.customer);
  displayItems(order.items);

  document.getElementById("success-total").textContent =
    formatPrice(order.total);
}

const lastOrder = loadLastOrder();
displayOrder(lastOrder);
