let registerForm = document.getElementById("Register-form");

registerForm.addEventListener("submit", function (event) {
  event.preventDefault();

  let fullname = registerForm.fullname.value.trim();
  let email = registerForm.email.value.trim();
  let password = registerForm.password.value.trim();
  let confirmPassword = registerForm.confirmpassword.value.trim();

  if (fullname === "") {
    alert("Vui lòng nhập họ và tên!");
  } else if (!email.endsWith("@gmail.com")) {
    alert("Tài khoản email không hợp lệ!");
  } else if (password.length < 6) {
    alert("Mật khẩu phải có ít nhất 6 ký tự!");
  } else if (password !== confirmPassword) {
    alert("Xác nhận mật khẩu không đúng!");
  } else {
    let user = {
      fullname: fullname,
      email: email,
      password: password,
    };

    let accounts;
    if (localStorage.getItem("accounts") === null) {
      accounts = [];
    } else {
      accounts = JSON.parse(localStorage.getItem("accounts"));
    }

    let daTonTai = false;
    for (let i = 0; i < accounts.length; i++) {
      if (accounts[i].email === email) {
        daTonTai = true;
      }
    }

    if (daTonTai) {
      alert("Email này đã được đăng ký!");
    } else {
      accounts.push(user);
      localStorage.setItem("accounts", JSON.stringify(accounts));
      alert("Đăng ký thành công!");
      window.location.href = "Login.html";
    }
  }
});
