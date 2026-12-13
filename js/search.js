var query = getParam("q").trim();
var content = document.getElementById("content");

function getAllText(article) {
  var text = article.title + " " + article.category + " " + article.keywords.join(" ") + " " + article.intro;
  for (var i = 0; i < article.sections.length; i++) {
    text += " " + article.sections[i].text;
  }
  return text.toLowerCase();
}

function hasAllWords(text, words) {
  for (var i = 0; i < words.length; i++) {
    if (text.indexOf(words[i]) == -1) {
      return false;
    }
  }
  return true;
}

function searchArticles(words) {
  var titleMatches = [];
  var otherMatches = [];
  for (var i = 0; i < ARTICLES.length; i++) {
    if (hasAllWords(ARTICLES[i].title.toLowerCase(), words)) {
      titleMatches.push(ARTICLES[i]);
    } else if (hasAllWords(getAllText(ARTICLES[i]), words)) {
      otherMatches.push(ARTICLES[i]);
    }
  }
  return titleMatches.concat(otherMatches);
}

function showResults(results) {
  var html = '<p class="result-count">' + results.length + " result(s) for &quot;" + safe(query) + "&quot;</p>";
  html += '<ul class="results">';
  for (var i = 0; i < results.length; i++) {
    html += makeResultItem(results[i], "Last updated " + formatDate(results[i].updated));
  }
  html += "</ul>";
  return html;
}

document.getElementById("search-box").value = query;
var html = "<h1>Search results</h1>";

if (query == "") {
  html += '<p class="card no-results"><span>🔎</span>Type a word in the search box to look for a topic.</p>';
} else {
  var words = query.toLowerCase().split(/\s+/).filter(function (word) {
    return word != "";
  });
  var results = searchArticles(words);
  if (results.length == 0) {
    html += '<p class="card no-results"><span>🔍</span>No results found for &quot;' + safe(query) + '&quot;.<br>Try a different word or go back to the <a href="index.html">main page</a>.</p>';
  } else {
    html += showResults(results);
  }
}
content.innerHTML = html;
