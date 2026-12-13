var waveCanvas = document.createElement("canvas");
var waveContext = waveCanvas.getContext("2d");
var scale = 0.25;
var bands = [
  { color: [22, 120, 108], alpha: 0.7, y: 0.0, amp: 0.1, freq: 1.2, speed: 0.2, phase: 0, thick: 0.4 },
  { color: [24, 64, 160], alpha: 0.32, y: 0.3, amp: 0.12, freq: 1.0, speed: -0.15, phase: 2, thick: 0.45 },
  { color: [16, 100, 100], alpha: 0.55, y: 0.6, amp: 0.1, freq: 1.4, speed: 0.17, phase: 4, thick: 0.4 }
];

waveCanvas.id = "wave";
document.body.prepend(waveCanvas);

function resizeWave() {
  waveCanvas.width = Math.round(window.innerWidth * scale);
  waveCanvas.height = Math.round(window.innerHeight * scale);
}

function drawBand(band, seconds, width, height) {
  var reach = Math.max(width, height);
  var top = [];
  var bottom = [];
  for (var x = -reach; x <= reach; x += 12) {
    var wave = Math.sin(x / reach * band.freq * Math.PI + seconds * band.speed + band.phase);
    var swell = Math.sin(x / reach * band.freq * 1.7 * Math.PI - seconds * band.speed * 1.3 + band.phase);
    var y = (band.y - 0.5) * reach + wave * band.amp * reach;
    top.push([x, y]);
    bottom.push([x, y + band.thick * reach * (0.75 + 0.35 * swell)]);
  }
  var from = (band.y - 0.5 - band.amp) * reach;
  var gradient = waveContext.createLinearGradient(0, from, 0, from + (band.thick + band.amp * 2) * reach * 1.1);
  var rgb = band.color.join(",");
  gradient.addColorStop(0, "rgba(" + rgb + ",0)");
  gradient.addColorStop(0.55, "rgba(" + rgb + "," + band.alpha + ")");
  gradient.addColorStop(1, "rgba(" + rgb + ",0)");
  waveContext.beginPath();
  waveContext.moveTo(top[0][0], top[0][1]);
  for (var i = 1; i < top.length; i++) {
    waveContext.lineTo(top[i][0], top[i][1]);
  }
  for (var j = bottom.length - 1; j >= 0; j--) {
    waveContext.lineTo(bottom[j][0], bottom[j][1]);
  }
  waveContext.closePath();
  waveContext.fillStyle = gradient;
  waveContext.fill();
}

function drawWave(now) {
  var width = waveCanvas.width;
  var height = waveCanvas.height;
  var seconds = now / 1000;
  waveContext.clearRect(0, 0, width, height);
  waveContext.save();
  waveContext.translate(width / 2, height / 2);
  waveContext.rotate(-0.5);
  for (var i = 0; i < bands.length; i++) {
    drawBand(bands[i], seconds, width, height);
  }
  waveContext.restore();
}

function animateWave(now) {
  if (document.body.classList.contains("dark") && !document.hidden) {
    drawWave(now);
  }
  requestAnimationFrame(animateWave);
}

resizeWave();
window.addEventListener("resize", resizeWave);

if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  drawWave(8000);
} else {
  requestAnimationFrame(animateWave);
}
