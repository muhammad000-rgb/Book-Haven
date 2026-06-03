// Global variables
let cart = JSON.parse(localStorage.getItem("cart")) || [];
let users = JSON.parse(localStorage.getItem("users")) || [];
let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;

// Book database
const booksDatabase = [
    { id: 1, name: "Java Programming", author: "Joyce Farrell", price: 1200, category: "Programming", image: "images/book1.jpg", stock: 10 },
    { id: 2, name: "Python Programming", author: "John Russel", price: 1000, category: "Programming", image: "images/book2.jpg", stock: 8 },
    { id: 3, name: "Web Development", author: "Ayush Mauryavanshi", price: 1500, category: "Web Dev", image: "images/book3.jpg", stock: 5 },
    { id: 4, name: "JavaScript Guide", author: "David Flanagan", price: 1300, category: "Programming", image: "images/book1.jpg", stock: 7 },
    { id: 5, name: "React Basics", author: "Alex Banks", price: 1400, category: "Web Dev", image: "images/book2.jpg", stock: 6 },
    { id: 6, name: "Data Science", author: "Joel Grus", price: 1600, category: "Data", image: "images/book3.jpg", stock: 4 }
];

// Initialize demo users if empty
if (users.length === 0) {
    users = [
        { id: 1, name: "Demo User", email: "demo@bookhaven.com", password: "123456" }
    ];
    localStorage.setItem("users", JSON.stringify(users));
}

// ============ CART FUNCTIONS ============
function addToCart(name, price, id = null) {
    let item = cart.find(i => i.name === name);
    
    if (item) {
        if (item.qty < getBookStock(name)) {
            item.qty++;
            showToast(`${name} quantity increased!`, "success");
        } else {
            showToast(`Sorry, only ${getBookStock(name)} available!`, "error");
            return;
        }
    } else {
        cart.push({ id: cart.length + 1, name, price, qty: 1 });
        showToast(`${name} added to cart!`, "success");
    }
    
    saveCart();
}

function removeFromCart(itemId) {
    cart = cart.filter(item => item.id !== itemId);
    saveCart();
    showToast("Item removed from cart", "info");
    if (window.location.pathname.includes("cart.html")) {
        displayCartPage();
    }
}

function updateQuantity(itemId, newQty) {
    const item = cart.find(i => i.id === itemId);
    if (item) {
        const stock = getBookStock(item.name);
        if (newQty > stock) {
            showToast(`Only ${stock} available!`, "error");
            return;
        }
        if (newQty <= 0) {
            removeFromCart(itemId);
        } else {
            item.qty = newQty;
            saveCart();
            if (window.location.pathname.includes("cart.html")) {
                displayCartPage();
            }
        }
    }
}

function getBookStock(bookName) {
    const book = booksDatabase.find(b => b.name === bookName);
    return book ? book.stock : 10;
}

function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
}

function updateCartCount() {
    let count = cart.reduce((sum, item) => sum + item.qty, 0);
    document.querySelectorAll("#cartCount").forEach(el => {
        if (el) el.innerText = count;
    });
}

function getCartTotal() {
    return cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
}

// ============ DISPLAY FUNCTIONS ============
function displayBooks() {
    const grid = document.querySelector(".grid");
    if (!grid) return;
    
    const searchTerm = document.getElementById("searchInput")?.value.toLowerCase() || "";
    
    const filtered = booksDatabase.filter(book => 
        book.name.toLowerCase().includes(searchTerm) || 
        book.author.toLowerCase().includes(searchTerm)
    );
    
    grid.innerHTML = filtered.map(book => `
        <div class="card" data-name="${book.name}">
            <img src="${book.image}" alt="${book.name}" onerror="this.src='https://via.placeholder.com/200x220?text=Book'">
            <div class="card-content">
                <h3>${book.name}</h3>
                <p class="author">by ${book.author}</p>
                <p class="price">₹${book.price}</p>
                <p class="stock ${book.stock < 3 ? 'text-danger' : ''}">${book.stock} in stock</p>
                <div class="card-actions">
                    <button onclick="addToCart('${book.name}', ${book.price}, ${book.id})">Add to Cart</button>
                    <button class="view-btn" onclick="viewBook(${book.id})">View</button>
                </div>
            </div>
        </div>
    `).join("");
}

function viewBook(bookId) {
    const book = booksDatabase.find(b => b.id === bookId);
    if (book) {
        alert(`📖 ${book.name}\n✍️ Author: ${book.author}\n💰 Price: ₹${book.price}\n📚 Stock: ${book.stock}`);
    }
}

function searchBooks() {
    displayBooks();
}

// ============ CART PAGE ============
function displayCartPage() {
    const cartContainer = document.getElementById("cartItems");
    const totalContainer = document.getElementById("totalPrice");
    
    if (!cartContainer) return;
    
    if (cart.length === 0) {
        cartContainer.innerHTML = `
            <div class="text-center py-5">
                <h3>Your cart is empty</h3>
                <a href="index.html" class="btn btn-primary mt-3">Continue Shopping</a>
            </div>
        `;
        if (totalContainer) totalContainer.innerHTML = "";
        return;
    }
    
    cartContainer.innerHTML = cart.map(item => {
        const book = booksDatabase.find(b => b.name === item.name);
        return `
            <div class="cart-item">
                <div class="cart-item-info">
                    <img src="${book?.image || 'images/book1.jpg'}" alt="${item.name}">
                    <div class="cart-item-details">
                        <h4>${item.name}</h4>
                        <p>₹${item.price}</p>
                    </div>
                </div>
                <div class="cart-item-price">₹${item.price * item.qty}</div>
                <div class="cart-item-quantity">
                    <button onclick="updateQuantity(${item.id}, ${item.qty - 1})">-</button>
                    <input type="number" value="${item.qty}" min="1" max="${book?.stock || 10}" 
                           onchange="updateQuantity(${item.id}, parseInt(this.value))">
                    <button onclick="updateQuantity(${item.id}, ${item.qty + 1})">+</button>
                </div>
                <button class="cart-item-remove" onclick="removeFromCart(${item.id})">🗑️</button>
            </div>
        `;
    }).join("");
    
    const total = getCartTotal();
    const shipping = total > 2000 ? 0 : 100;
    const grandTotal = total + shipping;
    
    if (totalContainer) {
        totalContainer.innerHTML = `
            <div class="summary-card">
                <h3>Order Summary</h3>
                <div class="summary-row">
                    <span>Subtotal:</span>
                    <span>₹${total}</span>
                </div>
                <div class="summary-row">
                    <span>Shipping:</span>
                    <span>₹${shipping}</span>
                </div>
                <div class="summary-total">
                    <span>Total:</span>
                    <span>₹${grandTotal}</span>
                </div>
                <button onclick="proceedToCheckout()" style="margin-top: 20px;">Proceed to Checkout</button>
            </div>
        `;
    }
}

function proceedToCheckout() {
    if (!currentUser) {
        showToast("Please login first!", "error");
        setTimeout(() => window.location.href = "login.html", 1500);
    } else {
        window.location.href = "checkout.html";
    }
}

// ============ CHECKOUT ============
function placeOrder() {
    const name = document.querySelector(".form-container input[placeholder='Name']")?.value;
    const address = document.querySelector(".form-container input[placeholder='Address']")?.value;
    const phone = document.querySelector(".form-container input[placeholder='Phone']")?.value;
    
    if (!name || !address || !phone) {
        showToast("Please fill all fields!", "error");
        return;
    }
    
    const order = {
        id: Date.now(),
        user: currentUser?.name || "Guest",
        items: [...cart],
        total: getCartTotal(),
        date: new Date().toLocaleString(),
        shipping: { name, address, phone }
    };
    
    let orders = JSON.parse(localStorage.getItem("orders")) || [];
    orders.push(order);
    localStorage.setItem("orders", JSON.stringify(orders));
    
    localStorage.removeItem("cart");
    cart = [];
    updateCartCount();
    
    showToast("Order placed successfully!", "success");
    setTimeout(() => window.location.href = "invoice.html", 1500);
}

// ============ INVOICE ============
function displayInvoice() {
    const orders = JSON.parse(localStorage.getItem("orders")) || [];
    const lastOrder = orders[orders.length - 1];
    
    if (!lastOrder) {
        window.location.href = "index.html";
        return;
    }
    
    const invoiceContainer = document.getElementById("invoiceContent");
    if (invoiceContainer) {
        invoiceContainer.innerHTML = `
            <div class="invoice-box">
                <h2>Book Haven - Invoice</h2>
                <p>Order #: ${lastOrder.id}</p>
                <p>Date: ${lastOrder.date}</p>
                <p>Customer: ${lastOrder.user}</p>
                <p>Shipping: ${lastOrder.shipping.name}, ${lastOrder.shipping.address}, ${lastOrder.shipping.phone}</p>
                <hr>
                <h3>Items:</h3>
                ${lastOrder.items.map(item => `
                    <div>${item.name} x ${item.qty} = ₹${item.price * item.qty}</div>
                `).join("")}
                <hr>
                <h3>Total: ₹${lastOrder.total}</h3>
                <button onclick="window.location.href='index.html'">Continue Shopping</button>
            </div>
        `;
    }
}

// ============ DARK MODE ============
function toggleDarkMode() {
    document.body.classList.toggle("dark");
    localStorage.setItem("darkMode", document.body.classList.contains("dark"));
}

function loadDarkMode() {
    if (localStorage.getItem("darkMode") === "true") {
        document.body.classList.add("dark");
    }
}

// ============ TOAST ============
function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast-notification ${type === "error" ? "error" : ""}`;
    toast.innerHTML = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// ============ DASHBOARD ============
function loadDashboard() {
    const orders = JSON.parse(localStorage.getItem("orders")) || [];
    const totalOrders = orders.length;
    const totalSpent = orders.reduce((sum, o) => sum + o.total, 0);
    const cartItems = cart.reduce((sum, i) => sum + i.qty, 0);
    
    document.getElementById("stats").innerHTML = `
        <div class="grid" style="grid-template-columns: repeat(3, 1fr);">
            <div class="card"><h3>Total Orders</h3><p class="price">${totalOrders}</p></div>
            <div class="card"><h3>Total Spent</h3><p class="price">₹${totalSpent}</p></div>
            <div class="card"><h3>Cart Items</h3><p class="price">${cartItems}</p></div>
        </div>
    `;
}

// ============ INIT ============
document.addEventListener("DOMContentLoaded", () => {
    loadDarkMode();
    updateCartCount();
    displayBooks();
    
    if (window.location.pathname.includes("cart.html")) {
        displayCartPage();
    }
    
    if (window.location.pathname.includes("dashboard.html")) {
        loadDashboard();
    }
    
    if (window.location.pathname.includes("invoice.html")) {
        displayInvoice();
    }
    
    // Update navbar with user info
    if (currentUser) {
        document.querySelectorAll(".auth-link").forEach(el => {
            if (el) el.innerHTML = `👤 ${currentUser.name}`;
        });
    }
});