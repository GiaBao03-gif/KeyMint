// Trang Giỏ hàng: hiển thị đúng các sản phẩm đã thêm (key "cart" trong localStorage)
// "cart" chỉ lưu id + số lượng + trạng thái tick, còn tên/giá/ảnh lấy từ "products".

var cartList = document.getElementById("cartList");
var selectAll = document.getElementById("selectAll");

// Hiện chưa có mã giảm giá -> không giảm. Muốn thêm quy tắc thì sửa hàm này.
function calcDiscount(subtotal) {
    return 0;
}

function getLines() {
    var products = KM.getProducts();
    return KM.getCart().map(function (item) {
        var p = products.filter(function (x) { return Number(x.id) === item.id; })[0];
        return { item: item, product: p };
    }).filter(function (l) { return l.product; }); // bỏ qua sản phẩm không còn tồn tại
}

function rowHtml(line) {
    var p = line.product, it = line.item;
    return '<div class="cart-item" data-id="' + p.id + '">' +
        '<input type="checkbox" data-role="check"' + (it.checked ? " checked" : "") + '>' +
        '<img src="' + KM.esc(p.img) + '" alt="' + KM.esc(p.name) + '" onerror="this.onerror=null;this.src=KM.placeholder">' +
        '<div class="item-info"><h3>' + KM.esc(p.name) + '</h3><p>' + KM.esc(p.category) + '</p>' +
        '<strong>' + KM.formatPrice(p.price) + '</strong></div>' +
        '<div class="quantity">' +
        '<button type="button" data-role="dec">-</button>' +
        '<input type="number" data-role="qty" value="' + it.qty + '" min="1" max="99">' +
        '<button type="button" data-role="inc">+</button></div>' +
        '<button type="button" class="delete" data-role="del">Xóa</button>' +
        '<div class="item-total">' + KM.formatPrice(p.price * it.qty) + '</div>' +
        '</div>';
}

function render() {
    var lines = getLines();

    cartList.innerHTML = lines.length
        ? lines.map(rowHtml).join("")
        : '<div class="km-empty">Giỏ hàng của bạn đang trống.<a href="Product.html">Mua sắm ngay</a></div>';

    var selected = lines.filter(function (l) { return l.item.checked; });
    var subtotal = selected.reduce(function (s, l) { return s + l.product.price * l.item.qty; }, 0);
    var discount = calcDiscount(subtotal);

    document.getElementById("subtotal").textContent = KM.formatPrice(subtotal);
    document.getElementById("discount").textContent = discount > 0 ? "-" + KM.formatPrice(discount) : "0đ";
    document.getElementById("grandTotal").textContent = KM.formatPrice(subtotal - discount);
    document.getElementById("selectedCount").textContent = selected.length;

    selectAll.checked = lines.length > 0 && selected.length === lines.length;
    selectAll.disabled = lines.length === 0;
    document.getElementById("checkoutBtn").disabled = selected.length === 0;
}

function lineId(el) {
    var row = el.closest(".cart-item");
    return row ? Number(row.getAttribute("data-id")) : null;
}
function currentQty(id) {
    var l = KM.getCart().filter(function (x) { return x.id === id; })[0];
    return l ? l.qty : 1;
}

cartList.addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-role]");
    if (!btn) return;
    var id = lineId(btn);
    var role = btn.getAttribute("data-role");
    if (role === "inc") KM.updateCartItem(id, { qty: currentQty(id) + 1 });
    else if (role === "dec") KM.updateCartItem(id, { qty: currentQty(id) - 1 });
    else if (role === "del") KM.removeFromCart(id);
    render();
});

cartList.addEventListener("change", function (e) {
    var role = e.target.getAttribute("data-role");
    var id = lineId(e.target);
    if (role === "check") KM.updateCartItem(id, { checked: e.target.checked });
    else if (role === "qty") KM.updateCartItem(id, { qty: e.target.value });
    else return;
    render();
});

selectAll.addEventListener("change", function () {
    var checked = selectAll.checked;
    getLines().forEach(function (l) { KM.updateCartItem(l.item.id, { checked: checked }); });
    render();
});

var INFO_KEY = "checkoutInfo";
var fields = {
    name: document.getElementById("recvName"),
    phone: document.getElementById("recvPhone"),
    city: document.getElementById("recvCity"),
    address: document.getElementById("recvAddress")
};
var payOptions = document.querySelectorAll('input[name="payment"]');
var errorBox = document.getElementById("checkoutError");

function readInfo() {
    try { return JSON.parse(localStorage.getItem(INFO_KEY)) || {}; }
    catch (e) { return {}; }
}

function getPayment() {
    for (var i = 0; i < payOptions.length; i++) {
        if (payOptions[i].checked) return payOptions[i].value;
    }
    return "";
}

function saveInfo() {
    var info = {
        name: fields.name.value.trim(),
        phone: fields.phone.value.trim(),
        city: fields.city.value.trim(),
        address: fields.address.value.trim(),
        payment: getPayment()
    };
    try { localStorage.setItem(INFO_KEY, JSON.stringify(info)); } catch (e) { console.error(e); }
}

// Tô viền xanh cho phương thức đang chọn
function markPayment() {
    for (var i = 0; i < payOptions.length; i++) {
        payOptions[i].closest(".pay-option").classList.toggle("selected", payOptions[i].checked);
    }
}

function loadInfo() {
    var info = readInfo();
    // Chưa nhập tên thì gợi ý theo tài khoản đang đăng nhập (nếu có)
    if (!info.name) {
        try {
            var user = JSON.parse(localStorage.getItem("currentUser"));
            if (user && user.fullname) info.name = user.fullname;
        } catch (e) { /* bỏ qua */ }
    }
    fields.name.value = info.name || "";
    fields.phone.value = info.phone || "";
    fields.city.value = info.city || "";
    fields.address.value = info.address || "";
    for (var i = 0; i < payOptions.length; i++) {
        payOptions[i].checked = payOptions[i].value === info.payment;
    }
    markPayment();
}

function setInvalid(key, bad) {
    fields[key].closest(".field").classList.toggle("invalid", bad);
}

// Trả về thông báo lỗi đầu tiên (hoặc "" nếu hợp lệ) và tô đỏ ô sai
function validateInfo() {
    var phone = fields.phone.value.replace(/[\s.-]/g, "");
    var bad = {
        name: fields.name.value.trim() === "",
        phone: !/^(0|\+84)\d{9}$/.test(phone),
        city: fields.city.value.trim() === "",
        address: fields.address.value.trim() === ""
    };
    for (var k in bad) setInvalid(k, bad[k]);

    if (bad.name) return { msg: "Vui lòng nhập họ và tên người nhận.", focus: fields.name };
    if (bad.phone) return { msg: "Số điện thoại không hợp lệ (10 số, bắt đầu bằng 0).", focus: fields.phone };
    if (bad.city) return { msg: "Vui lòng nhập tỉnh / thành phố.", focus: fields.city };
    if (bad.address) return { msg: "Vui lòng nhập địa chỉ cụ thể.", focus: fields.address };
    if (!getPayment()) return { msg: "Vui lòng chọn phương thức thanh toán.", focus: null };
    return null;
}

Object.keys(fields).forEach(function (key) {
    fields[key].addEventListener("input", function () {
        setInvalid(key, false);
        errorBox.textContent = "";
        saveInfo();
    });
});
for (var i = 0; i < payOptions.length; i++) {
    payOptions[i].addEventListener("change", function () {
        markPayment();
        errorBox.textContent = "";
        saveInfo();
    });
}

var PAYMENT_NAMES = {
    cod: "Thanh toán khi nhận hàng (COD)",
    bank: "Chuyển khoản ngân hàng",
    momo: "Ví MoMo",
    card: "Thẻ Visa / Mastercard"
};

document.getElementById("checkoutBtn").addEventListener("click", function () {
    var selected = getLines().filter(function (l) { return l.item.checked; });
    if (!selected.length) { errorBox.textContent = "Vui lòng chọn ít nhất một sản phẩm."; return; }

    var problem = validateInfo();
    if (problem) {
        errorBox.textContent = problem.msg;
        if (problem.focus) problem.focus.focus();
        else document.getElementById("paymentBox").scrollIntoView({ behavior: "smooth", block: "center" });
        return;
    }
    errorBox.textContent = "";
    saveInfo();

    alert("Thông tin đơn hàng\n" +
        "- " + selected.length + " sản phẩm, tổng cộng " + document.getElementById("grandTotal").textContent + "\n" +
        "- Người nhận: " + fields.name.value.trim() + " (" + fields.phone.value.trim() + ")\n" +
        "- Địa chỉ: " + fields.address.value.trim() + ", " + fields.city.value.trim() + "\n" +
        "- Thanh toán: " + PAYMENT_NAMES[getPayment()] +
        "\n\n(Chức năng tạo đơn hàng sẽ được hoàn thiện ở bước sau.)");
});

loadInfo();

document.addEventListener("km:cartchange", render); // đồng bộ khi mở nhiều tab

render();
