
const checkoutForm = document.getElementById("checkout-form");
const generalError = document.getElementById("checkout-general-error");
const noteInput = document.getElementById("note");
const noteCount = document.getElementById("note-count");

const STORAGE_KEY = "dailyChoiceCheckoutData";

// Üres kosárból nem indítható rendelés.
const currentCart = getCart();

if (currentCart.length === 0) {
  window.location.href = "products.html";
}

// Korábban megadott adatok visszatöltése.
function loadCheckoutData() {
  try {
    const savedData = JSON.parse(
      sessionStorage.getItem(STORAGE_KEY)
    );

    if (!savedData) return;

    Object.keys(savedData).forEach(key => {
      const field = checkoutForm.elements[key];

      if (field) {
        field.value = savedData[key];
      }
    });
  } catch (error) {
    console.error("A korábbi rendelési adatok nem tölthetők be.", error);
  }

  updateNoteCount();
}

function saveCheckoutData() {
  const data = {};

  Array.from(checkoutForm.elements).forEach(field => {
    if (field.name) {
      data[field.name] = field.value;
    }
  });

  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function updateNoteCount() {
  noteCount.textContent = noteInput.value.length;
}

// Hibák törlése.
function clearErrors() {
  document.querySelectorAll(".field-error").forEach(element => {
    element.textContent = "";
  });

  document.querySelectorAll(".form-field input, .form-field textarea")
    .forEach(field => {
      field.classList.remove("invalid");
      field.removeAttribute("aria-invalid");
    });

  generalError.textContent = "";
}

// Egy mező hibájának megjelenítése.
function setError(fieldName, message) {
  const field = checkoutForm.elements[fieldName];
  const errorElement = document.getElementById(fieldName + "-error");

  if (field) {
    field.classList.add("invalid");
    field.setAttribute("aria-invalid", "true");
  }

  if (errorElement) {
    errorElement.textContent = message;
  }
}

// Űrlap ellenőrzése.
function validateForm() {
  clearErrors();

  const data = Object.fromEntries(
    new FormData(checkoutForm).entries()
  );

  let valid = true;

  const fullName = data.fullName.trim();
  if (fullName.length < 3) {
    setError("fullName", "A név legalább 3 karakter hosszú legyen.");
    valid = false;
  }

  const email = data.email.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    setError("email", "Adj meg egy érvényes e-mail-címet.");
    valid = false;
  }

  const phone = data.phone.replace(/[\s()-]/g, "");
  const phonePattern = /^(?:\+36|06)\d{8,9}$/;

  if (!phonePattern.test(phone)) {
    setError("phone", "Magyar telefonszámot adj meg +36 vagy 06 előhívóval.");
    valid = false;
  }

  if (!/^\d{4}$/.test(data.zip.trim())) {
    setError("zip", "Az irányítószám pontosan 4 számjegy legyen.");
    valid = false;
  }

  if (data.city.trim().length === 0) {
    setError("city", "A település megadása kötelező.");
    valid = false;
  }

  if (data.street.trim().length === 0) {
    setError("street", "A közterület neve kötelező.");
    valid = false;
  }

  if (data.houseNumber.trim().length === 0) {
    setError("houseNumber", "A házszám megadása kötelező.");
    valid = false;
  }

  if (data.note.length > 500) {
    setError("note", "A megjegyzés legfeljebb 500 karakter lehet.");
    valid = false;
  }

  return valid;
}

// Adatok mentése gépelés közben.
checkoutForm.addEventListener("input", function() {
  saveCheckoutData();
});

noteInput.addEventListener("input", updateNoteCount);

// Tovább az összesítőhöz.
checkoutForm.addEventListener("submit", function(event) {
  event.preventDefault();

  if (getCart().length === 0) {
    window.location.href = "products.html";
    return;
  }

  if (!validateForm()) {
    generalError.textContent =
      "Kérjük, javítsd a pirossal jelölt mezőket!";
    return;
  }

  saveCheckoutData();

  // A következő lépésben elkészítjük ezt az oldalt.
  window.location.href = "order-review.html";
});

loadCheckoutData();
