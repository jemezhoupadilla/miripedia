var progressBar = document.getElementById("progress-bar");

function updateProgress() {
  var total = document.documentElement.scrollHeight - window.innerHeight;
  var percent = 0;
  if (total > 0) {
    percent = (window.scrollY / total) * 100;
  }
  progressBar.style.width = percent + "%";
}

window.addEventListener("scroll", updateProgress);
updateProgress();
