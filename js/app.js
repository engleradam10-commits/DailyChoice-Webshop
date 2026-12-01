
// ==========================================
// MOBIL NAVIGÁCIÓ
// ==========================================

const menuToggle = document.getElementById("menu-toggle");
const mainNav = document.getElementById("main-nav");

if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", function () {
        const isOpen = mainNav.classList.toggle("open");
        menuToggle.setAttribute("aria-expanded", isOpen);
        menuToggle.textContent = isOpen ? "✕" : "☰";
    });
}

// ==========================================
// KOSÁR DARABSZÁM
// ==========================================

function getCart() {
    try {
        return JSON.parse(localStorage.getItem("dailyChoiceCart")) || [];
    } catch {
        return [];
    }
}

function updateCartCount() {
    const element = document.getElementById("cart-count");

    if (!element) return;

    const total = getCart().reduce(function (sum, item) {
        return sum + Number(item.quantity || 0);
    }, 0);

    element.textContent = total;
}

updateCartCount();

// ==========================================
// SEGÉDFÜGGVÉNYEK
// ==========================================

function formatPrice(price) {
    return new Intl.NumberFormat("hu-HU").format(price) + " Ft";
}

// ==========================================
// SAJÁT ÉRTESÍTÉS (TOAST)
// ==========================================

function showToast(message) {
    let toast = document.getElementById("dailychoice-toast");

    if (!toast) {
        toast = document.createElement("div");
        toast.id = "dailychoice-toast";
        toast.className = "dailychoice-toast";
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(window.toastTimeout);

    window.toastTimeout = setTimeout(function () {
        toast.classList.remove("show");
    }, 3000);
}

function normalizeText(text) {
    return String(text)
        .toLocaleLowerCase("hu")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

const tagNames = {
    "gluten-free": "Gluténmentes",
    "lactose-free": "Laktózmentes",
    "sugar-free": "Cukormentes",
    "vegan": "Vegán",
    "vegetarian": "Vegetáriánus",
    "high-protein": "Magas fehérjetartalmú"
};

// ==========================================
// TERMÉKLISTA
// ==========================================

const productGrid = document.getElementById("product-grid");

if (productGrid && typeof products !== "undefined") {
    const searchInput = document.getElementById("product-search");
    const categoryFilter = document.getElementById("category-filter");
    const sortFilter = document.getElementById("sort-filter");
    const countElement = document.getElementById("products-count");
    const noProducts = document.getElementById("no-products");

    const params = new URLSearchParams(window.location.search);

    // A kezdőoldalról érkező keresés és kategória beolvasása

// Keresés beolvasása az URL-ből
searchInput.value = params.get("q") || "";

// Kategória beolvasása az URL-ből
const requestedCategory = params.get("category") || "";

// Megkeressük a kategória pontos nevét a termékadatbázisban
const matchingProduct = products.find(function (product) {
    return normalizeText(product.category) ===
           normalizeText(requestedCategory);
});

const initialCategory = matchingProduct
    ? matchingProduct.category
    : "";

// Megpróbáljuk beállítani a legördülő listát
categoryFilter.value = initialCategory;

// Ha a HTML-ben eltérő value szerepel, létrehozzuk a megfelelő opciót
if (initialCategory && categoryFilter.value !== initialCategory) {
    const option = document.createElement("option");
    option.value = initialCategory;
    option.textContent = initialCategory;
    categoryFilter.appendChild(option);
    categoryFilter.value = initialCategory;
}


    function renderProducts() {
        const searchTerm = normalizeText(searchInput.value.trim());
        const selectedCategory = categoryFilter.value;
        const sortValue = sortFilter.value;

        let filteredProducts = products.filter(function (product) {
            const matchesSearch =
                normalizeText(product.name + " " + product.description)
                    .includes(searchTerm);

            const matchesCategory =
                !selectedCategory ||
                normalizeText(product.category) === normalizeText(selectedCategory);

            return matchesSearch && matchesCategory;
        });

        // Rendezés
        filteredProducts.sort(function (a, b) {
            if (sortValue === "price-asc") {
                return a.price - b.price;
            }

            if (sortValue === "price-desc") {
                return b.price - a.price;
            }

            return a.name.localeCompare(b.name, "hu");
        });

        countElement.textContent =
            filteredProducts.length + " termék található";

        noProducts.hidden = filteredProducts.length !== 0;

        productGrid.innerHTML = filteredProducts.map(function (product) {
            const tagsHTML = product.tags.map(function (tag) {
                return `<span class="product-tag">${tagNames[tag] || tag}</span>`;
            }).join("");

            const stockHTML = product.stock > 0
                ? `<span class="stock-available">Raktáron (${product.stock} db)</span>`
                : `<span class="stock-unavailable">Nincs készleten</span>`;

            const addButton = product.stock > 0
                ? `<button class="add-cart-button" data-add-to-cart="${product.id}">
                       Kosárba
                   </button>`
                : `<button class="add-cart-button" disabled>
                       Nincs készleten
                   </button>`;

            return `
                <article class="product-card">
                    <div class="product-image">
                        <img
                            src="${product.image}"
                            alt="${product.name}"
                            onerror="this.style.display='none'; this.nextElementSibling.style.display='block';"
                        >
                        <span class="product-image-placeholder" style="display:none;">📦</span>
                    </div>

                    <div class="product-info">
                        <h2>${product.name}</h2>

                        <p class="product-description">
                            ${product.description}
                        </p>

                        <p class="product-calories">
                            Energia: ${product.kcalPer100g} kcal / 100 g
                        </p>

                        <div class="product-tags">
                            ${tagsHTML}
                        </div>

                        <p class="product-stock">
                            ${stockHTML}
                        </p>

                        <p class="product-price">
                            ${formatPrice(product.price)}
                        </p>

                        <div class="product-buttons">
                            <a class="details-button" href="product.html?id=${product.id}&return=${encodeURIComponent(window.location.pathname + window.location.search)}">
                                Részletek
                            </a>
                            ${addButton}
                        </div>
                    </div>
                </article>
            `;
        }).join("");
    }

    searchInput.addEventListener("input", renderProducts);
    categoryFilter.addEventListener("change", renderProducts);
    sortFilter.addEventListener("change", renderProducts);

    // Termék kosárba helyezése
    productGrid.addEventListener("click", function (event) {
        const button = event.target.closest("[data-add-to-cart]");

        if (!button) return;

        const productId = Number(button.dataset.addToCart);
        const product = products.find(item => item.id === productId);

        if (!product || product.stock <= 0) return;

        const cart = getCart();
        const existingItem = cart.find(item => item.productId === productId);

        if (existingItem) {
            if (existingItem.quantity >= product.stock) {
                showToast("A termékből nincs több készleten!");
                return;
            }

            existingItem.quantity += 1;
        } else {
            cart.push({
                productId: productId,
                quantity: 1
            });
        }

        localStorage.setItem("dailyChoiceCart", JSON.stringify(cart));
        updateCartCount();

        showToast("A termék bekerült a kosárba!");
    });

    renderProducts();
}

