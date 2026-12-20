// Trang chủ: lấy sản phẩm từ localStorage (key "products") và hiển thị
// 2 khu vực: "Sản phẩm nổi bật" (type = featured) và "Phần mềm bán chạy" (type = bestseller)

function showAll(products) {
    KM.renderList(products.filter(function (p) { return p.type === "featured"; }), "featured", "home");
    KM.renderList(products.filter(function (p) { return p.type === "bestseller"; }), "bestseller", "home");
}

function filterByName(keyword) {
    keyword = keyword.toLowerCase();
    return KM.getProducts().filter(function (p) {
        return String(p.name).toLowerCase().indexOf(keyword) !== -1;
    });
}

// Tìm kiếm ngay trên trang chủ (thanh tìm kiếm ở menu)
KM.onSearch = function (keyword) {
    showAll(filterByName(keyword));
};

showAll(KM.getProducts());
