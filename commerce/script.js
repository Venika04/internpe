document.addEventListener('DOMContentLoaded', () => {
    const productsContainer = document.getElementById('products');
    const searchInput = document.getElementById('search');
    const searchBtn = document.getElementById('search-btn');
    const categoryBtns = document.querySelectorAll('.category-btn');
    const cartIcon = document.getElementById('cart-icon');
    const cartModal = document.getElementById('cart-modal');
    const closeCart = document.getElementById('close-cart');
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');
    const cartCount = document.getElementById('cart-count');
    const checkoutBtn = document.getElementById('checkout-btn');
    const productModal = document.getElementById('product-modal');
    const closeProduct = document.getElementById('close-product');
    const productDetails = document.getElementById('product-details');

    // Sample products data
    const products = [
        { id: 1, name: 'Laptop', price: '80,000', category: 'electronics', image: './images/laptop.jpg', description: 'High-performance laptop for work and play.' },
        { id: 2, name: 'T-Shirt', price: '499', category: 'clothing', image: './images/t-shirt.jpg', description: 'Comfortable cotton t-shirt.' },
        { id: 3, name: 'Book: JavaScript Guide', price: '299', category: 'books', image: './images/book.jpg', description: 'Learn JavaScript from basics to advanced.' },
        { id: 4, name: 'Smartphone', price: '69,999', category: 'electronics', image: './images/phone.jpg', description: 'Latest smartphone with great camera.' },
        { id: 5, name: 'Jeans', price: '999', category: 'clothing', image: './images/jeans.jpg', description: 'Stylish denim jeans.' },
        { id: 6, name: 'Novel: Mystery', price: '599', category: 'books', image: './images/novel.jpg', description: 'Thrilling mystery novel.' },
    ];

    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    let currentCategory = 'all';
    let currentSearch = '';

    // Render products
    function renderProducts() {
        productsContainer.innerHTML = '';
        const filtered = products.filter(p => 
            (currentCategory === 'all' || p.category === currentCategory) &&
            p.name.toLowerCase().includes(currentSearch.toLowerCase())
        );
        filtered.forEach(product => {
            const productEl = document.createElement('div');
            productEl.className = 'product';
            productEl.innerHTML = `
                <img src="${product.image}" alt="${product.name}">
                <div class="product-info">
                    <h3>${product.name}</h3>
                    <p class="price">₹ ${product.price}</p>
                    <button class="add-to-cart" data-id="${product.id}">Add to Cart</button>
                </div>
            `;
            productsContainer.appendChild(productEl);
            gsap.from(productEl, { opacity: 0, y: 20, duration: 0.5 });
        });
    }

    // Update cart
    function updateCart() {
        cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartItems.innerHTML = '';
        let total = 0;
        cart.forEach(item => {
            const itemEl = document.createElement('div');
            itemEl.className = 'cart-item';
            itemEl.innerHTML = `
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <p>$${item.price} x ${item.quantity}</p>
                </div>
                <div class="cart-item-controls">
                    <button class="decrease" data-id="${item.id}">-</button>
                    <span>${item.quantity}</span>
                    <button class="increase" data-id="${item.id}">+</button>
                    <button class="remove" data-id="${item.id}">Remove</button>
                </div>
            `;
            cartItems.appendChild(itemEl);
            total += item.price * item.quantity;
        });
        cartTotal.textContent = total.toFixed(2);
        localStorage.setItem('cart', JSON.stringify(cart));
    }

    // Add to cart
    function addToCart(productId) {
        const product = products.find(p => p.id == productId);
        const existing = cart.find(item => item.id == productId);
        if (existing) {
            existing.quantity++;
        } else {
            cart.push({ ...product, quantity: 1 });
        }
        updateCart();
        gsap.to(cartIcon, { scale: 1.2, duration: 0.2, yoyo: true, repeat: 1 });
    }

    // Event listeners
    productsContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('add-to-cart')) {
            addToCart(e.target.dataset.id);
        } else if (e.target.closest('.product')) {
            const productId = e.target.closest('.product').querySelector('.add-to-cart').dataset.id;
            const product = products.find(p => p.id == productId);
            productDetails.innerHTML = `
                <img src="${product.image}" alt="${product.name}">
                <h2>${product.name}</h2>
                <p>${product.description}</p>
                <p class="price">$${product.price}</p>
                <button class="add-to-cart" data-id="${product.id}">Add to Cart</button>
            `;
            productModal.style.display = 'block';
            gsap.from(productModal, { opacity: 0, scale: 0.8, duration: 0.3 });
        }
    });

    cartItems.addEventListener('click', (e) => {
        const id = e.target.dataset.id;
        const item = cart.find(i => i.id == id);
        if (e.target.classList.contains('increase')) {
            item.quantity++;
        } else if (e.target.classList.contains('decrease')) {
            item.quantity--;
            if (item.quantity === 0) cart = cart.filter(i => i.id != id);
        } else if (e.target.classList.contains('remove')) {
            cart = cart.filter(i => i.id != id);
        }
        updateCart();
    });

    searchBtn.addEventListener('click', () => {
        currentSearch = searchInput.value;
        renderProducts();
    });

    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            currentSearch = searchInput.value;
            renderProducts();
        }
    });

    categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            categoryBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCategory = btn.dataset.category;
            renderProducts();
        });
    });

    cartIcon.addEventListener('click', () => {
        cartModal.style.display = 'block';
        gsap.from(cartModal, { opacity: 0, y: -50, duration: 0.3 });
    });

    closeCart.addEventListener('click', () => {
        cartModal.style.display = 'none';
    });

    closeProduct.addEventListener('click', () => {
        productModal.style.display = 'none';
    });

    checkoutBtn.addEventListener('click', () => {
        alert('Checkout successful! (This is a demo)');
        cart = [];
        updateCart();
        cartModal.style.display = 'none';
    });

    window.addEventListener('click', (e) => {
        if (e.target === cartModal) cartModal.style.display = 'none';
        if (e.target === productModal) productModal.style.display = 'none';
    });

    renderProducts();
    updateCart();
});