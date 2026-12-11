/* =====================================
   GREEN LAND ECOMMERCE
===================================== */

let allProducts = [];
let currentProducts = [];

let currentPage = 1;
const productsPerPage = 12;

let favorites = JSON.parse(localStorage.getItem("greenLandFavorites")) || [];

let cart = JSON.parse(localStorage.getItem("greenLandCart")) || [];

let cartNotificationTimer;

/* =====================================
   FAVORITES
===================================== */

function toggleFavorite(productId) {
  if (favorites.includes(productId)) {
    favorites = favorites.filter((id) => id !== productId);
  } else {
    favorites.push(productId);
  }

  localStorage.setItem("greenLandFavorites", JSON.stringify(favorites));

  renderProducts(currentProducts);
}

/* =====================================
   MARRJA E KATEGORIVE NGA API
===================================== */

async function getCategories() {
  try {
    const response = await fetch("https://dummyjson.com/products/categories");

    if (!response.ok) {
      throw new Error("Gabim gjatë marrjes së kategorive");
    }

    const categories = await response.json();

    renderCategories(categories);
  } catch (error) {
    console.error("Gabim gjatë marrjes së kategorive:", error);
  }
}

/* =====================================
   MARRJA E PRODUKTEVE NGA API
===================================== */

async function getProducts() {
  try {
    const response = await fetch("https://dummyjson.com/products?limit=0");

    if (!response.ok) {
      throw new Error("Gabim gjatë marrjes së produkteve");
    }

    const data = await response.json();

    allProducts = data.products;

    currentPage = 1;
    renderProducts(allProducts);
  } catch (error) {
    console.error("Gabim gjatë marrjes së produkteve:", error);
  }
}

/* =====================================
   SHFAQJA E PRODUKTEVE
===================================== */

function renderProducts(products) {
  const productsContainer = document.getElementById("products-grid");

  if (!productsContainer) return;

  currentProducts = products;

  const totalPages = Math.ceil(products.length / productsPerPage);

  if (currentPage > totalPages || currentPage < 1) {
    currentPage = 1;
  }

  const startIndex = (currentPage - 1) * productsPerPage;

  const endIndex = startIndex + productsPerPage;

  const productsToShow = products.slice(startIndex, endIndex);

  productsContainer.innerHTML = "";

  productsToShow.forEach((product) => {
    const productCard = document.createElement("div");

    productCard.classList.add("product-card");

    productCard.innerHTML = `
      <img
        src="${product.thumbnail}"
        alt="${product.title}"
      >

      <div class="product-info">
        <h3>${product.title}</h3>

        <p class="product-description">
          ${product.description || ""}
        </p>

        <div class="product-bottom">
          <p class="product-price">
            $${product.price.toFixed(2)}
          </p>

          <button
            class="add-to-cart"
            type="button"
          >
            Add to Cart
          </button>

          <button
            class="favorite-btn ${
              favorites.includes(product.id) ? "is-favorite" : ""
            }"
            type="button"
            aria-label="${
              favorites.includes(product.id)
                ? "Remove from favorites"
                : "Add to favorites"
            }"
            aria-pressed="${favorites.includes(product.id)}"
          >
            ${favorites.includes(product.id) ? "♥" : "♡"}
          </button>
        </div>
      </div>
    `;

    // Add to Cart
    const addButton = productCard.querySelector(".add-to-cart");

    addButton.addEventListener("click", () => {
      addToCart(product);
    });

    // Favorites
    const favoriteButton = productCard.querySelector(".favorite-btn");

    favoriteButton.addEventListener("click", () => {
      toggleFavorite(product.id);
    });

    productsContainer.appendChild(productCard);
  });

  renderPagination(totalPages);
}

/* =====================================
   PAGINATION
===================================== */

function renderPagination(totalPages) {
  const paginationContainer = document.getElementById("pagination");

  if (!paginationContainer) return;

  paginationContainer.innerHTML = "";

  if (totalPages <= 1) return;

  function createButton(text, page, disabled = false) {
    const button = document.createElement("button");

    button.textContent = text;
    button.type = "button";
    button.classList.add("page-btn");
    button.disabled = disabled;

    if (page === currentPage && !disabled) {
      button.classList.add("active");
      button.setAttribute("aria-current", "page");
    }

    button.addEventListener("click", () => {
      currentPage = page;

      renderProducts(currentProducts);

      document.getElementById("products")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });

    paginationContainer.appendChild(button);
  }

  function createDots() {
    const dots = document.createElement("span");

    dots.textContent = "…";
    dots.classList.add("pagination-dots");

    paginationContainer.appendChild(dots);
  }

  // Previous
  createButton("‹", currentPage - 1, currentPage === 1);

  let previousPage = 0;

  for (let i = 1; i <= totalPages; i++) {
    const showPage =
      i === 1 ||
      i === totalPages ||
      Math.abs(i - currentPage) <= 1 ||
      (currentPage <= 3 && i <= 4) ||
      (currentPage >= totalPages - 2 && i >= totalPages - 3);

    if (!showPage) continue;

    if (previousPage && i - previousPage > 1) {
      createDots();
    }

    createButton(String(i), i);

    previousPage = i;
  }

  // Next
  createButton("›", currentPage + 1, currentPage === totalPages);
}

/* =====================================
   SHFAQJA E KATEGORIVE
===================================== */

function renderCategories(categories) {
  const categoriesContainer = document.getElementById("categories");

  if (!categoriesContainer) return;

  categoriesContainer.innerHTML = "";

  // Butoni All
  const allButton = document.createElement("button");

  allButton.textContent = "All";
  allButton.type = "button";

  allButton.classList.add("category-btn", "active");

  allButton.dataset.category = "all";

  allButton.addEventListener("click", () => {
    filterProducts("all");
  });

  categoriesContainer.appendChild(allButton);

  // Kategoritë nga API
  categories.forEach((category) => {
    const button = document.createElement("button");

    button.textContent = category.name;
    button.type = "button";
    button.classList.add("category-btn");

    button.dataset.category = category.slug;

    button.addEventListener("click", () => {
      filterProducts(category.slug);
    });

    categoriesContainer.appendChild(button);
  });
}

/* =====================================
   FILTRIMI SIPAS KATEGORIVE
===================================== */

function filterProducts(category) {
  currentPage = 1;

  if (category === "all") {
    renderProducts(allProducts);
  } else {
    const filteredProducts = allProducts.filter(
      (product) => product.category === category,
    );

    renderProducts(filteredProducts);
  }

  const buttons = document.querySelectorAll(".category-btn");

  buttons.forEach((button) => {
    button.classList.remove("active");
  });

  const activeButton = Array.from(buttons).find(
    (button) => button.dataset.category === category,
  );

  if (activeButton) {
    activeButton.classList.add("active");
  }
}

/* =====================================
   NUMRI I PRODUKTEVE NË SHPORTË
===================================== */

function updateCartCount() {
  const cartCount = document.getElementById("cart-count");

  if (!cartCount) return;

  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);

  cartCount.textContent = totalItems;
}

/* =====================================
   NJOFTIMI ADD TO CART
===================================== */

function showCartNotification() {
  let notification = document.getElementById("cart-notification");

  if (!notification) {
    notification = document.createElement("div");

    notification.id = "cart-notification";

    notification.setAttribute("role", "status");
    notification.setAttribute("aria-live", "polite");

    document.body.appendChild(notification);
  }

  notification.textContent = "✓ Product added to cart!";

  notification.classList.add("show");

  clearTimeout(cartNotificationTimer);

  cartNotificationTimer = setTimeout(() => {
    notification.classList.remove("show");
  }, 2500);
}

/* =====================================
   SHTIMI I PRODUKTEVE NË SHPORTË
===================================== */

function addToCart(product) {
  const existingProduct = cart.find((item) => item.id === product.id);

  if (existingProduct) {
    existingProduct.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      thumbnail: product.thumbnail,
      quantity: 1,
    });
  }

  localStorage.setItem("greenLandCart", JSON.stringify(cart));

  updateCartCount();
  showCartNotification();
}

/* =====================================
   FORMATIMI I NUMRIT TË KARTELËS
===================================== */

const cardNumberInput = document.getElementById("card-number");

if (cardNumberInput) {
  cardNumberInput.addEventListener("input", function () {
    let value = this.value.replace(/\D/g, "");

    value = value.substring(0, 16);

    value = value.replace(/(\d{4})(?=\d)/g, "$1 ");

    this.value = value;
  });
}

/* =====================================
   FORMATIMI I DATËS SË SKADIMIT
===================================== */

const expiryInput = document.getElementById("expiry-date");

if (expiryInput) {
  expiryInput.addEventListener("input", function () {
    let value = this.value.replace(/\D/g, "");

    value = value.substring(0, 4);

    if (value.length > 2) {
      value = value.substring(0, 2) + "/" + value.substring(2);
    }

    this.value = value;
  });
}

/* =====================================
   SEARCH FUNCTIONALITY
===================================== */

const searchToggle = document.getElementById("search-toggle");

const searchContainer = document.getElementById("search-container");

const searchInput = document.getElementById("search-input");

const searchClose = document.getElementById("search-close");

if (searchToggle && searchContainer && searchInput && searchClose) {
  // Hap Search pa lëvizur faqen
  searchToggle.addEventListener("click", () => {
    searchContainer.hidden = false;

    searchToggle.setAttribute("aria-expanded", "true");

    searchInput.focus({
      preventScroll: true,
    });
  });

  // Mbyll Search dhe rikthen produktet
  searchClose.addEventListener("click", () => {
    searchContainer.hidden = true;

    searchToggle.setAttribute("aria-expanded", "false");

    searchInput.value = "";

    currentPage = 1;
    renderProducts(allProducts);

    searchToggle.focus({
      preventScroll: true,
    });
  });

  // Kërkimi i produkteve

  // =====================================
  // KËRKIMI I PRODUKTEVE
  // =====================================

  // Filtron produktet gjatë shkrimit
  searchInput.addEventListener("input", () => {
    const searchText = searchInput.value.toLowerCase().trim();

    const filteredProducts = allProducts.filter((product) =>
      product.title.toLowerCase().includes(searchText),
    );

    currentPage = 1;
    renderProducts(filteredProducts);
  });

  // Zbret te produktet vetëm kur shtyp Enter
  searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();

      if (searchInput.value.trim() !== "") {
        document.getElementById("products")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }
  });
} // Mbyll bllokun if të SEARCH FUNCTIONALITY

/* =====================================
   NISJA E FAQES
===================================== */

getCategories();
getProducts();
updateCartCount();
