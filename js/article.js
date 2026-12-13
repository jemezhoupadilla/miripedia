var article = findArticle(getParam("id"));
var user = getUser();
var content = document.getElementById("content");

function canEdit() {
  if (user == null) {
    return false;
  }
  for (var i = 0; i < user.topics.length; i++) {
    if (user.topics[i] == article.category) {
      return true;
    }
  }
  return false;
}

function makeParagraphs(text) {
  var parts = text.split("\n\n");
  var html = "";
  for (var i = 0; i < parts.length; i++) {
    if (parts[i].trim() != "") {
      html += "<p>" + safe(parts[i].trim()) + "</p>";
    }
  }
  return html;
}

function makePicture(image, className) {
  var html = '<figure class="picture ' + className + '" tabindex="0" role="button" aria-label="View larger">';
  if (image.src) {
    html += '<img class="photo" src="' + image.src + '" alt="' + safe(image.caption) + '">';
  } else {
    html += '<div class="art" style="background-color: ' + image.color + ';">' + image.glyph + "</div>";
  }
  html += '<figcaption class="caption">' + image.caption + "</figcaption></figure>";
  return html;
}

function makeInfobox() {
  var html = '<table class="infobox">';
  html += "<caption>" + article.title + "</caption>";
  html += '<tr><td colspan="2">' + makePicture(article.image, "") + "</td></tr>";
  for (var i = 0; i < article.facts.length; i++) {
    html += "<tr><th>" + article.facts[i].label + "</th><td>" + article.facts[i].value + "</td></tr>";
  }
  html += "</table>";
  return html;
}

function makeContents() {
  if (article.sections.length < 3) {
    return "";
  }
  var html = '<div class="toc card"><strong>Contents</strong><ul>';
  var mainNumber = 0;
  var subNumber = 0;
  var number = "";
  for (var i = 0; i < article.sections.length; i++) {
    var section = article.sections[i];
    if (section.level == 2) {
      mainNumber++;
      subNumber = 0;
      number = mainNumber;
    } else {
      subNumber++;
      number = mainNumber + "." + subNumber;
    }
    html += '<li class="level' + section.level + '"><a href="#section' + i + '">' + number + " " + section.title + "</a></li>";
  }
  html += "</ul></div>";
  return html;
}

function makeSections() {
  var html = "";
  for (var i = 0; i < article.sections.length; i++) {
    var section = article.sections[i];
    html += "<h" + section.level + ' id="section' + i + '">' + section.title + "</h" + section.level + ">";
    if (section.image) {
      html += makePicture(section.image, "card right");
    }
    html += makeParagraphs(section.text);
  }
  return html;
}

function makeAudio() {
  var html = '<div class="media-block card"><div class="audio-player">';
  html += '<audio preload="metadata" src="' + article.audio.src + '"></audio>';
  html += '<button type="button" class="play" aria-label="Play audio">&#9654;</button>';
  html += '<div class="audio-body"><strong>' + article.audio.label + "</strong>";
  html += '<input type="range" min="0" max="100" value="0" step="0.1" aria-label="Audio position"></div>';
  html += '<span class="audio-time">0:00</span></div>';
  html += '<p class="caption">' + article.audio.caption + "</p></div>";
  return html;
}

function makeVideo() {
  var html = '<div class="media-block card">';
  html += '<video controls playsinline preload="metadata" poster="' + article.video.poster + '">';
  html += '<source src="' + article.video.src + '" type="video/mp4">Your browser cannot play this video.</video>';
  html += '<p class="caption">' + article.video.caption + "</p></div>";
  return html;
}

function makeMedia() {
  var html = "";
  if (article.video) {
    html += makeVideo();
  }
  if (article.audio) {
    html += makeAudio();
  }
  if (html == "") {
    return "";
  }
  return '<h2 id="media">Media</h2>' + html;
}

function makeGallery() {
  if (!article.gallery) {
    return "";
  }
  var html = '<h2 id="gallery">Gallery</h2><div class="gallery">';
  for (var i = 0; i < article.gallery.length; i++) {
    html += makePicture(article.gallery[i], "card");
  }
  html += "</div>";
  return html;
}

function makeReferences() {
  var html = "<h2>References</h2>";
  if (article.checkedBy != "") {
    html += '<p class="card status ok">Fact-checked by ' + safe(article.checkedBy) + " on " + formatDate(article.checkedDate) + ".</p>";
  } else {
    html += '<p class="card status">Awaiting review by a verified professional.</p>';
  }
  html += "<ol>";
  for (var i = 0; i < article.sources.length; i++) {
    html += "<li>" + safe(article.sources[i]) + "</li>";
  }
  html += "</ol>";
  return html;
}

function makeTabs() {
  var html = '<div class="tabs">';
  if (editing) {
    html += '<a href="article.html?id=' + article.id + '">Read</a> <span>Edit</span>';
  } else {
    html += "<span>Article</span>";
    if (canEdit()) {
      html += ' <a href="article.html?id=' + article.id + '&edit=yes">Edit</a>';
    }
  }
  html += "</div>";
  return html;
}

function getReadingTime() {
  var text = article.intro;
  for (var i = 0; i < article.sections.length; i++) {
    text += " " + article.sections[i].text;
  }
  var minutes = Math.round(text.split(" ").length / 200);
  if (minutes < 1) {
    minutes = 1;
  }
  return minutes + " min read";
}

function makeDates() {
  var html = '<p class="dates pill">Published: ' + formatDate(article.published);
  html += " | Last updated: <strong>" + formatDate(article.updated) + "</strong>";
  if (article.updatedBy != "") {
    html += " by " + safe(article.updatedBy);
  }
  html += " | " + getReadingTime() + "</p>";
  return html;
}

function showArticle() {
  var html = makeTabs();
  html += "<h1>" + article.title + "</h1>";
  html += '<p class="subtitle">From Miripedia, the free encyclopedia</p>';
  html += makeDates();
  html += makeInfobox();
  html += "<p>" + safe(article.intro) + "</p>";
  html += makeContents();
  html += makeSections();
  html += makeMedia();
  html += makeGallery();
  html += makeMap(article);
  html += makeDiscoveries(article);
  html += makeReferences();
  html += '<p class="category-box pill accent">Category: ' + article.category + "</p>";
  html += '<p class="edited">This page was last edited on ' + formatDate(article.updated) + ".</p>";
  content.innerHTML = html;
}

function makeField(label, id, text, rows) {
  return "<label>" + label + '</label><textarea id="' + id + '" rows="' + rows + '">' + safe(text) + "</textarea>";
}

function showEditor() {
  var html = makeTabs();
  html += "<h1>Editing: " + article.title + "</h1>";
  html += '<p class="card">Signed in as ' + safe(user.name) + ". Separate paragraphs with a blank line. This is a demonstration only, and edits are saved in this browser.</p>";
  html += '<div class="form">';
  html += makeField("Introduction", "edit-intro", article.intro, 5);
  for (var i = 0; i < article.sections.length; i++) {
    html += makeField(article.sections[i].title, "edit-section" + i, article.sections[i].text, 6);
  }
  html += makeField("Sources (one per line)", "edit-sources", article.sources.join("\n"), 4);
  var checked = "";
  if (article.checkedBy != "") {
    checked = " checked";
  }
  html += '<p><input type="checkbox" id="edit-checked"' + checked + '> I have fact-checked this article</p>';
  html += '<p><button type="button" class="primary" id="save-button">Save changes</button> ';
  html += '<a class="button" href="article.html?id=' + article.id + '">Cancel</a> ';
  html += '<button type="button" id="restore-button">Restore original</button></p>';
  html += "</div>";
  content.innerHTML = html;
  document.getElementById("save-button").onclick = saveEdit;
  document.getElementById("restore-button").onclick = restoreOriginal;
}

function saveEdit() {
  var prefix = "edit-" + article.id + "-";
  localStorage.setItem(prefix + "intro", document.getElementById("edit-intro").value);
  for (var i = 0; i < article.sections.length; i++) {
    localStorage.setItem(prefix + "section" + i, document.getElementById("edit-section" + i).value);
  }
  var lines = document.getElementById("edit-sources").value.split("\n");
  var sources = [];
  for (var j = 0; j < lines.length; j++) {
    if (lines[j].trim() != "") {
      sources.push(lines[j].trim());
    }
  }
  localStorage.setItem(prefix + "sources", sources.join("\n"));
  localStorage.setItem(prefix + "updated", getToday());
  localStorage.setItem(prefix + "updatedBy", user.name);
  if (document.getElementById("edit-checked").checked) {
    localStorage.setItem(prefix + "checkedBy", user.name);
    localStorage.setItem(prefix + "checkedDate", getToday());
  } else {
    localStorage.setItem(prefix + "checkedBy", "");
    localStorage.setItem(prefix + "checkedDate", "");
  }
  location.href = "article.html?id=" + article.id;
}

function restoreOriginal() {
  var prefix = "edit-" + article.id + "-";
  var names = ["intro", "sources", "updated", "updatedBy", "checkedBy", "checkedDate"];
  for (var i = 0; i < names.length; i++) {
    localStorage.removeItem(prefix + names[i]);
  }
  for (var j = 0; j < article.sections.length; j++) {
    localStorage.removeItem(prefix + "section" + j);
  }
  location.href = "article.html?id=" + article.id;
}

var editing = false;
if (article != null && getParam("edit") == "yes" && canEdit()) {
  editing = true;
}

if (article == null) {
  document.title = "Article not found - Miripedia";
  content.innerHTML = '<h1>Article not found</h1><p>Miripedia does not have an article with that name. Try the search box above or go back to the <a href="index.html">main page</a>.</p>';
} else {
  document.title = article.title + " - Miripedia";
  if (editing) {
    showEditor();
  } else {
    showArticle();
  }
}
