// Trang Yêu thích: hiển thị đúng các sản phẩm đã bấm tim (key "wishlist" trong localStorage)

function renderWishlist() {
    var ids = KM.getWish();
    var list = KM.getProducts().filter(function (p) { return ids.indexOf(Number(p.id)) !== -1; });
    KM.renderList(list, "wishList", "product", "Bạn chưa có sản phẩm yêu thích nào.");
    if (!list.length) {
        document.getElementById("wishList").innerHTML =
            '<p class="km-empty">Bạn chưa có sản phẩm yêu thích nào.<a href="Product.html">Xem sản phẩm</a></p>';
    }
}

// Bỏ tim -> sản phẩm biến mất khỏi danh sách
document.addEventListener("km:wishchange", renderWishlist);

renderWishlist();
