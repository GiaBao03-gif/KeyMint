// Trang Tài khoản: kiểm tra đăng nhập + nút Đăng xuất

(function () {
    // "currentUser" do Login.js lưu khi đăng nhập thành công
    function getCurrentUser() {
        try { return JSON.parse(localStorage.getItem("currentUser")); }
        catch (e) { return null; }
    }

    // Chưa đăng nhập thì đưa sang trang đăng nhập
    // (menu các trang khác không còn nút Đăng nhập nên đây là đường vào duy nhất)
    if (!getCurrentUser()) {
        location.replace("Login.html");
        return;
    }

    document.getElementById("logoutBtn").addEventListener("click", function () {
        if (!confirm("Bạn có chắc muốn đăng xuất?")) return;

        // Chỉ xóa phiên đăng nhập. Danh sách tài khoản ("accounts"), giỏ hàng và yêu thích vẫn giữ.
        localStorage.removeItem("currentUser");
        location.href = "Register.html";
    });
})();
