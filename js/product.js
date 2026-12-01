
// ==========================================
// TERMÉKADATLAP
// ==========================================

const detailContainer = document.getElementById("product-detail");

if (detailContainer) {
    const params = new URLSearchParams(window.location.search);
    const productId = Number(params.get("id"));

    const product = products.find(function (item) {
        return item.id === productId;
    });

    const backLink = document.getElementById("back-to-products");

    // Visszatérés az előző terméklistára
    const returnUrl = params.get("return");

    if (returnUrl && returnUrl.startsWith("/")) {
        backLink.href = returnUrl;
    }

    const categoryNames = {
        protein: "Fehérjeporok",
        vitamin: "Vitaminok",
        creatine: "Kreatinok",
        snack: "Snackek",
        special: "Speciális étrendű élelmiszerek"
    };

    const tagNames = {
        "gluten-free": "Gluténmentes",
        "lactose-free": "Laktózmentes",
        "sugar-free": "Cukormentes",
        vegan: "Vegán",
        vegetarian: "Vegetáriánus",
        "high-protein": "Magas fehérjetartalmú"
    };

    if (!product) {
        detailContainer.innerHTML = `
            <div class="detail-error">
                <h2>A keresett termék nem található.</h2>
                <p>Lehetséges, hogy hibás termékazonosítót adtál meg.</p>
                <a href="products.html" class="button button-primary">
                    Vissza a termékekhez
                </a>
            </div>
        `;
    } else {

        // Kiszerelés és adagméret számszerű értéke
        const packageAmount = parseFloat(product.packageSize);
        const servingAmount = parseFloat(product.servingSize);

        const packageLabel = product.packageSize;
        const servingLabel = product.servingSize;

        // Tápértékek kiszámítása
        function calculateNutrition(value, amount) {
            return value * amount / 100;
        }

        function formatEnergy(value) {
            return Math.round(value) + " kcal";
        }

        function formatNutrient(value) {
            return value.toFixed(1) + " g";
        }

        const nutritionRows = [
            { label: "Energia", key: "energy", energy: true },
            { label: "Fehérje", key: "protein" },
            { label: "Szénhidrát", key: "carbs" },
            { label: "– amelyből cukrok", key: "sugars" },
            { label: "Zsír", key: "fat" },
            { label: "– amelyből telített zsírsavak", key: "saturatedFat" },
            { label: "Só", key: "salt" }
        ];

        function nutritionTable() {
            const rows = nutritionRows.map(function (row) {
                const baseValue = product.nutrition[row.key];

                const packageValue = calculateNutrition(
                    baseValue,
                    packageAmount
                );

                const servingValue = calculateNutrition(
                    baseValue,
                    servingAmount
                );

                const formatter = row.energy
                    ? formatEnergy
                    : formatNutrient;

                return `
                    <tr>
                        <td>${row.label}</td>
                        <td>${formatter(baseValue)}</td>
                        <td>${formatter(packageValue)}</td>
                        <td>${formatter(servingValue)}</td>
                    </tr>
                `;
            }).join("");

            return `
                <div class="nutrition-table-wrapper">
                    <table class="nutrition-table">
                        <thead>
                            <tr>
                                <th>Tápérték</th>
                                <th>100 g</th>
                                <th>Teljes kiszerelés</th>
                                <th>1 adag</th>
                            </tr>
                        </thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>
            `;
        }

        const tagsHTML = product.tags.map(function (tag) {
            return `<span class="product-tag">${tagNames[tag] || tag}</span>`;
        }).join("");

        const stockText = product.stock > 0
            ? `<span class="stock-available">Raktáron – ${product.stock} db</span>`
            : `<span class="stock-unavailable">Nincs készleten</span>`;

        const quantityControls = product.stock > 0
            ? `
                <div class="quantity-selector">
                    <button type="button" id="quantity-minus" aria-label="Mennyiség csökkentése">−</button>
                    <input type="number" id="quantity-input"
                           value="1" min="1" max="${product.stock}"
                           step="1" inputmode="numeric">
                    <button type="button" id="quantity-plus" aria-label="Mennyiség növelése">+</button>
                </div>
                <button type="button" class="button button-primary detail-add-button"
                        id="detail-add-button">
                    Kosárba
                </button>
            `
            : `
                <button type="button" class="button detail-add-button" disabled>
                    Nincs készleten
                </button>
            `;

        detailContainer.innerHTML = `
            <section class="detail-main">

                <div class="detail-image">
                    <img
                        src="${product.image}"
                        alt="${product.name}"
                        onerror="this.style.display='none'; this.nextElementSibling.style.display='block';"
                    >
                    <span class="product-image-placeholder" style="display:none;">📦</span>
                </div>

                <div class="detail-summary">
                    <span class="eyebrow">${categoryNames[product.category]}</span>

                    <h1>${product.name}</h1>

                    <p class="detail-description">
                        ${product.description}
                    </p>

                    <div class="product-tags">${tagsHTML}</div>

                    <div class="detail-meta">
                        <p><strong>Kiszerelés:</strong> ${product.packageSize}</p>
                        <p><strong>Adagméret:</strong> ${product.servingSize}</p>
                        <p><strong>Készlet:</strong> ${stockText}</p>
                    </div>

                    <p class="detail-price">${formatPrice(product.price)}</p>

                    <div class="detail-purchase">
                        ${quantityControls}
                    </div>

                    <p id="detail-message" class="detail-message" aria-live="polite"></p>
                </div>

            </section>

            <section class="detail-section">
                <h2>Termékleírás</h2>
                <p>${product.description}</p>
            </section>

            <section class="detail-section">
                <h2>Tápértékadatok</h2>
                <p class="section-note">
                    A táblázat értékei a megadott 100 grammos adatokból
                    kerülnek kiszámításra.
                </p>
                ${nutritionTable()}
            </section>

            <section class="detail-section">
                <h2>Összetevők</h2>
                <p>${product.ingredients}</p>
            </section>

            <section class="detail-section allergen-section">
                <h2>Allergének és nyomokban előforduló összetevők</h2>
                <p>${product.allergens}</p>
            </section>

            <section class="detail-section">
                <h2>Felhasználási és elkészítési útmutató</h2>
                <p>${product.usage}</p>
            </section>
        `;

        // A vásárlás és mennyiségválasztás működése
        if (product.stock > 0) {
            const quantityInput = document.getElementById("quantity-input");
            const minusButton = document.getElementById("quantity-minus");
            const plusButton = document.getElementById("quantity-plus");
            const addButton = document.getElementById("detail-add-button");
            const message = document.getElementById("detail-message");

            function getValidQuantity() {
                let quantity = Number(quantityInput.value);

                if (!Number.isInteger(quantity) || quantity < 1) {
                    quantity = 1;
                }

                if (quantity > product.stock) {
                    quantity = product.stock;
                }

                quantityInput.value = quantity;
                return quantity;
            }

            minusButton.addEventListener("click", function () {
                const quantity = getValidQuantity();
                quantityInput.value = Math.max(1, quantity - 1);
            });

            plusButton.addEventListener("click", function () {
                const quantity = getValidQuantity();
                quantityInput.value = Math.min(product.stock, quantity + 1);
            });

            quantityInput.addEventListener("change", getValidQuantity);
            quantityInput.addEventListener("blur", getValidQuantity);

            addButton.addEventListener("click", function () {
                const quantity = getValidQuantity();
                const cart = getCart();

                const existingItem = cart.find(function (item) {
                    return item.productId === product.id;
                });

                const currentQuantity = existingItem
                    ? existingItem.quantity
                    : 0;

                if (currentQuantity + quantity > product.stock) {
                    message.textContent =
                        "A kosárban lévő mennyiséggel együtt túllépnéd a készletet!";
                    return;
                }

                if (existingItem) {
                    existingItem.quantity += quantity;
                } else {
                    cart.push({
                        productId: product.id,
                        quantity: quantity
                    });
                }

                localStorage.setItem("dailyChoiceCart", JSON.stringify(cart));

                updateCartCount();

                message.textContent =
                    quantity + " db termék sikeresen bekerült a kosárba!";
            });
        }
    }
}
