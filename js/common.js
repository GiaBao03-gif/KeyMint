/* ==========================================================
   Key Mint - common.js
   Dùng chung cho mọi trang:
   - Dữ liệu sản phẩm trong localStorage (key "products")
   - Giỏ hàng (key "cart")      -> [{ id, qty, checked }]
   - Yêu thích (key "wishlist") -> [id, id, ...]
   - Badge số lượng trên menu, thanh tìm kiếm, thông báo (toast)
   Giỏ hàng / yêu thích CHỈ lưu id (+ số lượng), thông tin sản phẩm
   luôn được lấy lại từ "products" nên luôn khớp với sản phẩm đã thêm.
   ========================================================== */
(function (global) {
  'use strict';

  var KEY_PRODUCTS = 'products';
  var KEY_VERSION = 'productsVersion';
  var KEY_CART = 'cart';
  var KEY_WISH = 'wishlist';
  var DATA_VERSION = '2'; // tăng số này nếu đổi cấu trúc dữ liệu sản phẩm mặc định
  var MAX_QTY = 99;

  var DEFAULT_PRODUCTS = [
    { id: 1, name: 'Microsoft Office 365', category: 'Văn phòng', desc: 'Bộ công cụ văn phòng hỗ trợ học tập và làm việc.', price: 199000, sold: '10+', type: 'featured', img: 'https://cdn.tgdd.vn/News/Thumb/1556580/mo365-1200x675.jpg' },
    { id: 2, name: 'Windows 11 Pro', category: 'Windows', desc: 'Hệ điều hành Windows bản quyền dành cho máy tính.', price: 299000, sold: '20+', type: 'featured', img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ8OsB9rWtRL_3u9AZUiHAfInYT6FEoZBIejT7aR1FDnQ&s=10' },
    { id: 3, name: 'Adobe Photoshop', category: 'Đồ họa', desc: 'Phần mềm chỉnh sửa hình ảnh chuyên nghiệp.', price: 499000, sold: '15+', type: 'featured', img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQJC4-zd1PNO4sYBobGu8Dh_OGfWSLo8PZjUYsfX5vhIg&s=10' },
    { id: 4, name: 'Steam', category: 'Giải trí', desc: 'Nền tảng phân phối game dành cho người chơi.', price: 150000, sold: '1000+', type: 'bestseller', buyUrl: 'ProfileSteam.html', img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRrHM3Xcl4Ctr7pzFXW0ylkVkb1HGcOSUXaXFZ5GO8M9w&s' },
    { id: 5, name: 'VietMap', category: 'Tiện ích', desc: 'Ứng dụng hỗ trợ chỉ đường và bản đồ.', price: 100000, sold: '100+', type: 'bestseller', img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSy1UASgSrzzKUz8CZIb33IOxBtOmdcwu5I1MU_rXRPmg&s' },
    { id: 6, name: 'Adobe After Effects', category: 'Đồ họa', desc: 'Phần mềm chỉnh sửa video và hiệu ứng chuyên nghiệp.', price: 499000, sold: '150+', type: 'bestseller', img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQBI8IRSNqwprVeiYQuYDmm0Es14Ov1_gmkg0Jc3yjujQ&s=10' }
  ];

  var PLACEHOLDER = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="250"><rect width="100%" height="100%" fill="#e8eefb"/>' +
    '<text x="50%" y="50%" fill="#4d8bea" font-family="Arial" font-size="26" font-weight="bold" text-anchor="middle" dominant-baseline="middle">Key Mint</text></svg>');

  /* ---------- localStorage an toàn ---------- */
  function read(key, fallback) {
    try {
      var v = JSON.parse(localStorage.getItem(key));
      return v === null || v === undefined ? fallback : v;
    } catch (err) {
      console.error('Dữ liệu "' + key + '" không hợp lệ:', err.message);
      return fallback;
    }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (err) { console.error('Không lưu được "' + key + '":', err.message); return false; }
  }

  /* ---------- tiện ích ---------- */
  function esc(s) {
    return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function formatPrice(n) { return Number(n || 0).toLocaleString('vi-VN') + 'đ'; }

  /* ---------- sản phẩm ---------- */
  function seedProducts() {
    var current = read(KEY_PRODUCTS, null);
    if (localStorage.getItem(KEY_VERSION) !== DATA_VERSION || !Array.isArray(current) || !current.length) {
      write(KEY_PRODUCTS, DEFAULT_PRODUCTS);
      try { localStorage.setItem(KEY_VERSION, DATA_VERSION); } catch (e) { /* bỏ qua */ }
    }
  }
  function getProducts() {
    var list = read(KEY_PRODUCTS, []);
    return Array.isArray(list) ? list : [];
  }
  function findProduct(id) {
    id = Number(id);
    return getProducts().filter(function (p) { return Number(p.id) === id; })[0] || null;
  }

  /* ---------- giỏ hàng ---------- */
  function getCart() {
    var c = read(KEY_CART, []);
    return Array.isArray(c) ? c : [];
  }
  function saveCart(cart) { write(KEY_CART, cart); updateBadges(); }
  // Mỗi sản phẩm chỉ thêm được 1 lần từ nút "Thêm vào giỏ".
  // Trả về true nếu vừa thêm mới, false nếu sản phẩm đã có trong giỏ (không đổi gì).
  // Muốn tăng số lượng thì vào trang Giỏ hàng bấm nút + (hàm updateCartItem).
  function addToCart(id) {
    id = Number(id);
    var cart = getCart();
    var exists = cart.some(function (x) { return x.id === id; });
    if (exists) return false;

    cart.push({ id: id, qty: 1, checked: true });
    saveCart(cart);
    return true;
  }
  function updateCartItem(id, patch) {
    id = Number(id);
    var cart = getCart();
    cart.forEach(function (x) {
      if (x.id === id) {
        if (patch.qty !== undefined) x.qty = Math.max(1, Math.min(MAX_QTY, Math.floor(Number(patch.qty)) || 1));
        if (patch.checked !== undefined) x.checked = !!patch.checked;
      }
    });
    saveCart(cart);
  }
  function removeFromCart(id) {
    id = Number(id);
    saveCart(getCart().filter(function (x) { return x.id !== id; }));
  }

  /* ---------- yêu thích ---------- */
  function getWish() {
    var w = read(KEY_WISH, []);
    return Array.isArray(w) ? w : [];
  }
  function isWished(id) { return getWish().indexOf(Number(id)) !== -1; }
  function toggleWish(id) {
    id = Number(id);
    var w = getWish();
    var i = w.indexOf(id);
    if (i === -1) w.push(id); else w.splice(i, 1);
    write(KEY_WISH, w);
    updateBadges();
    syncHearts();
    document.dispatchEvent(new CustomEvent('km:wishchange'));
    return i === -1; // true = vừa được thêm
  }

  /* ---------- giao diện: thẻ sản phẩm dùng chung ---------- */
  function cardHtml(p, mode) {
    var on = isWished(p.id);
    var heart = '<button type="button" class="km-heart' + (on ? ' is-on' : '') + '" data-km="wish" data-id="' + p.id +
      '" aria-pressed="' + on + '" title="Yêu thích">' + (on ? '♥' : '♡') + '</button>';
    var img = '<img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" onerror="this.onerror=null;this.src=KM.placeholder">';

    if (mode === 'home') {
      return '<div class="product-card" data-id="' + p.id + '">' + heart + img +
        '<div class="product-info"><h3>' + esc(p.name) + '</h3>' +
        '<p class="description">' + esc(p.desc) + '</p>' +
        '<div class="product-bottom"><span class="price">' + formatPrice(p.price) + '</span>' +
        '<span class="sold">' + esc(p.sold) + ' đã bán</span></div>' +
        '<button type="button" class="km-btn" data-km="cart" data-id="' + p.id + '">Thêm vào giỏ</button>' +
        '</div></div>';
    }
    return '<div class="product-card" data-id="' + p.id + '">' + heart + img +
      '<div class="product-info"><span class="category-name">' + esc(p.category) + '</span>' +
      '<h2>' + esc(p.name) + '</h2><p>' + esc(p.desc) + '</p>' +
      '<div class="product-bottom"><strong>' + formatPrice(p.price) + '</strong>' +
      '<span>' + esc(p.sold) + ' đã bán</span></div>' +
      '<button type="button" class="buy-button" data-km="cart" data-id="' + p.id + '">Thêm vào giỏ</button>' +
      '<button type="button" class="buy-button km-buy" data-km="buy" data-id="' + p.id + '">Mua ngay</button>' +
      '</div></div>';
  }
  function renderList(list, containerId, mode, emptyMsg) {
    var box = document.getElementById(containerId);
    if (!box) { console.error('Không tìm thấy phần tử id="' + containerId + '" trong HTML'); return; }
    box.innerHTML = list.length
      ? list.map(function (p) { return cardHtml(p, mode); }).join('')
      : '<p class="km-empty">' + esc(emptyMsg || 'Không tìm thấy sản phẩm.') + '</p>';
  }

  function syncHearts() {
    var hearts = document.querySelectorAll('.km-heart');
    for (var i = 0; i < hearts.length; i++) {
      var on = isWished(hearts[i].getAttribute('data-id'));
      hearts[i].classList.toggle('is-on', on);
      hearts[i].textContent = on ? '♥' : '♡';
      hearts[i].setAttribute('aria-pressed', on);
    }
  }

  /* ---------- badge trên menu ---------- */
  function updateBadges() {
    var products = getProducts();
    var cartCount = getCart().reduce(function (sum, x) {
      var exists = products.some(function (p) { return Number(p.id) === x.id; });
      return sum + (exists ? x.qty : 0);
    }, 0);
    var wishCount = getWish().filter(function (id) {
      return products.some(function (p) { return Number(p.id) === id; });
    }).length;
    setBadge('cart', cartCount);
    setBadge('wish', wishCount);
  }
  function setBadge(name, n) {
    var els = document.querySelectorAll('.km-badge[data-badge="' + name + '"]');
    for (var i = 0; i < els.length; i++) {
      els[i].textContent = n > 99 ? '99+' : n;
      els[i].style.display = n > 0 ? 'inline-block' : 'none';
    }
  }
  function addBadge(link, name) {
    if (!link || link.querySelector('.km-badge')) return;
    var s = document.createElement('span');
    s.className = 'km-badge';
    s.setAttribute('data-badge', name);
    s.style.display = 'none';
    link.appendChild(s);
  }
  function initNav() {
    var menu = document.querySelector('.menu');
    if (!menu) return;
    var cartLink = menu.querySelector('a[href$="Cart.html"]');
    var wishLink = menu.querySelector('a[href$="Wishlist.html"]');
    if (!wishLink) {
      var li = document.createElement('li');
      li.innerHTML = '<a href="Wishlist.html">Yêu thích</a>';
      wishLink = li.firstChild;
      if (cartLink && cartLink.parentNode && cartLink.parentNode.parentNode === menu) menu.insertBefore(li, cartLink.parentNode);
      else menu.appendChild(li);
    }
    addBadge(cartLink, 'cart');
    addBadge(wishLink, 'wish');
  }

  /* ---------- tìm kiếm ---------- */
  function initSearch() {
    var boxes = document.querySelectorAll('.search-box');
    Array.prototype.forEach.call(boxes, function (box) {
      var input = box.querySelector('input');
      var btn = box.querySelector('button');
      if (!input) return;
      function go() {
        var q = input.value.trim();
        if (typeof KM.onSearch === 'function') KM.onSearch(q);
        else location.href = 'Product.html' + (q ? '?q=' + encodeURIComponent(q) : '');
      }
      if (btn) btn.addEventListener('click', go);
      input.addEventListener('keyup', function (e) {
        if (e.key === 'Enter') go();
        else if (typeof KM.onSearch === 'function') KM.onSearch(input.value.trim());
      });
    });
  }

  /* ---------- toast ---------- */
  function toast(msg, type) {
    var t = document.getElementById('km-toast');
    if (!t) { t = document.createElement('div'); t.id = 'km-toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.toggle('warn', type === 'warn'); // 'warn' = nền cam để báo trùng
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('show'); }, type === 'warn' ? 2800 : 1800);
  }

  /* ---------- sự kiện nút trên thẻ sản phẩm ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-km]') : null;
    if (!el) return;
    var action = el.getAttribute('data-km');
    var p = findProduct(el.getAttribute('data-id'));
    if (!p) return;

    if (action === 'cart') {
      if (addToCart(p.id)) {
        toast('Đã thêm "' + p.name + '" vào giỏ hàng');
      } else {
        toast('"' + p.name + '" đã có trong giỏ hàng. Vào giỏ hàng để tăng số lượng.', 'warn');
      }
    } else if (action === 'wish') {
      var added = toggleWish(p.id);
      toast(added ? 'Đã thêm "' + p.name + '" vào yêu thích' : 'Đã bỏ "' + p.name + '" khỏi yêu thích');
    } else if (action === 'buy') {
      addToCart(p.id); // đã có sẵn thì giữ nguyên, vẫn chuyển sang giỏ hàng
      location.href = p.buyUrl || 'Cart.html';
    }
  });

  /* ---------- CSS dùng chung (không cần sửa từng file .css) ---------- */
  function injectStyle() {
    var css =
      '.product-card{position:relative}' +
      '.km-heart{position:absolute;top:10px;right:10px;z-index:2;width:38px;height:38px;border:none;border-radius:50%;background:rgba(255,255,255,.92);color:#888;font-size:22px;line-height:38px;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.2);transition:.2s}' +
      '.km-heart:hover{transform:scale(1.12);color:#e53935}.km-heart.is-on{color:#e53935}' +
      '.km-btn{display:block;width:100%;box-sizing:border-box;margin-top:12px;padding:10px 16px;border:none;border-radius:10px;background:#4d8bea;color:#fff;font-size:16px;font-weight:bold;cursor:pointer;font-family:inherit}' +
      '.km-btn:hover{background:#3574d4}' +
      'button.buy-button{border:none;cursor:pointer;font-family:inherit}' +
      '.buy-button.km-buy{background:#fff;color:#4d8bea;border:2px solid #4d8bea;margin-top:10px;padding:10px 20px}' +
      '.buy-button.km-buy:hover{background:#eaf2ff}' +
      '.km-badge{min-width:18px;padding:0 5px;margin-left:5px;border-radius:9px;background:#e53935;color:#fff;font-size:12px;font-weight:700;line-height:18px;text-align:center;vertical-align:middle}' +
      '.km-empty{grid-column:1/-1;text-align:center;padding:40px 16px;font-size:18px;color:#666}' +
      '.km-empty a{color:#4d8bea;font-weight:bold;margin-left:6px}' +
      '.category button.active{background:#4d8bea;color:#fff;border-color:#4d8bea}' +
      '#km-toast{position:fixed;right:20px;bottom:24px;z-index:9999;max-width:320px;padding:12px 18px;border-radius:10px;background:#222;color:#fff;font:15px Arial,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.3);opacity:0;transform:translateY(12px);pointer-events:none;transition:.25s}' +
      '#km-toast.show{opacity:1;transform:none}' +
      '#km-toast.warn{background:#e8590c}';
    var s = document.createElement('style');
    s.id = 'km-style';
    s.textContent = css;
    document.head.appendChild(s);
  }

  /* ---------- khởi tạo ---------- */
  seedProducts();

  global.KM = {
    placeholder: PLACEHOLDER,
    onSearch: null,
    esc: esc, formatPrice: formatPrice, toast: toast,
    getProducts: getProducts, findProduct: findProduct,
    getCart: getCart, addToCart: addToCart, updateCartItem: updateCartItem, removeFromCart: removeFromCart,
    getWish: getWish, isWished: isWished, toggleWish: toggleWish,
    cardHtml: cardHtml, renderList: renderList,
    updateBadges: updateBadges, syncHearts: syncHearts
  };

  function init() { injectStyle(); initNav(); initSearch(); updateBadges(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  // đồng bộ khi mở nhiều tab
  window.addEventListener('storage', function () { updateBadges(); syncHearts(); document.dispatchEvent(new CustomEvent('km:wishchange')); document.dispatchEvent(new CustomEvent('km:cartchange')); });
})(window);