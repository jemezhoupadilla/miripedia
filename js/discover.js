function areRelated(first, second) {
  return first.related.indexOf(second.id) != -1 || second.related.indexOf(first.id) != -1;
}

function getNeighbors(article, skip) {
  var found = [];
  for (var i = 0; i < ARTICLES.length; i++) {
    if (skip.indexOf(ARTICLES[i]) == -1 && areRelated(article, ARTICLES[i])) {
      found.push(ARTICLES[i]);
    }
  }
  return found;
}

function getCircles(article) {
  var close = getNeighbors(article, [article]);
  var far = [];
  for (var i = 0; i < close.length; i++) {
    far = far.concat(getNeighbors(close[i], [article].concat(close, far)));
  }
  return { close: close, far: far };
}

function getSharedKeywords(first, second) {
  var shared = [];
  for (var i = 0; i < first.keywords.length; i++) {
    if (second.keywords.indexOf(first.keywords[i]) != -1) {
      shared.push(first.keywords[i]);
    }
  }
  return shared;
}

function getDiscoveries(article) {
  var circles = getCircles(article);
  var list = [];
  for (var i = 0; i < ARTICLES.length; i++) {
    var other = ARTICLES[i];
    if (other == article) {
      continue;
    }
    var score = 0;
    var reasons = [];
    if (circles.close.indexOf(other) != -1) {
      score += 4;
      reasons.push("Directly related");
    } else if (circles.far.indexOf(other) != -1) {
      score += 1;
      reasons.push("Connected through related articles");
    }
    if (other.category == article.category) {
      score += 2;
      reasons.push("Also in " + article.category);
    }
    var shared = getSharedKeywords(article, other);
    if (shared.length > 0) {
      score += shared.length;
      reasons.push("Shares: " + shared.join(", "));
    }
    if (score > 0) {
      list.push({ article: other, score: score, reason: reasons.join(" · ") });
    }
  }
  list.sort(function (a, b) {
    return b.score - a.score;
  });
  return list.slice(0, 3);
}

function makeDiscoveries(article) {
  var list = getDiscoveries(article);
  var html = '<h2 id="discoveries">Related discoveries</h2>';
  if (list.length > 0) {
    html += '<ul class="results">';
    for (var i = 0; i < list.length; i++) {
      html += makeResultItem(list[i].article, list[i].reason);
    }
    html += "</ul>";
  }
  html += '<p><a class="button random-link" href="#">🎲 Surprise me with a random article</a></p>';
  return html;
}

function getPosition(index, count, startAngle, radiusX, radiusY) {
  var angle = startAngle + (index * Math.PI * 2) / count;
  return { x: 300 + Math.cos(angle) * radiusX, y: 175 + Math.sin(angle) * radiusY };
}

function makeNode(article, position, type, radius) {
  var tag = "a";
  var link = ' href="article.html?id=' + article.id + '"';
  if (type == "center") {
    tag = "g";
    link = "";
  }
  var html = "<" + tag + ' class="map-node ' + type + '"' + link + "><title>" + article.title + "</title>";
  html += '<circle cx="' + position.x + '" cy="' + position.y + '" r="' + radius + '"></circle>';
  html += '<text class="map-icon" x="' + position.x + '" y="' + position.y + '" font-size="' + radius * 0.9 + '">' + article.image.glyph + "</text>";
  html += '<text class="map-label" x="' + position.x + '" y="' + (position.y + radius + 17) + '">' + article.title + "</text>";
  return html + "</" + tag + ">";
}

function makeMap(article) {
  var circles = getCircles(article);
  var nodes = [article].concat(circles.close, circles.far);
  if (nodes.length == 1) {
    return "";
  }
  var positions = [{ x: 300, y: 175 }];
  for (var i = 0; i < circles.close.length; i++) {
    positions.push(getPosition(i, circles.close.length, Math.PI, 150, 80));
  }
  for (var j = 0; j < circles.far.length; j++) {
    positions.push(getPosition(j, circles.far.length, -Math.PI / 2, 245, 120));
  }
  var html = '<h2 id="map">Knowledge map</h2><div class="card">';
  html += '<svg class="map" viewBox="0 0 600 350" role="img" aria-label="Map of articles connected to ' + article.title + '">';
  for (var a = 0; a < nodes.length; a++) {
    for (var b = a + 1; b < nodes.length; b++) {
      if (areRelated(nodes[a], nodes[b])) {
        var strong = "";
        if (a == 0) {
          strong = " strong";
        }
        html += '<line class="map-line' + strong + '" x1="' + positions[a].x + '" y1="' + positions[a].y + '" x2="' + positions[b].x + '" y2="' + positions[b].y + '"></line>';
      }
    }
  }
  html += makeNode(article, positions[0], "center", 34);
  for (var c = 1; c < nodes.length; c++) {
    if (c <= circles.close.length) {
      html += makeNode(nodes[c], positions[c], "close", 26);
    } else {
      html += makeNode(nodes[c], positions[c], "far", 20);
    }
  }
  html += "</svg>";
  html += '<p class="caption">Topics in the inner ring are directly related. Topics in the outer ring connect through them. Select a topic to open it.</p></div>';
  return html;
}
