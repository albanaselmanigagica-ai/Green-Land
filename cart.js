"use strict";

// =====================================
// GREEN LAND - SHOPPING CART
// =====================================

// Lexojmë produktet nga localStorage
let cart = JSON.parse(localStorage.getItem("greenLandCart")) || [];

// Transporti demonstrues.
// Ndryshoje vetëm nëse detyra përcakton një tarifë tjetër.
const SHIPPING_COST = 4;

// ELEMENTET E FAQES
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");

const cartSubtotal = document.getElementById("cart-subtotal");
const shippingCost = document.getElementById("shipping-cost");
const cartTotal = document.getElementById("cart-total");
const checkoutTotal = document.getElementById("checkout-total");

const checkoutButton = document.getElementById("checkout-btn");
const checkoutSection = document.getElementById("checkout-section");
const paymentForm = document.getElementById("payment-form");

const fullNameInput = document.getElementById("full-name");
const cardNumberInput = document.getElementById("card-number");
const expiryInput = document.getElementById("expiry-date");
const cvvInput = document.getElementById("cvv");

const paymentSuccess = document.getElementById("payment-success");

// =====================================
// FORMATIMI I ÇMIMIT
// =====================================

function formatPrice(amount) {
  return `$${amount.toFixed(2)}`;
}

// =====================================
// SHFAQJA E PRODUKTEVE
// =====================================

function renderCart() {
  cartItems.innerHTML = "";

  if (cart.length === 0) {
    cartItems.innerHTML = "<p>Your cart is empty.</p>";
    return;
  }

  cart.forEach((product) => {
    const cartItem = document.createElement("div");
    cartItem.classList.add("cart-item");

    cartItem.innerHTML = cartItem.innerHTML = `
  <img
    src="${product.thumbnail}"
    alt="${product.title}"
    class="cart-product-image"
  >

  <div class="cart-product-details">
    <h3>${product.title}</h3>
    <p>Product from Green Land</p>
  </div>

  <div class="quantity-controls">
    <span class="quantity-number">${product.quantity}</span>

    <div class="quantity-arrows">
      <button
        type="button"
        class="increase-btn"
        aria-label="Increase quantity"
      >▲</button>

      <button
        type="button"
        class="decrease-btn"
        aria-label="Decrease quantity"
      >▼</button>
    </div>
  </div>

  <div class="cart-product-price">
    ${formatPrice(product.price * product.quantity)}
  </div>


<button
  type="button"
  class="remove-btn"
  aria-label="Remove ${product.title}"
  title="Remove product"
>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M3 6h18"/>
    <path d="M8 6V4h8v2"/>
    <path d="M19 6l-1 14H6L5 6"/>
    <path d="M10 10v7"/>
    <path d="M14 10v7"/>
  </svg>
</button>

`;

    `
      <img
        src="${product.thumbnail}"
        alt="${product.title}"
      >

      <div class="cart-item-info">
        <h3>${product.title}</h3>

        <p>Price: ${formatPrice(product.price)}</p>

        <div class="quantity-controls">
          <button
            type="button"
            class="decrease-btn"
            aria-label="Decrease quantity"
          >−</button>

          <span>${product.quantity}</span>

          <button
            type="button"
            class="increase-btn"
            aria-label="Increase quantity"
          >+</button>
        </div>

        <p class="item-subtotal">
          Subtotal:
          ${formatPrice(product.price * product.quantity)}
        </p>

        <button
          type="button"
          class="remove-btn"
        >
          Remove
        </button>
      </div>
    `;

    // SHTO NJË PRODUKT
    cartItem.querySelector(".increase-btn").addEventListener("click", () => {
      changeQuantity(product.id, 1);
    });

    // ZBRIT NJË PRODUKT
    cartItem.querySelector(".decrease-btn").addEventListener("click", () => {
      changeQuantity(product.id, -1);
    });

    // LARGO PRODUKTIN
    cartItem.querySelector(".remove-btn").addEventListener("click", () => {
      removeFromCart(product.id);
    });

    cartItems.appendChild(cartItem);
  });
}

// =====================================
// LLOGARITJA E TOTALIT
// =====================================

function calculateTotal() {
  const subtotal = cart.reduce((sum, product) => {
    return sum + product.price * product.quantity;
  }, 0);

  // Nuk ka transport nëse shporta është bosh
  const shipping = cart.length > 0 ? SHIPPING_COST : 0;

  const total = subtotal + shipping;

  cartSubtotal.textContent = formatPrice(subtotal);
  shippingCost.textContent = formatPrice(shipping);
  cartTotal.textContent = formatPrice(total);
  checkoutTotal.textContent = formatPrice(total);

  // Nuk lejojmë pagesë me shportë bosh
  checkoutButton.disabled = cart.length === 0;
}

// =====================================
// NUMRI I PRODUKTEVE
// =====================================

function updateCartCount() {
  const totalItems = cart.reduce((sum, product) => {
    return sum + product.quantity;
  }, 0);

  cartCount.textContent = totalItems;
}

// =====================================
// RUAJTJA E SHPORTËS
// =====================================

function saveCart() {
  localStorage.setItem("greenLandCart", JSON.stringify(cart));

  renderCart();
  calculateTotal();
  updateCartCount();
}

// =====================================
// NDRYSHIMI I SASISË
// =====================================

function changeQuantity(productId, change) {
  const product = cart.find((item) => item.id === productId);

  if (!product) return;

  // Sasia nuk mund të zbresë nën 1
  product.quantity = Math.max(1, product.quantity + change);

  saveCart();
}

// =====================================
// LARGIMI I PRODUKTIT
// =====================================

// =====================================
// CUSTOM REMOVE CONFIRMATION
// =====================================

const removeModal = document.getElementById("remove-modal");
const cancelRemoveButton = document.getElementById("cancel-remove");
const confirmRemoveButton = document.getElementById("confirm-remove");

let productToRemove = null;
let previousFocusedElement = null;

function closeRemoveModal() {
  removeModal.hidden = true;
  productToRemove = null;

  if (previousFocusedElement?.isConnected) {
    previousFocusedElement.focus();
  }
}

function removeFromCart(productId) {
  const product = cart.find((item) => item.id === productId);

  if (!product) return;

  productToRemove = productId;
  previousFocusedElement = document.activeElement;

  const description = document.getElementById("remove-modal-description");

  description.textContent = `Are you sure you want to remove "${product.title}" from your shopping cart?`;

  removeModal.hidden = false;
  cancelRemoveButton.focus();
}

// CANCEL
cancelRemoveButton.addEventListener("click", () => {
  closeRemoveModal();
});

// CONFIRM REMOVE
confirmRemoveButton.addEventListener("click", () => {
  if (productToRemove === null) return;

  cart = cart.filter((item) => item.id !== productToRemove);

  closeRemoveModal();
  saveCart();
});

// CLOSE WHEN CLICKING OUTSIDE
removeModal.addEventListener("click", (event) => {
  if (event.target === removeModal) {
    closeRemoveModal();
  }
});

// KEYBOARD SUPPORT
document.addEventListener("keydown", (event) => {
  if (removeModal.hidden) return;

  if (event.key === "Escape") {
    closeRemoveModal();
  }

  if (event.key === "Tab") {
    const buttons = [cancelRemoveButton, confirmRemoveButton];

    const first = buttons[0];
    const last = buttons[1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

// =====================================
// FORMATIMI I NUMRIT TË KARTELËS
// =====================================

cardNumberInput.addEventListener("input", function () {
  const digits = this.value.replace(/\D/g, "").slice(0, 16);

  this.value = digits.match(/.{1,4}/g)?.join(" ") || "";
});

// =====================================
// FORMATIMI I DATËS MM/YY
// =====================================

expiryInput.addEventListener("input", function () {
  const digits = this.value.replace(/\D/g, "").slice(0, 4);

  if (digits.length >= 2) {
    this.value = digits.slice(0, 2) + "/" + digits.slice(2);
  } else {
    this.value = digits;
  }
});

// =====================================
// CVV - VETËM NUMRA
// =====================================

cvvInput.addEventListener("input", function () {
  this.value = this.value.replace(/\D/g, "").slice(0, 4);
});

// =====================================
// SHFAQJA E GABIMEVE
// =====================================

function showError(inputId, errorId, message) {
  const input = document.getElementById(inputId);
  const error = document.getElementById(errorId);

  input.classList.add("input-error");
  input.setAttribute("aria-invalid", "true");

  error.textContent = message;
}

// =====================================
// PASTRIMI I GABIMEVE
// =====================================

function clearErrors() {
  document.querySelectorAll(".error-message").forEach((error) => {
    error.textContent = "";
  });

  document.querySelectorAll(".input-error").forEach((input) => {
    input.classList.remove("input-error");
    input.removeAttribute("aria-invalid");
  });
}

// =====================================
// VALIDIMI I FORMULARIT
// =====================================

function validatePayment() {
  clearErrors();

  const name = fullNameInput.value.trim();

  const cardNumber = cardNumberInput.value.replace(/\s/g, "");

  const expiry = expiryInput.value.trim();

  const cvv = cvvInput.value.trim();

  let isValid = true;

  // EMRI
  if (name.length < 3) {
    showError("full-name", "name-error", "Please enter your full name.");
    isValid = false;
  }

  // NUMRI I KARTELËS
  if (!/^\d{16}$/.test(cardNumber)) {
    showError(
      "card-number",
      "card-error",
      "Card number must contain 16 digits.",
    );
    isValid = false;
  }

  // DATA E SKADIMIT
  const expiryMatch = expiry.match(/^(\d{2})\/(\d{2})$/);

  if (!expiryMatch) {
    showError("expiry-date", "expiry-error", "Use MM/YY format.");
    isValid = false;
  } else {
    const month = Number(expiryMatch[1]);
    const year = 2000 + Number(expiryMatch[2]);

    const now = new Date();

    const expiryIsPast =
      year < now.getFullYear() ||
      (year === now.getFullYear() && month < now.getMonth() + 1);

    if (month < 1 || month > 12 || expiryIsPast) {
      showError(
        "expiry-date",
        "expiry-error",
        "Enter a valid future expiry date.",
      );
      isValid = false;
    }
  }

  // CVV
  if (!/^\d{3,4}$/.test(cvv)) {
    showError("cvv", "cvv-error", "CVV must contain 3 or 4 digits.");
    isValid = false;
  }

  return isValid;
}

// =====================================
// SIMULIMI I PAGESËS
// =====================================

paymentForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  if (!validatePayment()) {
    return;
  }

  // Zbrazim shportën pas pagesës së simuluar
  cart = [];

  // Ruajmë ndryshimet dhe përditësojmë faqen
  saveCart();

  // Pastrojmë formularin
  paymentForm.reset();
  clearErrors();

  // Shfaqim mesazhin e suksesit
  paymentSuccess.style.display = "flex";
});

// =====================================
// PASTRIMI I FORMULARIT
// =====================================

paymentForm.reset();
fullNameInput.value = "";

window.addEventListener("pageshow", () => {
  paymentForm.reset();
  fullNameInput.value = "";
});

// =====================================
// NGARKIMI FILLESTAR
// =====================================

renderCart();
calculateTotal();
updateCartCount();
