let loginForm = document.getElementById("Login-form");

loginForm.addEventListener("submit", function (event) {
  event.preventDefault();

  let email = loginForm.email.value.trim();
  let password = loginForm.password.value.trim();

  if (email.indexOf("@gmail.com") === -1) {
    alert("Tài khoản email không hợp lệ!");
  } else if (password.length < 6) {
    alert("Mật khẩu phải có ít nhất 6 ký tự!");
  } else {
    let accounts;
    if (localStorage.getItem("accounts") === null) {
      accounts = [];
    } // chưa có tài khoản
    else {
      accounts = JSON.parse(localStorage.getItem("accounts"));
    }

    let taiKhoanTimThay = null;
    for (let i = 0; i < accounts.length; i++) {
      if (accounts[i].email === email && accounts[i].password === password) {
        taiKhoanTimThay = accounts[i];
      }
    }

    if (taiKhoanTimThay === null) {
      alert("Email hoặc mật khẩu không đúng!");
    } else {
      localStorage.setItem("currentUser", JSON.stringify(taiKhoanTimThay));
      alert("Đăng nhập thành công!");
      window.location.href = "Home.html";
    }
  }
});
