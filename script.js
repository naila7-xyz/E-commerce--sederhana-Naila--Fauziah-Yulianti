// script.js - N'Charm Store
// Logika keranjang belanja, filter produk, dan pencarian

  // Nomor WhatsApp toko (format internasional tanpa + atau 0 di depan)
  const WA_NUMBER = '6281918272127';

  let cart = []; // {name, price, qty}

  function formatRupiah(num) {
    return 'Rp ' + num.toLocaleString('id-ID');
  }

  function addCart(name, price) {
    const existing = cart.find(item => item.name === name);
    if (existing) {
      existing.qty++;
    } else {
      cart.push({ name, price, qty: 1 });
    }
    updateCartCount();
    renderCart();

    const toast = document.getElementById('toast');
    toast.textContent = '✓ ' + name + ' ditambahkan ke keranjang!';
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2200);
  }

  function changeQty(name, delta) {
    const item = cart.find(i => i.name === name);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      cart = cart.filter(i => i.name !== name);
    }
    updateCartCount();
    renderCart();
  }

  function removeItem(name) {
    cart = cart.filter(i => i.name !== name);
    updateCartCount();
    renderCart();
  }

  function updateCartCount() {
    const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
    document.getElementById('cart-count').textContent = totalQty;
  }

  function renderCart() {
    const body = document.getElementById('cartBody');
    const totalEl = document.getElementById('cartTotal');
    const checkoutBtn = document.getElementById('checkoutBtn');

    if (cart.length === 0) {
      body.innerHTML = '<p class="cart-empty">Keranjang masih kosong nih, yuk belanja dulu~ 💖</p>';
      totalEl.textContent = formatRupiah(0);
      checkoutBtn.disabled = true;
      return;
    }

    checkoutBtn.disabled = false;
    let total = 0;
    body.innerHTML = cart.map(item => {
      const subtotal = item.price * item.qty;
      total += subtotal;
      return `
        <div class="cart-item">
          <div class="cart-item__info">
            <div class="cart-item__name">${item.name}</div>
            <div class="cart-item__price">${formatRupiah(item.price)} x ${item.qty} = ${formatRupiah(subtotal)}</div>
          </div>
          <div class="cart-item__actions">
            <button onclick="changeQty('${item.name}', -1)">−</button>
            <span>${item.qty}</span>
            <button onclick="changeQty('${item.name}', 1)">+</button>
            <button class="cart-item__remove" onclick="removeItem('${item.name}')">🗑️</button>
          </div>
        </div>
      `;
    }).join('');

    totalEl.textContent = formatRupiah(total);
  }

  function openCart() {
    document.getElementById('cartSuccess').classList.remove('show');
    document.getElementById('cartFoot').style.display = '';
    document.getElementById('cartBody').style.display = '';
    renderCart();
    document.getElementById('cartOverlay').classList.add('show');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    document.getElementById('cartOverlay').classList.remove('show');
    document.body.style.overflow = '';
  }

  function closeCartOutside(e) {
    if (e.target.id === 'cartOverlay') closeCart();
  }

  function checkout() {
    if (cart.length === 0) return;

    const name = document.getElementById('custName').value.trim();
    const addr = document.getElementById('custAddr').value.trim();
    const paymentEl = document.querySelector('input[name="payment"]:checked');
    const payment = paymentEl ? paymentEl.value : 'QRIS';

    if (!name || !addr) {
      alert('Mohon isi nama dan alamat pengiriman terlebih dahulu ya 💌');
      return;
    }

    let total = 0;
    let lines = cart.map(item => {
      const subtotal = item.price * item.qty;
      total += subtotal;
      return `- ${item.name} x${item.qty} = ${formatRupiah(subtotal)}`;
    }).join('\n');

    const orderId = 'NC' + Date.now().toString().slice(-8);

    const message =
`Halo Toko N'Charm! 🌸
Saya sudah melakukan pemesanan dengan rincian berikut:

ID Pesanan: ${orderId}
${lines}

Total: ${formatRupiah(total)}
Metode Pembayaran: ${payment}

Nama: ${name}
Alamat: ${addr}

Mohon konfirmasi pesanan saya. Terima kasih! 💖`;

    // Tampilkan layar sukses
    document.getElementById('successDetails').textContent =
`ID Pesanan: ${orderId}
${lines}

Total: ${formatRupiah(total)}
Metode Pembayaran: ${payment}

Nama: ${name}
Alamat: ${addr}`;

    document.getElementById('cartFoot').style.display = 'none';
    document.getElementById('cartBody').style.display = 'none';
    document.getElementById('cartSuccess').classList.add('show');

    // Kosongkan keranjang
    cart = [];
    updateCartCount();
  }

  function closeSuccess() {
    document.getElementById('cartSuccess').classList.remove('show');
    document.getElementById('cartFoot').style.display = '';
    document.getElementById('cartBody').style.display = '';
    document.getElementById('custName').value = '';
    document.getElementById('custAddr').value = '';
    renderCart();
    closeCart();
  }

  function filterProduct(cat, el) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    if (el.classList.contains('filter-btn')) el.classList.add('active');
    document.querySelectorAll('.produk-card').forEach(card => {
      card.style.display = (cat === 'semua' || card.dataset.cat === cat) ? 'flex' : 'none';
    });
    document.getElementById('searchInput').value = '';
    document.getElementById('noResults').style.display = 'none';
  }

  function searchProduk() {
    const keyword = document.getElementById('searchInput').value.trim().toLowerCase();
    const cards = document.querySelectorAll('.produk-card');
    let found = 0;

    // reset filter kategori aktif jadi "Semua" saat sedang mencari
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    if (keyword === '') {
      document.querySelector('.filter-btn').classList.add('active');
    }

    cards.forEach(card => {
      const nama = card.querySelector('.nama')?.textContent.toLowerCase() || '';
      const deskripsi = card.querySelector('.deskripsi')?.textContent.toLowerCase() || '';
      const kategori = card.dataset.cat?.toLowerCase() || '';
      const match = keyword === '' || nama.includes(keyword) || deskripsi.includes(keyword) || kategori.includes(keyword);

      card.style.display = match ? 'flex' : 'none';
      if (match) found++;
    });

    document.getElementById('noResults').style.display = found === 0 ? 'block' : 'none';

    // scroll ke bagian produk biar hasil pencarian langsung kelihatan
    document.getElementById('produk').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  document.getElementById('searchBtn').addEventListener('click', searchProduk);
  document.getElementById('searchInput').addEventListener('keyup', function(e) {
    if (e.key === 'Enter') {
      searchProduk();
    } else {
      // live search saat mengetik
      searchProduk();
    }
  });

/* ====== PRODUCT DETAIL MODAL ====== */
let currentProduct = null; // { name, price }

function openProduct(card) {
  const img = card.querySelector('.card-img-wrap img');
  const badgeEl = card.querySelector('.badge');
  const catTag = card.querySelector('.cat-tag');
  const nama = card.dataset.name || card.querySelector('.nama')?.textContent.trim();
  const deskripsi = card.querySelector('.deskripsi')?.textContent.trim() || '';
  const ratingText = card.querySelector('.rating')?.textContent.trim() || '';
  const hargaOldEl = card.querySelector('.harga-old');
  const price = parseInt(card.dataset.price, 10) || 0;

  currentProduct = { name: nama, price: price };

  document.getElementById('pdImg').src = img ? img.src : '';
  document.getElementById('pdImg').alt = nama;

  const pdBadge = document.getElementById('pdBadge');
  if (badgeEl) {
    pdBadge.textContent = badgeEl.textContent;
    pdBadge.className = 'badge ' + [...badgeEl.classList].filter(c => c !== 'badge').join(' ');
    pdBadge.style.display = '';
  } else {
    pdBadge.style.display = 'none';
  }

  document.getElementById('pdCat').textContent = catTag ? catTag.textContent : '';
  document.getElementById('pdName').textContent = nama;
  document.getElementById('pdRating').textContent = ratingText;
  document.getElementById('pdDesc').textContent = deskripsi;
  document.getElementById('pdPrice').textContent = formatRupiah(price);
  document.getElementById('pdOldPrice').textContent = hargaOldEl ? hargaOldEl.textContent : '';

  const addBtn = document.getElementById('pdAddBtn');
  addBtn.onclick = function () {
    addCart(currentProduct.name, currentProduct.price);
  };

  document.getElementById('productOverlay').classList.add('show');
  document.body.style.overflow = 'hidden';
}

function closeProductModal() {
  document.getElementById('productOverlay').classList.remove('show');
  document.body.style.overflow = '';
}

function closeProductModalOutside(e) {
  if (e.target.id === 'productOverlay') closeProductModal();
}

/* Tutup modal manapun yang sedang terbuka dengan tombol Escape (stabil di laptop/desktop) */
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    closeProductModal();
    closeCart();
  }
});
