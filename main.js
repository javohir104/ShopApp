let send_btn = document.querySelector('.send_btn')
let API = 'https://dummyjson.com/products'

const productsDiv = document.getElementById('products')
const statusEl = document.getElementById('status')
const statusText = document.getElementById('status-text')
const countText = document.getElementById('count-text')

const modalOverlay = document.getElementById('modalOverlay')
const modalClose = document.getElementById('modalClose')
const modalCartBtn = document.getElementById('modalCartBtn')

const cartBtn = document.getElementById('cartBtn')
const cartOverlay = document.getElementById('cartOverlay')
const cartClose = document.getElementById('cartClose')
const cartItems = document.getElementById('cartItems')
const cartCount = document.getElementById('cartCount')
const cartTotal = document.getElementById('cartTotal')
const cartFooter = document.getElementById('cartFooter')
const flyItem = document.getElementById('flyItem')


let cart = []
let currentProduct = null

function setStatus(msg, loading = false) {
    statusText.textContent = msg
    statusEl.classList.toggle('fetching', loading)
}

function getStars(rating) {
    let html = '<div class="stars">'
    for (let i = 1; i <= 5; i++) {
        html += `<span class="star ${i <= Math.round(rating) ? 'filled' : ''}">★</span>`
    }
    return html + '</div>'
}


function updateCart() {
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0)
    const count = cart.reduce((sum, item) => sum + item.qty, 0)

    cartCount.textContent = count
    cartTotal.textContent = '$' + total.toFixed(2)


    cartCount.classList.remove('bump')
    void cartCount.offsetWidth
    cartCount.classList.add('bump')

    if (cart.length === 0) {
        cartItems.innerHTML = '<div class="cart-empty">🛒 Korzina bo\'sh</div>'
        cartFooter.style.display = 'none'
    } else {
        cartFooter.style.display = 'flex'
        cartItems.innerHTML = ''
        cart.forEach(item => {
            const el = document.createElement('div')
            el.className = 'cart-item'
            el.innerHTML = `
                <img class="cart-item-img" src="${item.thumbnail}" alt="${item.title}">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.title}</div>
                    <div class="cart-item-price">$${item.price}</div>
                </div>
                <div class="cart-item-qty">
                    <button class="qty-btn" data-id="${item.id}" data-action="minus">−</button>
                    <span class="qty-num">${item.qty}</span>
                    <button class="qty-btn" data-id="${item.id}" data-action="plus">+</button>
                </div>
            `
            cartItems.appendChild(el)
        })
    }
}

cartItems.addEventListener('click', (e) => {
    const btn = e.target.closest('.qty-btn')
    if (!btn) return
    const id = parseInt(btn.dataset.id)
    const action = btn.dataset.action
    const item = cart.find(c => c.id === id)
    if (!item) return

    if (action === 'plus') {
        item.qty++
    } else {
        item.qty--
        if (item.qty <= 0) cart = cart.filter(c => c.id !== id)
    }
    updateCart()
})


function flyToCart(fromEl) {
    const from = fromEl.getBoundingClientRect()
    const to = cartBtn.getBoundingClientRect()

    flyItem.textContent = '🛒'
    flyItem.style.left = from.left + from.width / 2 - 25 + 'px'
    flyItem.style.top = from.top + from.height / 2 - 25 + 'px'
    flyItem.style.transition = 'none'
    flyItem.style.opacity = '1'
    flyItem.style.transform = 'scale(1)'


    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            const dx = to.left + to.width / 2 - 25 - (from.left + from.width / 2 - 25)
            const dy = to.top + to.height / 2 - 25 - (from.top + from.height / 2 - 25)


            flyItem.style.transition = 'all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
            flyItem.style.transform = `translate(${dx}px, ${dy}px) scale(0.3)`
            flyItem.style.opacity = '0'
        })
    })

    setTimeout(() => {
        flyItem.style.opacity = '0'
        flyItem.style.transform = 'scale(0)'
        flyItem.style.transition = 'none'
    }, 650)
}

function addToCart(product, fromEl) {
    const existing = cart.find(c => c.id === product.id)
    if (existing) {
        existing.qty++
    } else {
        cart.push({ ...product, qty: 1 })
    }

    flyToCart(fromEl)
    updateCart()
}


function openModal(product) {
    currentProduct = product

    document.getElementById('modalImg').src = product.thumbnail
    document.getElementById('modalImg').alt = product.title
    document.getElementById('modalCategory').textContent = product.category
    document.getElementById('modalBrand').textContent = product.brand || ''
    document.getElementById('modalTopTitle').textContent = product.title

    const stockEl = document.getElementById('modalStock')
    const isLow = product.availabilityStatus === 'Low Stock'
    stockEl.textContent = isLow ? '⚠️ Kam qoldi' : '✓ Mavjud'
    stockEl.className = 'modal-stock' + (isLow ? ' low' : '')

    document.getElementById('modalTitle').textContent = product.title
    document.getElementById('modalDesc').textContent = product.description
    document.getElementById('modalPrice').textContent = '$' + product.price
    document.getElementById('modalDiscount').textContent = '-' + Math.round(product.discountPercentage) + '%'

    document.getElementById('modalRating').innerHTML =
        getStars(product.rating) + `<span>${product.rating.toFixed(1)} · ${product.stock} dona qoldi</span>`

    document.getElementById('modalShipping').textContent = product.shippingInformation
    document.getElementById('modalReturn').textContent = product.returnPolicy
    document.getElementById('modalWarranty').textContent = product.warrantyInformation

    modalOverlay.classList.add('open')
    modalOverlay.scrollTop = 0
    document.body.style.overflow = 'hidden'
}

function closeModal() {
    modalOverlay.classList.remove('open')
    document.body.style.overflow = ''
    currentProduct = null
}


modalCartBtn.addEventListener('click', () => {
    if (!currentProduct) return
    addToCart(currentProduct, modalCartBtn)
})

modalClose.addEventListener('click', closeModal)
modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal()
})
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal()
        closeCart()
    }
})


function openCart() {
    cartOverlay.classList.add('open')
    document.body.style.overflow = 'hidden'
}

function closeCart() {
    cartOverlay.classList.remove('open')
    document.body.style.overflow = ''
}

cartBtn.addEventListener('click', openCart)
cartClose.addEventListener('click', closeCart)
cartOverlay.addEventListener('click', (e) => {
    if (e.target === cartOverlay) closeCart()
})


send_btn.addEventListener('click', () => {
    console.log('Zapros tayyorlanmoqda')

    send_btn.classList.add('loading')
    send_btn.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="1 4 1 10 7 10"></polyline>
            <path d="M3.51 15a9 9 0 1 0 .49-3.51"></path>
        </svg>
        Yuklanmoqda...
    `
    productsDiv.innerHTML = ''
    countText.textContent = ''
    setStatus('Yuklanmoqda...', true)

    fetch(API)
        .then(res => res.json())
        .then(data => {
            console.log(data)

            const products = data.products
            setStatus(`${products.length} ta mahsulot`, false)
            countText.textContent = `${products.length} ta mahsulot`


            products.forEach((product, i) => {
                const card = document.createElement('div')
                card.className = 'card'
                card.style.animationDelay = `${i * 30}ms`

                card.innerHTML = `
                    <div class="card-img-wrap">
                        <img src="${product.thumbnail}" alt="${product.title}" loading="lazy">
                    </div>
                    <div class="card-body">
                        <div class="card-title">${product.title}</div>
                        <div class="card-price">$${product.price}</div>
                    </div>
                `


                card.addEventListener('click', () => openModal(product))
                productsDiv.appendChild(card)
            })


            updateCart()
        })
        .catch(err => {
            setStatus('Xatolik: ' + err.message, false)
            console.error(err)
        })
        .finally(() => {
            send_btn.classList.remove('loading')
            send_btn.innerHTML = `
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="1 4 1 10 7 10"></polyline>
                    <path d="M3.51 15a9 9 0 1 0 .49-3.51"></path>
                </svg>
                Qayta yuklash
            `
        })
})


updateCart()





const checkoutOverlay = document.getElementById('checkoutOverlay')
const confirmOrder = document.getElementById('confirmOrder')
const cancelOrder = document.getElementById('cancelOrder')
const checkoutBtn = document.querySelector('.cart-checkout')


checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) {
        alert("Savat bo'sh!")
        return
    }
    checkoutOverlay.classList.add('open')
    document.body.style.overflow = 'hidden'
})


cancelOrder.addEventListener('click', () => {
    checkoutOverlay.classList.remove('open')
    document.body.style.overflow = ''
})


confirmOrder.addEventListener('click', () => {
    const fullName = document.getElementById('fullName').value.trim()
    const phone = document.getElementById('phone').value.trim()
    const address = document.getElementById('address').value.trim()
    const payment = document.getElementById('payment').value

    if (!fullName || !phone || !address || !payment) {
        alert("Barcha maydonlarni to‘ldiring!")
        return
    }

    alert("Zakaz muvaffaqiyatli qabul qilindi 🎉")

    cart = []
    updateCart()

    checkoutOverlay.classList.remove('open')
    document.body.style.overflow = ''
})