
const cartItemsContainer = document.getElementById("cart-items");
const cartEmpty = document.getElementById("cart-empty");
const cartContent = document.getElementById("cart-content");
const cartSubtotal = document.getElementById("cart-subtotal");
const cartTotal = document.getElementById("cart-total");
const clearCartButton = document.getElementById("clear-cart");
const cartMessage = document.getElementById("cart-message");

function saveCart(cart) {
  localStorage.setItem("dailyChoiceCart", JSON.stringify(cart));
}

function showCartMessage(message, isError = false) {
  cartMessage.textContent = message;
  cartMessage.classList.toggle("error", isError);
}

function renderCart() {
  let cart = getCart();

  // Csak olyan tételeket tartunk meg, amelyekhez létezik termék.
  cart = cart.filter(item =>
    products.some(product => product.id === Number(item.productId))
  );

  saveCart(cart);
  updateCartCount();

  if (cart.length === 0) {
    cartEmpty.hidden = false;
    cartContent.hidden = true;
    cartItemsContainer.innerHTML = "";
    cartSubtotal.textContent = formatPrice(0);
    cartTotal.textContent = formatPrice(0);
    return;
  }

  cartEmpty.hidden = true;
  cartContent.hidden = false;

  let total = 0;

  cartItemsContainer.innerHTML = cart.map(item => {
    const product = products.find(
      p => p.id === Number(item.productId)
    );

    const quantity = Number(item.quantity);
    const subtotal = product.price * quantity;
    total += subtotal;

    return `
      <article class="cart-item" data-product-id="${product.id}">
        <a href="product.html?id=${product.id}" class="cart-item-image">
          <img
            src="${product.image}"
            alt="${product.name}"
            onerror="this.style.display='none'; this.nextElementSibling.style.display='grid';"
          >
          <span class="cart-image-fallback" style="display:none;">📦</span>
        </a>

        <div class="cart-item-info">
          <h3>
            <a href="product.html?id=${product.id}">
              ${product.name}
            </a>
          </h3>
          <p class="cart-item-price">${formatPrice(product.price)} / db</p>
          <p class="cart-stock">Készleten: ${product.stock} db</p>

          <div class="cart-quantity">
            <button type="button" data-action="decrease"
                    aria-label="Mennyiség csökkentése">−</button>

            <input
              type="number"
              min="1"
              max="${product.stock}"
              step="1"
              value="${quantity}"
              data-action="quantity"
              aria-label="Mennyiség"
            >

            <button type="button" data-action="increase"
                    aria-label="Mennyiség növelése"
                    ${quantity >= product.stock ? "disabled" : ""}>+</button>
          </div>

          <button type="button" class="remove-cart-item"
                  data-action="remove">
            Termék eltávolítása
          </button>
        </div>

        <div class="cart-item-subtotal">
          <span>Részösszeg</span>
          <strong>${formatPrice(subtotal)}</strong>
        </div>
      </article>
    `;
  }).join("");

  cartSubtotal.textContent = formatPrice(total);
  cartTotal.textContent = formatPrice(total);
}

function changeQuantity(productId, newQuantity) {
  const cart = getCart();
  const item = cart.find(
    entry => Number(entry.productId) === Number(productId)
  );
  const product = products.find(
    p => p.id === Number(productId)
  );

  if (!item || !product) return;

  if (!Number.isInteger(newQuantity) || newQuantity < 1) {
    showCartMessage("A mennyiség pozitív egész szám kell legyen.", true);
    renderCart();
    return;
  }

  if (newQuantity > product.stock) {
    showCartMessage(
      `Ebből a termékből legfeljebb ${product.stock} db rendelhető.`,
      true
    );
    renderCart();
    return;
  }

  item.quantity = newQuantity;
  saveCart(cart);
  showCartMessage("");
  renderCart();
}

cartItemsContainer.addEventListener("click", function(event) {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const cartItem = button.closest(".cart-item");
  const productId = Number(cartItem.dataset.productId);
  const cart = getCart();
  const item = cart.find(
    entry => Number(entry.productId) === productId
  );

  if (!item) return;

  if (button.dataset.action === "increase") {
    changeQuantity(productId, Number(item.quantity) + 1);
  }

  if (button.dataset.action === "decrease") {
    const newQuantity = Number(item.quantity) - 1;

    if (newQuantity < 1) {
      saveCart(cart.filter(
        entry => Number(entry.productId) !== productId
      ));
      showCartMessage("A terméket eltávolítottuk a kosárból.");
      renderCart();
    } else {
      changeQuantity(productId, newQuantity);
    }
  }

  if (button.dataset.action === "remove") {
    saveCart(cart.filter(
      entry => Number(entry.productId) !== productId
    ));
    showCartMessage("A terméket eltávolítottuk a kosárból.");
    renderCart();
  }
});

cartItemsContainer.addEventListener("change", function(event) {
  if (event.target.dataset.action !== "quantity") return;

  const cartItem = event.target.closest(".cart-item");
  const productId = Number(cartItem.dataset.productId);
  const value = Number(event.target.value);

  changeQuantity(productId, value);
});

clearCartButton.addEventListener("click", function() {
  saveCart([]);
  showCartMessage("A kosarat kiürítettük.");
  renderCart();
});

renderCart();
