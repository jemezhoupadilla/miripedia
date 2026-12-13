var months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

var users = [
  { username: "dr.reyes", password: "miri-demo-1", name: "Dr. Reyes", topics: ["Science", "Geography"] },
  { username: "prof.santos", password: "miri-demo-2", name: "Prof. Santos", topics: ["History", "Technology", "Arts"] },
  { username: "admin", password: "miri-admin", name: "Admin", topics: ["Science", "History", "Geography", "Technology", "Arts"] }
];

function getParam(name) {
  var value = new URLSearchParams(location.search).get(name);
  return value == null ? "" : value;
}

function safe(text) {
  text = String(text == null ? "" : text);
  text = text.split("&").join("&amp;");
  text = text.split("<").join("&lt;");
  text = text.split(">").join("&gt;");
  text = text.split('"').join("&quot;");
  return text;
}

function twoDigits(number) {
  if (number < 10) {
    return "0" + number;
  }
  return "" + number;
}

function formatDate(text) {
  var parts = text.split("-");
  if (parts.length != 3) {
    return "Unknown date";
  }
  var year = parseInt(parts[0], 10);
  var month = parseInt(parts[1], 10);
  var day = parseInt(parts[2], 10);
  if (isNaN(year) || isNaN(month) || isNaN(day) || month < 1 || month > 12) {
    return "Unknown date";
  }
  return day + " " + months[month - 1] + " " + year;
}

function getToday() {
  var now = new Date();
  return now.getFullYear() + "-" + twoDigits(now.getMonth() + 1) + "-" + twoDigits(now.getDate());
}

function findArticle(id) {
  for (var i = 0; i < ARTICLES.length; i++) {
    if (ARTICLES[i].id == id) {
      return ARTICLES[i];
    }
  }
  return null;
}

function getUser() {
  var username = localStorage.getItem("miripediaUser");
  for (var i = 0; i < users.length; i++) {
    if (users[i].username == username) {
      return users[i];
    }
  }
  return null;
}

function makeResultItem(article, note) {
  var intro = article.intro;
  if (intro.length > 170) {
    intro = intro.substring(0, 170) + "...";
  }
  var html = '<li class="card">';
  html += '<span class="result-thumb" style="background-color: ' + article.image.color + ';">' + article.image.glyph + "</span>";
  html += '<div class="result-body">';
  html += '<a href="article.html?id=' + article.id + '">' + article.title + "</a>";
  html += "<p>" + safe(intro) + "</p>";
  html += '<div class="result-meta"><span class="pill accent">' + article.category + "</span>";
  html += "<span>" + note + "</span></div>";
  html += "</div></li>";
  return html;
}

function showAccount() {
  var box = document.getElementById("account");
  var user = getUser();
  if (user == null) {
    box.innerHTML = '<a class="button primary" href="login.html">Professional login</a>';
    return;
  }
  var initial = user.name.split(" ").pop().charAt(0);
  box.innerHTML = '<span class="user-chip"><span class="avatar">' + initial + '</span><span class="user-name">' + user.name + '</span></span><a class="button" href="index.html" id="logout-link">Log out</a>';
  document.getElementById("logout-link").onclick = function () {
    localStorage.removeItem("miripediaUser");
  };
}

function showTheme() {
  var isDark = localStorage.getItem("miripediaTheme") == "dark";
  document.body.classList.toggle("dark", isDark);
}

function changeTheme() {
  if (localStorage.getItem("miripediaTheme") == "dark") {
    localStorage.setItem("miripediaTheme", "light");
  } else {
    localStorage.setItem("miripediaTheme", "dark");
  }
  showTheme();
}

function showSidebar() {
  var list = document.getElementById("topic-list");
  if (list == null) {
    return;
  }
  var current = getParam("id");
  var html = "";
  for (var i = 0; i < ARTICLES.length; i++) {
    var active = "";
    if (ARTICLES[i].id == current) {
      active = ' class="active"';
    }
    html += "<li><a" + active + ' href="article.html?id=' + ARTICLES[i].id + '">' + ARTICLES[i].title + "</a></li>";
  }
  list.innerHTML = html;
}

function getRandomLink() {
  var current = getParam("id");
  var choices = [];
  for (var i = 0; i < ARTICLES.length; i++) {
    if (ARTICLES[i].id != current) {
      choices.push(ARTICLES[i]);
    }
  }
  var number = Math.floor(Math.random() * choices.length);
  return "article.html?id=" + choices[number].id;
}

function setRandomLinks() {
  var links = document.querySelectorAll(".random-link");
  for (var i = 0; i < links.length; i++) {
    links[i].href = getRandomLink();
    links[i].onclick = function () {
      this.href = getRandomLink();
    };
  }
}

function setupMenu() {
  var button = document.getElementById("menu-button");
  if (button == null) {
    return;
  }
  function closeMenu() {
    document.body.classList.remove("menu-open");
  }
  if (localStorage.getItem("miripediaSidebar") == "hidden") {
    document.body.classList.add("sidebar-hidden");
  }
  button.onclick = function () {
    if (window.innerWidth > 900) {
      var hidden = document.body.classList.toggle("sidebar-hidden");
      if (hidden) {
        localStorage.setItem("miripediaSidebar", "hidden");
      } else {
        localStorage.setItem("miripediaSidebar", "shown");
      }
    } else {
      document.body.classList.toggle("menu-open");
    }
  };
  document.getElementById("overlay").onclick = closeMenu;
  document.getElementById("sidebar").onclick = function (event) {
    if (event.target.tagName == "A") {
      closeMenu();
    }
  };
  document.addEventListener("keydown", function (event) {
    if (event.key == "Escape") {
      closeMenu();
    }
  });
}

function applyEdits() {
  for (var i = 0; i < ARTICLES.length; i++) {
    var article = ARTICLES[i];
    var prefix = "edit-" + article.id + "-";
    var intro = localStorage.getItem(prefix + "intro");
    if (intro != null) {
      article.intro = intro;
      var storedSources = localStorage.getItem(prefix + "sources");
      var updated = localStorage.getItem(prefix + "updated");
      var updatedBy = localStorage.getItem(prefix + "updatedBy");
      var checkedBy = localStorage.getItem(prefix + "checkedBy");
      var checkedDate = localStorage.getItem(prefix + "checkedDate");
      article.sources = storedSources == null ? [] : storedSources.split("\n").filter(function (source) {
        return source.trim() != "";
      });
      if (updated != null) article.updated = updated;
      if (updatedBy != null) article.updatedBy = updatedBy;
      if (checkedBy != null) article.checkedBy = checkedBy;
      if (checkedDate != null) article.checkedDate = checkedDate;
      for (var j = 0; j < article.sections.length; j++) {
        var sectionText = localStorage.getItem(prefix + "section" + j);
        if (sectionText != null) {
          article.sections[j].text = sectionText;
        }
      }
    }
  }
}

applyEdits();
showTheme();
showAccount();
showSidebar();
setRandomLinks();
setupMenu();
var themeButton = document.getElementById("theme-button");
if (themeButton != null) {
  themeButton.onclick = changeTheme;
}
