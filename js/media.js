var pictures = document.querySelectorAll(".picture");
var lightbox = document.getElementById("lightbox");
var lightboxArt = document.getElementById("lightbox-art");
var current = 0;

function showPicture(index) {
  current = (index + pictures.length) % pictures.length;
  var picture = pictures[current];
  lightboxArt.innerHTML = "";
  lightboxArt.appendChild(picture.firstElementChild.cloneNode(true));
  document.getElementById("lightbox-caption").textContent = picture.querySelector(".caption").textContent;
  document.getElementById("lightbox-count").textContent = (current + 1) + " / " + pictures.length;
}

function openLightbox(index) {
  showPicture(index);
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  document.getElementById("lightbox-close").focus();
}

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function setupPicture(picture, index) {
  picture.onclick = function () {
    openLightbox(index);
  };
  picture.onkeydown = function (event) {
    if (event.key == "Enter" || event.key == " ") {
      event.preventDefault();
      openLightbox(index);
    }
  };
}

for (var i = 0; i < pictures.length; i++) {
  setupPicture(pictures[i], i);
}

document.getElementById("lightbox-close").onclick = closeLightbox;
document.getElementById("lightbox-prev").onclick = function () {
  showPicture(current - 1);
};
document.getElementById("lightbox-next").onclick = function () {
  showPicture(current + 1);
};
lightbox.onclick = function (event) {
  if (event.target == lightbox) {
    closeLightbox();
  }
};

document.addEventListener("keydown", function (event) {
  if (!lightbox.classList.contains("open")) {
    return;
  }
  if (event.key == "Escape") {
    closeLightbox();
  } else if (event.key == "ArrowRight") {
    showPicture(current + 1);
  } else if (event.key == "ArrowLeft") {
    showPicture(current - 1);
  }
});

function formatTime(seconds) {
  if (isNaN(seconds)) {
    return "0:00";
  }
  return Math.floor(seconds / 60) + ":" + twoDigits(Math.floor(seconds % 60));
}

function setupAudio(player) {
  var audio = player.querySelector("audio");
  var button = player.querySelector(".play");
  var range = player.querySelector("input");
  var time = player.querySelector(".audio-time");

  function updateTime() {
    time.textContent = formatTime(audio.currentTime) + " / " + formatTime(audio.duration);
  }

  button.onclick = function () {
    if (audio.paused) {
      audio.play();
    } else {
      audio.pause();
    }
  };
  audio.onplay = function () {
    button.innerHTML = "&#10074;&#10074;";
    button.setAttribute("aria-label", "Pause audio");
  };
  audio.onpause = function () {
    button.innerHTML = "&#9654;";
    button.setAttribute("aria-label", "Play audio");
  };
  audio.onended = function () {
    range.value = 0;
  };
  audio.onloadedmetadata = updateTime;
  audio.ontimeupdate = function () {
    if (audio.duration) {
      range.value = (audio.currentTime / audio.duration) * 100;
    }
    updateTime();
  };
  range.oninput = function () {
    if (audio.duration) {
      audio.currentTime = (range.value / 100) * audio.duration;
    }
  };
}

var players = document.querySelectorAll(".audio-player");
for (var j = 0; j < players.length; j++) {
  setupAudio(players[j]);
}
