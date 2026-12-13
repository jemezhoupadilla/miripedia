var canvas = document.getElementById("globe");
var context = canvas.getContext("2d");
var size = canvas.width;
var radius = size / 2;
var tilt = 0.25;
var secondsPerTurn = 80;
var textureWidth = 0;
var textureHeight = 0;
var brightness = [];
var pixels = [];
var picture = context.createImageData(size, size);
var palettes = {
  dark: { ocean: [6, 22, 28], land: [214, 238, 236], ambient: 0.1, rim: [110, 200, 210], rimPower: 0.6 },
  light: { ocean: [58, 92, 214], land: [250, 252, 255], ambient: 0.5, rim: [255, 255, 255], rimPower: 0.5 }
};

function loadTexture() {
  var image = new Image();
  image.onload = function () {
    var helper = document.createElement("canvas");
    textureWidth = image.width;
    textureHeight = image.height;
    helper.width = textureWidth;
    helper.height = textureHeight;
    var helperContext = helper.getContext("2d");
    helperContext.drawImage(image, 0, 0);
    var data = helperContext.getImageData(0, 0, textureWidth, textureHeight).data;
    for (var i = 0; i < textureWidth * textureHeight; i++) {
      brightness[i] = data[i * 4] / 255;
    }
    buildPixels();
    drawGlobe(0);
    startSpin();
  };
  image.src = earthPicture;
}

function buildPixels() {
  var cosTilt = Math.cos(tilt);
  var sinTilt = Math.sin(tilt);
  var lightX = -0.5;
  var lightY = 0.42;
  var lightZ = 0.76;
  for (var y = 0; y < size; y++) {
    for (var x = 0; x < size; x++) {
      var nx = (x + 0.5 - radius) / radius;
      var ny = (radius - y - 0.5) / radius;
      var distance2 = nx * nx + ny * ny;
      if (distance2 >= 1) {
        continue;
      }
      var nz = Math.sqrt(1 - distance2);
      var py = ny * cosTilt + nz * sinTilt;
      var pz = -ny * sinTilt + nz * cosTilt;
      var lon = Math.atan2(nx, pz);
      var lat = Math.asin(py);
      pixels.push({
        offset: (y * size + x) * 4,
        alpha: Math.min(1, (1 - Math.sqrt(distance2)) * radius * 1.1) * 255,
        column: ((lon + Math.PI) / (Math.PI * 2)) * textureWidth,
        row: Math.min(textureHeight - 1, Math.floor((0.5 - lat / Math.PI) * textureHeight)) * textureWidth,
        light: Math.pow(Math.max(0, nx * lightX + ny * lightY + nz * lightZ), 0.85),
        rim: Math.pow(1 - nz, 2.6)
      });
    }
  }
}

function drawGlobe(shift) {
  var palette = palettes.light;
  if (document.body.classList.contains("dark")) {
    palette = palettes.dark;
  }
  var data = picture.data;
  for (var i = 0; i < pixels.length; i++) {
    var pixel = pixels[i];
    var position = (pixel.column - shift + textureWidth * 2) % textureWidth;
    var left = Math.floor(position);
    var right = (left + 1) % textureWidth;
    var blend = position - left;
    var amount = brightness[pixel.row + left] * (1 - blend) + brightness[pixel.row + right] * blend;
    var light = palette.ambient + (1 - palette.ambient) * pixel.light;
    var glow = pixel.rim * palette.rimPower;
    for (var c = 0; c < 3; c++) {
      var color = palette.ocean[c] + (palette.land[c] - palette.ocean[c]) * amount;
      data[pixel.offset + c] = color * light + glow * palette.rim[c];
    }
    data[pixel.offset + 3] = pixel.alpha;
  }
  context.putImageData(picture, 0, 0);
}

function spin(now) {
  if (!document.hidden) {
    drawGlobe((now / 1000) * (textureWidth / secondsPerTurn));
  }
  requestAnimationFrame(spin);
}

function startSpin() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.getElementById("theme-button").addEventListener("click", function () {
      drawGlobe(0);
    });
  } else {
    requestAnimationFrame(spin);
  }
}

loadTexture();

var languageMenu = document.getElementById("language-menu");
var languageToggle = document.getElementById("language-toggle");
var languageItems = document.querySelectorAll(".language-item");

function setMenu(open) {
  languageMenu.classList.toggle("open", open);
  languageToggle.setAttribute("aria-expanded", open);
}

function chooseLanguage() {
  for (var i = 0; i < languageItems.length; i++) {
    languageItems[i].classList.remove("current");
  }
  this.classList.add("current");
  document.getElementById("language-label").textContent = this.textContent;
  document.getElementById("search-language").value = this.getAttribute("data-code");
  setMenu(false);
}

languageToggle.onclick = function () {
  setMenu(!languageMenu.classList.contains("open"));
};

for (var j = 0; j < languageItems.length; j++) {
  languageItems[j].onclick = chooseLanguage;
}

document.addEventListener("click", function (event) {
  if (!languageMenu.contains(event.target)) {
    setMenu(false);
  }
});

document.addEventListener("keydown", function (event) {
  if (event.key == "Escape") {
    setMenu(false);
  }
});
