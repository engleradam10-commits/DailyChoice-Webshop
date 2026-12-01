
const homeProductsContainer = document.getElementById("home-products");

function getRandomProducts(list, count) {
  const shuffled = [...list];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const randomIndex = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[randomIndex]] =
      [shuffled[randomIndex], shuffled[i]];
  }

  return shuffled.slice(0, count);
}

function escapeHomeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function renderHomeProducts() {
  if (!homeProductsContainer) return;

  if (!Array.isArray(products) || products.length === 0) {
    homeProductsContainer.innerHTML =
      "<p>Jelenleg nem található megjeleníthető termék.</p>";
    return;
  }

  const selectedProducts = getRandomProducts(products, 4);

  homeProductsContainer.innerHTML = selectedProducts.map(product => {
    const tags = Array.isArray(product.tags) ? product.tags : [];
    const stockText = product.stock > 0
      ? `Készleten: ${product.stock} db`
      : "Jelenleg nem elérhető";

    const imageHTML = product.image
      ? `<img src="${escapeHomeHTML(product.image)}"
              alt="${escapeHomeHTML(product.name)}"
              onerror="this.style.display='none'">`
      : `<div class="home-product-placeholder">DailyChoice</div>`;

    return `
      <article class="home-product-card">
        <a class="home-product-image"
           href="product.html?id=${encodeURIComponent(product.id)}">
          ${imageHTML}
        </a>

        <div class="home-product-info">
          <span class="home-product-category">
            ${escapeHomeHTML(product.category)}
          </span>

          <h3>
            <a href="product.html?id=${encodeURIComponent(product.id)}">
              ${escapeHomeHTML(product.name)}
            </a>
          </h3>

          <p class="home-product-kcal">
            ${escapeHomeHTML(product.kcalPer100g)} kcal / 100 g
          </p>

          <div class="home-product-tags">
            ${tags.map(tag =>
              `<span>${escapeHomeHTML(tag)}</span>`
            ).join("")}
          </div>

          <strong class="home-product-price">
            ${formatPrice(product.price)}
          </strong>

          <span class="home-product-stock ${product.stock > 0 ? "in-stock" : "out-of-stock"}">
            ${stockText}
          </span>

          <a class="details-button"
             href="product.html?id=${encodeURIComponent(product.id)}">
            Részletek
          </a>
        </div>
      </article>
    `;
  }).join("");
}

renderHomeProducts();
