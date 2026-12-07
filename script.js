
/* =========================================
   TABANG KICKS - COMPLETE JAVASCRIPT
========================================= */

const products = [
    { id: "terra-runner", name: "Terra Runner", category: "Running", price: 2490, badge: "Bestseller", image: "photo-1542291026-7eec264c27ff", alt: "Red running sneaker" },
    { id: "everyday-canvas", name: "Everyday Canvas", category: "Casual", price: 1590, badge: "Easy favorite", image: "photo-1525966222134-fcfa99b8ae77", alt: "Classic canvas sneaker" },
    { id: "court-classic", name: "Court Classic", category: "Sneakers", price: 2190, badge: "New", image: "photo-1552346154-21d32810aba3", alt: "White low-top sneaker" },
    { id: "cloud-step", name: "Cloud Step", category: "Running", price: 2890, badge: "Lightweight", image: "photo-1495555961986-6d4c1ecb7be3", alt: "Lightweight running shoe" },
    { id: "weekend-low", name: "Weekend Low", category: "Casual", price: 1790, badge: "Easy favorite", image: "photo-1520256862855-398228c41684", alt: "Casual low-top shoes" },
    { id: "pace-maker", name: "Pace Maker", category: "Running", price: 3290, badge: "Made to move", image: "photo-1600185365483-26d7a4cc7519", alt: "Sport running shoes" },
    { id: "street-form", name: "Street Form", category: "Sneakers", price: 2390, badge: "Bestseller", image: "photo-1608231387042-66d1773070a5", alt: "Streetwear sneaker" },
    { id: "soft-landing", name: "Soft Landing", category: "Casual", price: 1990, badge: "All-day comfort", image: "photo-1551107696-a4b0c5a0d9a2", alt: "Comfortable casual shoes" },
    { id: "court-side", name: "Court Side", category: "Sneakers", price: 2690, badge: "New", image: "photo-1460353581641-37baddab0fa2", alt: "Classic sports sneaker" },
    { id: "city-sprint", name: "City Sprint", category: "Running", price: 2990, badge: "Made to move", image: "photo-1539185441755-769473a23570", alt: "Modern running shoes" }
].map(product => ({
    ...product,
    imageUrl: `https://images.unsplash.com/${product.image}?auto=format&fit=crop&w=720&q=82`
}));

/* =========================================
   ADMIN ACCOUNT AND STORAGE
========================================= */

const ADMIN_EMAIL = "admin@gmail.com";
const ADMIN_PASSWORD = "admin123";

const CART_KEY = "tabang-kicks-cart";
const ORDERS_KEY = "tabang-kicks-orders";
const SETTINGS_KEY = "tabang-kicks-settings";
const ADMIN_SESSION = "tabang-kicks-admin";

const money = new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0
});

let activeCategory = "All";
let cart = readStored(CART_KEY, []);
let orders = readStored(ORDERS_KEY, []);

let storeSettings = {
    email: "hello@tabangkicks.ph",
    phone: "+63 917 123 4567",
    hours: "Mon – Sat, 9 AM – 6 PM",
    address: "Tabang, Guiguinto, Bulacan, Philippines"
};

storeSettings = {
    ...storeSettings,
    ...readStored(SETTINGS_KEY, {})
};

let toastTimeout;

/* =========================================
   ELEMENT SELECTORS
========================================= */

const $ = selector => document.querySelector(selector);

const productGrid = $("#productGrid");
const cartDrawer = $("#cartDrawer");
const cartOverlay = $("#cartOverlay");
const cartItems = $("#cartItems");
const cartEmpty = $("#cartEmpty");
const cartSummary = $("#cartSummary");

const checkoutDialog = $("#checkoutDialog");
const confirmationDialog = $("#confirmationDialog");
const adminLoginDialog = $("#adminLoginDialog");
const adminDialog = $("#adminDialog");

const toast = $("#toast");

/* =========================================
   STORAGE FUNCTIONS
========================================= */

function readStored(key, fallback) {
    try {
        const stored = localStorage.getItem(key);
        return stored === null ? fallback : JSON.parse(stored);
    } catch (error) {
        console.error("Storage reading error:", error);
        return fallback;
    }
}

function writeStored(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.error("Storage saving error:", error);
        showToast("Unable to save changes.");
        return false;
    }
}

/* =========================================
   GENERAL FUNCTIONS
========================================= */

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function formatMoney(value) {
    return money.format(value);
}

function getProduct(id) {
    return products.find(product => product.id === id);
}

function formatDate(value) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Date unavailable";
    }

    return new Intl.DateTimeFormat("en-PH", {
        dateStyle: "medium",
        timeStyle: "short"
    }).format(date);
}

function showToast(message) {
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("is-visible");

    clearTimeout(toastTimeout);

    toastTimeout = setTimeout(() => {
        toast.classList.remove("is-visible");
    }, 2700);
}

/* =========================================
   PRODUCT DISPLAY
========================================= */

function renderProducts() {
    if (!productGrid) return;

    const sortElement = $("#sortProducts");
    const sortBy = sortElement ? sortElement.value : "default";

    let visibleProducts = activeCategory === "All"
        ? [...products]
        : products.filter(product => product.category === activeCategory);

    if (sortBy === "price-low") {
        visibleProducts.sort((a, b) => a.price - b.price);
    }

    if (sortBy === "price-high") {
        visibleProducts.sort((a, b) => b.price - a.price);
    }

    if (sortBy === "name") {
        visibleProducts.sort((a, b) => a.name.localeCompare(b.name));
    }

    productGrid.innerHTML = visibleProducts.map(product => `
        <article class="product-card">

            <div class="product-image-wrap">

                <img
                    src="${product.imageUrl}"
                    alt="${escapeHTML(product.alt)}"
                    loading="lazy"
                >

                <span class="product-badge">
                    ${escapeHTML(product.badge)}
                </span>

                <button
                    class="quick-add"
                    data-add-product="${product.id}"
                    aria-label="Add ${escapeHTML(product.name)} to bag"
                >+</button>

            </div>

            <div class="product-details">

                <div>
                    <h3 class="product-name">
                        ${escapeHTML(product.name)}
                    </h3>

                    <p class="product-category">
                        ${escapeHTML(product.category)}
                    </p>
                </div>

                <p class="product-price">
                    ${formatMoney(product.price)}
                </p>

            </div>

        </article>
    `).join("");
}

/* =========================================
   SHOPPING CART
========================================= */

function saveCart() {
    writeStored(CART_KEY, cart);
    renderCart();
}

function addToCart(productId) {
    const product = getProduct(productId);

    if (!product) return;

    const existing = cart.find(item => item.id === productId);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            id: productId,
            quantity: 1
        });
    }

    saveCart();
    showToast(`${product.name} added to your bag.`);
}

function changeQuantity(productId, amount) {
    const item = cart.find(entry => entry.id === productId);

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        cart = cart.filter(entry => entry.id !== productId);
    }

    saveCart();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
}

function cartTotal() {
    return cart.reduce((total, item) => {
        const product = getProduct(item.id);

        return total + (
            product ? product.price * item.quantity : 0
        );
    }, 0);
}

function renderCart() {
    if (!cartItems) return;

    cart = cart.filter(item =>
        getProduct(item.id) &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0
    );

    const count = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    if ($("#cartCount")) {
        $("#cartCount").textContent = count;
    }

    if ($("#bagCountLabel")) {
        $("#bagCountLabel").textContent = `(${count})`;
    }

    if (cartEmpty) {
        cartEmpty.hidden = cart.length > 0;
    }

    if (cartSummary) {
        cartSummary.hidden = cart.length === 0;
    }

    cartItems.innerHTML = cart.map(item => {
        const product = getProduct(item.id);

        return `
            <article class="cart-line">

                <img
                    src="${product.imageUrl}"
                    alt="${escapeHTML(product.alt)}"
                >

                <div>
                    <h3>${escapeHTML(product.name)}</h3>

                    <p>${formatMoney(product.price)} each</p>

                    <div class="quantity-controls">

                        <button
                            data-quantity="${product.id}"
                            data-change="-1"
                        >−</button>

                        <span>${item.quantity}</span>

                        <button
                            data-quantity="${product.id}"
                            data-change="1"
                        >+</button>

                    </div>
                </div>

                <div class="cart-line-end">

                    <span>
                        ${formatMoney(product.price * item.quantity)}
                    </span>

                    <button
                        class="remove-item"
                        data-remove="${product.id}"
                    >Remove</button>

                </div>

            </article>
        `;
    }).join("");

    if ($("#cartSubtotal")) {
        $("#cartSubtotal").textContent = formatMoney(cartTotal());
    }

    if ($("#checkoutTotal")) {
        $("#checkoutTotal").textContent = formatMoney(cartTotal());
    }
}

function openCart() {
    if (!cartOverlay || !cartDrawer) return;

    renderCart();

    cartOverlay.hidden = false;

    requestAnimationFrame(() => {
        cartOverlay.classList.add("is-visible");
        cartDrawer.classList.add("is-open");
    });

    cartDrawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("drawer-open");
}

function closeCart() {
    if (!cartOverlay || !cartDrawer) return;

    cartOverlay.classList.remove("is-visible");
    cartDrawer.classList.remove("is-open");

    cartDrawer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("drawer-open");

    setTimeout(() => {
        cartOverlay.hidden = true;
    }, 250);
}

/* =========================================
   STORE SETTINGS
========================================= */

function updateStoreDetails() {
    const emailLink = $('.contact-details a[href^="mailto:"]');
    const phoneLink = $('.contact-details a[href^="tel:"]');

    if (emailLink) {
        emailLink.href = `mailto:${storeSettings.email}`;
        emailLink.querySelector("strong").textContent = storeSettings.email;
    }

    if (phoneLink) {
        phoneLink.href = `tel:${storeSettings.phone.replace(/[^\d+]/g, "")}`;
        phoneLink.querySelector("strong").textContent = storeSettings.phone;
    }

    const address = $(".contact-details small");
    const hours = $(".contact-details > div strong");
    const mapCaption = $(".map-caption div span");
    const mapFrame = $(".map-card iframe");
    const mapButton = $(".visit-section .button-outline");

    if (address) address.textContent = storeSettings.address;
    if (hours) hours.textContent = storeSettings.hours;
    if (mapCaption) mapCaption.textContent = storeSettings.address;

    const mapQuery = encodeURIComponent(storeSettings.address);

    if (mapFrame) {
        mapFrame.src =
            `https://maps.google.com/maps?q=${mapQuery}&z=14&output=embed`;
    }

    if (mapButton) {
        mapButton.href =
            `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
    }
}

/* =========================================
   ORDER FUNCTIONS
========================================= */

function getOrderTotal(order) {
    return order.items.reduce((sum, item) => {
        return sum + item.price * item.quantity;
    }, 0);
}

function orderRows(orderList) {
    if (!orderList.length) {
        return `
            <tr>
                <td colspan="6" class="admin-muted">
                    No confirmed orders yet.
                </td>
            </tr>
        `;
    }

    return orderList.map(order => {
        const itemSummary = order.items.map(item =>
            `${item.quantity}× ${escapeHTML(item.name)}`
        ).join(", ");

        return `
            <tr>

                <td>
                    <span class="order-id">
                        ${escapeHTML(order.id)}
                    </span>
                </td>

                <td>
                    <span class="order-customer">
                        ${escapeHTML(order.customer.name)}
                    </span>
                    <br>
                    <span class="admin-muted">
                        ${escapeHTML(order.customer.email)}
                        · ${escapeHTML(order.customer.phone)}
                    </span>
                    <br>
                    <span class="admin-muted">
                        ${escapeHTML(order.customer.address)}
                    </span>
                </td>

                <td>${itemSummary}</td>

                <td>${escapeHTML(order.payment)}</td>

                <td>
                    <strong>${formatMoney(getOrderTotal(order))}</strong>
                </td>

                <td>
                    <span class="status-pill">Confirmed</span>
                    <br>
                    <span class="admin-muted">
                        ${escapeHTML(formatDate(order.createdAt))}
                    </span>
                </td>

            </tr>
        `;
    }).join("");
}

/* =========================================
   ADMIN OVERVIEW
========================================= */

function renderOverview() {
    const revenue = orders.reduce(
        (total, order) => total + getOrderTotal(order),
        0
    );

    const itemCount = orders.reduce((total, order) => {
        return total + order.items.reduce(
            (count, item) => count + item.quantity,
            0
        );
    }, 0);

    return `
        <div class="admin-welcome">
            <h2>Welcome to your shop.</h2>
            <p>Here's how Tabang Kicks is doing so far.</p>
        </div>

        <div class="metric-grid">

            <article class="metric-card">
                <span>CONFIRMED SALES</span>
                <strong>${formatMoney(revenue)}</strong>
            </article>

            <article class="metric-card">
                <span>ORDERS</span>
                <strong>${orders.length}</strong>
            </article>

            <article class="metric-card">
                <span>PAIRS ORDERED</span>
                <strong>${itemCount}</strong>
            </article>

        </div>

        <section class="admin-panel">

            <div class="admin-panel-heading">
                <h2>Recent sales</h2>
                <span class="admin-muted">Most recent orders first</span>
            </div>

            <div class="admin-table-wrap">

                <table class="admin-table">

                    <thead>
                        <tr>
                            <th>Order</th>
                            <th>Customer & delivery</th>
                            <th>Items</th>
                            <th>Payment</th>
                            <th>Total</th>
                            <th>Status</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${orderRows([...orders].reverse().slice(0, 5))}
                    </tbody>

                </table>

            </div>

        </section>
    `;
}

/* =========================================
   ADMIN SALES
========================================= */

function getFilteredOrders() {
    const search = $("#salesSearch")?.value.trim().toLowerCase() || "";
    const period = $("#salesPeriod")?.value || "all";

    const now = new Date();

    return [...orders].reverse().filter(order => {
        const orderDate = new Date(order.createdAt);

        const matchesText = !search || [
            order.id,
            order.customer.name,
            order.customer.email,
            order.customer.phone
        ].some(value =>
            String(value).toLowerCase().includes(search)
        );

        const matchesPeriod =
            period === "all" ||
            (
                period === "month" &&
                orderDate.getMonth() === now.getMonth() &&
                orderDate.getFullYear() === now.getFullYear()
            ) ||
            (
                period === "today" &&
                orderDate.toDateString() === now.toDateString()
            );

        return matchesText && matchesPeriod;
    });
}

function renderSales() {
    return `
        <section class="admin-panel">

            <div class="admin-panel-heading">
                <h2>Confirmed orders</h2>
                <span class="admin-muted">${orders.length} total</span>
            </div>

            <p class="admin-muted">
                Confirmed checkout orders with customer information,
                delivery address, items, and payment method.
            </p>

            <div class="admin-toolbar">

                <input
                    id="salesSearch"
                    type="search"
                    placeholder="Search customer, phone, or order"
                >

                <select id="salesPeriod">
                    <option value="all">All time</option>
                    <option value="month">This month</option>
                    <option value="today">Today</option>
                </select>

            </div>

            <div class="admin-table-wrap">

                <table class="admin-table">

                    <thead>
                        <tr>
                            <th>Order</th>
                            <th>Customer & delivery</th>
                            <th>Items</th>
                            <th>Payment</th>
                            <th>Total</th>
                            <th>Status</th>
                        </tr>
                    </thead>

                    <tbody id="salesRows">
                        ${orderRows(getFilteredOrders())}
                    </tbody>

                </table>

            </div>

        </section>
    `;
}

function updateSalesRows() {
    const rows = $("#salesRows");

    if (rows) {
        rows.innerHTML = orderRows(getFilteredOrders());
    }
}

/* =========================================
   ADMIN PRODUCTS
========================================= */

function renderProductsAdmin() {
    return `
        <section class="admin-panel">

            <div class="admin-panel-heading">
                <h2>Current collection</h2>
                <span class="admin-muted">${products.length} styles</span>
            </div>

            <p class="admin-muted">
                Product catalogue and prices are managed in script.js.
            </p>

            <div class="admin-product-list">

                ${products.map(product => `
                    <article class="admin-product">

                        <img
                            src="${product.imageUrl}"
                            alt="${escapeHTML(product.alt)}"
                        >

                        <div>
                            <strong>${escapeHTML(product.name)}</strong>
                            <span>${escapeHTML(product.category)}</span>
                        </div>

                        <b>${formatMoney(product.price)}</b>

                    </article>
                `).join("")}

            </div>

        </section>
    `;
}

/* =========================================
   ADMIN SETTINGS
========================================= */

function renderSettings() {
    return `
        <section class="admin-panel">

            <div class="admin-panel-heading">
                <h2>Store contact details</h2>
            </div>

            <p class="admin-muted">
                Update your public store contact details and location.
            </p>

            <form class="settings-form" id="settingsForm">

                <label>
                    Store email
                    <input
                        name="email"
                        type="email"
                        required
                        value="${escapeHTML(storeSettings.email)}"
                    >
                </label>

                <label>
                    Contact number
                    <input
                        name="phone"
                        type="tel"
                        required
                        value="${escapeHTML(storeSettings.phone)}"
                    >
                </label>

                <label>
                    Store hours
                    <input
                        name="hours"
                        required
                        value="${escapeHTML(storeSettings.hours)}"
                    >
                </label>

                <label>
                    Store location / address
                    <textarea
                        name="address"
                        rows="2"
                        required
                    >${escapeHTML(storeSettings.address)}</textarea>
                </label>

                <button class="button button-dark" type="submit">
                    Save store details →
                </button>

            </form>

        </section>
    `;
}

function saveSettings(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const updatedSettings = {
        email: String(formData.get("email")).trim(),
        phone: String(formData.get("phone")).trim(),
        hours: String(formData.get("hours")).trim(),
        address: String(formData.get("address")).trim()
    };

    if (!writeStored(SETTINGS_KEY, updatedSettings)) return;

    storeSettings = updatedSettings;

    updateStoreDetails();

    showToast("Store details saved.");

    showAdminView("settings");
}

/* =========================================
   ADMIN INFORMATION
========================================= */

function renderInformation() {
    return `
        <section class="admin-panel">

            <div class="admin-panel-heading">
                <h2>Store profile</h2>
            </div>

            <ul class="admin-info-list">

                <li>
                    <strong>Store name</strong>
                    <span>Tabang Kicks</span>
                </li>

                <li>
                    <strong>Email</strong>
                    <span>${escapeHTML(storeSettings.email)}</span>
                </li>

                <li>
                    <strong>Contact number</strong>
                    <span>${escapeHTML(storeSettings.phone)}</span>
                </li>

                <li>
                    <strong>Store hours</strong>
                    <span>${escapeHTML(storeSettings.hours)}</span>
                </li>

                <li>
                    <strong>Location</strong>
                    <span>${escapeHTML(storeSettings.address)}</span>
                </li>

            </ul>

        </section>

        <section class="admin-panel">

            <div class="admin-panel-heading">
                <h2>Ordering & payment</h2>
            </div>

            <ul class="admin-info-list">

                <li>
                    <strong>Order process</strong>
                    <span>Customer adds products to bag and confirms checkout.</span>
                </li>

                <li>
                    <strong>Payment options</strong>
                    <span>Cash on delivery, GCash, and Maya.</span>
                </li>

                <li>
                    <strong>Delivery offer</strong>
                    <span>Free delivery promotion for orders over ₱3,000.</span>
                </li>

                <li>
                    <strong>Sales reporting</strong>
                    <span>Confirmed orders appear in Sales & Orders.</span>
                </li>

            </ul>

        </section>

        <section class="admin-panel">

            <div class="admin-panel-heading">
                <h2>Catalog & inventory</h2>
            </div>

            <ul class="admin-info-list">

                <li>
                    <strong>Catalog</strong>
                    <span>${products.length} demo shoe styles.</span>
                </li>

                <li>
                    <strong>Categories</strong>
                    <span>Sneakers, Running, and Casual.</span>
                </li>

                <li>
                    <strong>Update products</strong>
                    <span>Edit the products list in script.js.</span>
                </li>

                <li>
                    <strong>Product photos</strong>
                    <span>Images load from Unsplash and require internet.</span>
                </li>

            </ul>

        </section>

        <section class="admin-panel">

            <div class="admin-panel-heading">
                <h2>Admin access & limitations</h2>
            </div>

            <ul class="admin-info-list">

                <li>
                    <strong>Demo sign-in email</strong>
                    <span>${ADMIN_EMAIL}</span>
                </li>

                <li>
                    <strong>Demo sign-in password</strong>
                    <span>${ADMIN_PASSWORD}</span>
                </li>

                <li>
                    <strong>Order storage</strong>
                    <span>Orders are stored in this browser's local storage.</span>
                </li>

                <li>
                    <strong>Security</strong>
                    <span>Demo only. Use secure server-side authentication for a real store.</span>
                </li>

            </ul>

        </section>
    `;
}

/* =========================================
   ADMIN NAVIGATION
========================================= */

const adminViews = {
    overview: {
        title: "Overview",
        render: renderOverview
    },

    sales: {
        title: "Sales & Orders",
        render: renderSales
    },

    products: {
        title: "Products",
        render: renderProductsAdmin
    },

    settings: {
        title: "Settings",
        render: renderSettings
    },

    information: {
        title: "More Information",
        render: renderInformation
    }
};

function showAdminView(viewName) {
    const view = adminViews[viewName] || adminViews.overview;

    const adminTitle = $("#adminTitle");
    const adminContent = $("#adminContent");

    if (!adminTitle || !adminContent) {
        console.error("Admin HTML elements are missing.");
        return;
    }

    adminTitle.textContent = view.title;

    adminContent.innerHTML = view.render();

    document.querySelectorAll("[data-admin-view]").forEach(button => {
        button.classList.toggle(
            "is-active",
            button.dataset.adminView === viewName
        );
    });

    if (viewName === "sales") {
        $("#salesSearch")?.addEventListener("input", updateSalesRows);
        $("#salesPeriod")?.addEventListener("change", updateSalesRows);
    }

    if (viewName === "settings") {
        $("#settingsForm")?.addEventListener("submit", saveSettings);
    }
}

/* =========================================
   ADMIN LOGIN
========================================= */

function openAdmin() {
    if (sessionStorage.getItem(ADMIN_SESSION) === "signed-in") {
        showAdminView("overview");
        adminDialog?.showModal();
    } else {
        if ($("#adminLoginError")) {
            $("#adminLoginError").textContent = "";
        }

        adminLoginDialog?.showModal();
    }
}

/* =========================================
   CHECKOUT
========================================= */

function submitCheckout(event) {
    event.preventDefault();

    const form = event.currentTarget;

    if (!form.reportValidity()) return;

    if (cart.length === 0) {
        $("#checkoutError").textContent =
            "Your bag is empty. Add a pair before checking out.";
        return;
    }

    const formData = new FormData(form);

    const order = {
        id: `TK-${Date.now().toString().slice(-8)}`,

        createdAt: new Date().toISOString(),

        customer: {
            name: String(formData.get("name")).trim(),
            email: String(formData.get("email")).trim(),
            phone: String(formData.get("phone")).trim(),
            address: String(formData.get("address")).trim()
        },

        payment: String(formData.get("payment")),

        items: cart.map(item => {
            const product = getProduct(item.id);

            return {
                id: product.id,
                name: product.name,
                price: product.price,
                quantity: item.quantity
            };
        })
    };

    const updatedOrders = [...orders, order];

    if (!writeStored(ORDERS_KEY, updatedOrders)) {
        $("#checkoutError").textContent =
            "Your order could not be saved. Please try again.";
        return;
    }

    orders = updatedOrders;
    cart = [];

    saveCart();

    form.reset();

    $("#checkoutError").textContent = "";

    checkoutDialog.close();
    closeCart();

    $("#confirmationMessage").textContent =
        `Order ${order.id} is confirmed for ${formatMoney(getOrderTotal(order))}. We'll contact you at ${order.customer.phone} to arrange delivery.`;

    confirmationDialog.showModal();
}

/* =========================================
   INITIAL PAGE SETUP
========================================= */

function initializeApp() {

    if ($("#year")) {
        $("#year").textContent = new Date().getFullYear();
    }

    renderProducts();
    renderCart();
    updateStoreDetails();

    /* Product add button */

    productGrid?.addEventListener("click", event => {
        const button = event.target.closest("[data-add-product]");

        if (button) {
            addToCart(button.dataset.addProduct);
        }
    });

    /* Product category filters */

    document.querySelectorAll(".filter-chip").forEach(button => {
        button.addEventListener("click", () => {

            activeCategory = button.dataset.category;

            document.querySelectorAll(".filter-chip").forEach(chip => {
                chip.classList.toggle("is-active", chip === button);
            });

            renderProducts();
        });
    });

    $("#sortProducts")?.addEventListener("change", renderProducts);

    /* Cart controls */

    $("#cartOpen")?.addEventListener("click", openCart);
    $("#cartOverlay")?.addEventListener("click", closeCart);

    $("[data-close-cart]")?.addEventListener("click", closeCart);

    $("#continueShopping")?.addEventListener("click", () => {
        closeCart();
        $("#shop")?.scrollIntoView({ behavior: "smooth" });
    });

    $("#cartItems")?.addEventListener("click", event => {

        const quantityButton = event.target.closest("[data-quantity]");
        const removeButton = event.target.closest("[data-remove]");

        if (quantityButton) {
            changeQuantity(
                quantityButton.dataset.quantity,
                Number(quantityButton.dataset.change)
            );
        }

        if (removeButton) {
            removeFromCart(removeButton.dataset.remove);
        }
    });

    /* Checkout controls */

    $("#checkoutOpen")?.addEventListener("click", () => {
        if (cart.length === 0) {
            showToast("Your bag is empty.");
            return;
        }

        closeCart();

        $("#checkoutTotal").textContent = formatMoney(cartTotal());

        checkoutDialog?.showModal();
    });

    $("#checkoutForm")?.addEventListener("submit", submitCheckout);

    $("#checkoutForm")?.addEventListener("input", () => {
        if ($("#checkoutError")) {
            $("#checkoutError").textContent = "";
        }
    });

    /* Dialog close buttons */

    document.querySelectorAll("[data-close-dialog]").forEach(button => {
        button.addEventListener("click", () => {
            button.closest("dialog")?.close();
        });
    });

    /* Admin opening */

    $("#adminOpen")?.addEventListener("click", openAdmin);

    /* Admin login form */

    $("#adminLoginForm")?.addEventListener("submit", event => {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);

        const email = String(formData.get("email")).trim().toLowerCase();
        const password = String(formData.get("password"));

        if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
            $("#adminLoginError").textContent =
                "That email and password don't match.";
            return;
        }

        sessionStorage.setItem(ADMIN_SESSION, "signed-in");

        event.currentTarget.reset();

        adminLoginDialog.close();

        showAdminView("overview");

        adminDialog.showModal();

        showToast("Welcome to Tabang Kicks Admin!");
    });

    $("#adminLoginForm")?.addEventListener("input", () => {
        if ($("#adminLoginError")) {
            $("#adminLoginError").textContent = "";
        }
    });

    /* ADMIN NAVIGATOR - FIXED */

    $("#adminDialog")?.addEventListener("click", event => {

        const navButton = event.target.closest("[data-admin-view]");

        if (!navButton) return;

        const viewName = navButton.dataset.adminView;

        if (adminViews[viewName]) {
            showAdminView(viewName);
        }
    });

    /* Admin close */

    $("#adminClose")?.addEventListener("click", () => {
        adminDialog?.close();
    });

    /* Admin logout */

    $("#adminLogout")?.addEventListener("click", () => {

        sessionStorage.removeItem(ADMIN_SESSION);

        adminDialog?.close();

        showToast("You have signed out.");
    });

    /* Mobile navigation */

    $("#menuToggle")?.addEventListener("click", event => {

        const button = event.currentTarget;

        const expanded =
            button.getAttribute("aria-expanded") === "true";

        button.setAttribute("aria-expanded", String(!expanded));

        button.setAttribute(
            "aria-label",
            expanded ? "Open navigation" : "Close navigation"
        );

        $("#mainNav")?.classList.toggle("is-open", !expanded);
    });

    document.querySelectorAll("#mainNav a").forEach(link => {

        link.addEventListener("click", () => {

            $("#mainNav")?.classList.remove("is-open");

            $("#menuToggle")?.setAttribute("aria-expanded", "false");

            $("#menuToggle")?.setAttribute(
                "aria-label",
                "Open navigation"
            );
        });
    });

    /* Escape key */

    document.addEventListener("keydown", event => {

        if (
            event.key === "Escape" &&
            cartDrawer?.classList.contains("is-open")
        ) {
            closeCart();
        }
    });
}

/* =========================================
   START APPLICATION
========================================= */

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeApp);
} else {
    initializeApp();
}
