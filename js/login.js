var usernameInput = document.getElementById("username");
var passwordInput = document.getElementById("password");
var errorBox = document.getElementById("login-error");

function showError(show) {
  errorBox.classList.toggle("show", show);
  usernameInput.classList.toggle("invalid", show);
  passwordInput.classList.toggle("invalid", show);
}

function tryLogin(event) {
  if (event) {
    event.preventDefault();
  }
  var username = usernameInput.value.trim();
  var password = passwordInput.value;
  for (var i = 0; i < users.length; i++) {
    if (users[i].username == username && users[i].password == password) {
      localStorage.setItem("miripediaUser", username);
      location.href = "index.html";
      return false;
    }
  }
  showError(true);
  return false;
}

function fillDemo() {
  usernameInput.value = this.getAttribute("data-username");
  passwordInput.value = this.getAttribute("data-password");
  showError(false);
  passwordInput.focus();
}

var demoButtons = document.querySelectorAll(".demo-account");
for (var i = 0; i < demoButtons.length; i++) {
  demoButtons[i].onclick = fillDemo;
}

usernameInput.oninput = function () {
  showError(false);
};
passwordInput.oninput = function () {
  showError(false);
};
var loginForm = document.getElementById("login-form");
if (loginForm != null) {
  loginForm.onsubmit = tryLogin;
}
