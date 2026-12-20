// Trang Sản phẩm: hiển thị toàn bộ sản phẩm từ localStorage, lọc theo danh mục + tìm kiếm

var state = { category: "Tất cả", keyword: "" };

function getVisibleProducts() {
    var kw = state.keyword.toLowerCase();
    return KM.getProducts().filter(function (p) {
        var okCategory = state.category === "Tất cả" || p.category === state.category;
        var okKeyword = !kw || String(p.name).toLowerCase().indexOf(kw) !== -1;
        return okCategory && okKeyword;
    });
}

function renderProducts() {
    KM.renderList(getVisibleProducts(), "productList", "product");
}

// Tạo nút danh mục từ chính dữ liệu sản phẩm
function renderCategories() {
    var bar = document.getElementById("categoryBar");
    var cats = ["Tất cả"];
    KM.getProducts().forEach(function (p) {
        if (p.category && cats.indexOf(p.category) === -1) cats.push(p.category);
    });
    bar.innerHTML = cats.map(function (c) {
        return '<button type="button" data-cat="' + KM.esc(c) + '"' +
            (c === state.category ? ' class="active"' : '') + '>' + KM.esc(c) + '</button>';
    }).join("");
}

document.getElementById("categoryBar").addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-cat]");
    if (!btn) return;
    state.category = btn.getAttribute("data-cat");
    renderCategories();
    renderProducts();
});

KM.onSearch = function (keyword) {
    state.keyword = keyword;
    renderProducts();
};

// Nhận từ khóa từ trang khác: Product.html?q=...
(function () {
    var q = new URLSearchParams(location.search).get("q");
    if (q) {
        state.keyword = q.trim();
        var input = document.querySelector(".search-box input");
        if (input) input.value = q;
    }
})();

renderCategories();
renderProducts();
