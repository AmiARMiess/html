/* ============================================================
   Tiny syntax highlighter — zero dependencies.
   Colors the contents of every <pre><code> block on the page.
   Tags -> green, attributes -> blue, strings -> light blue,
   comments -> grey, doctype -> purple.
   ============================================================ */
(function () {
  "use strict";

  var TAG = "tk-tag",
      ATTR = "tk-attr",
      STR = "tk-str",
      COM = "tk-com",
      DOC = "tk-doctype";

  function escapeHTML(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  // Matches (in order): comments, doctype, then full tags with attributes.
  var PATTERN = /&lt;!--[\s\S]*?--&gt;|&lt;!DOCTYPE[\s\S]*?&gt;|&lt;\/?([a-zA-Z][\w-]*)((?:[^&]|&(?!gt;))*)\/?&gt;/g;

  function wrap(cls, text) {
    return '<span class="' + cls + '">' + text + "</span>";
  }

  function highlightAttrs(raw) {
    // raw is already HTML-escaped; highlight name="value" pairs inside it.
    return raw.replace(
      /([a-zA-Z-]+)(=("[^"]*"|'[^']*'|[^\s"'=]+))?/g,
      function (m, name, _assigned, value) {
        var out = wrap(ATTR, name);
        if (value) {
          out += "=" + wrap(STR, value);
        }
        return out;
      }
    );
  }

  function highlight(code) {
    var escaped = escapeHTML(code);
    return escaped.replace(PATTERN, function (match, tagName, rest) {
      if (!tagName) {
        // comment or doctype
        return wrap(match.indexOf("&lt;!--") === 0 ? COM : DOC, match);
      }
      var head = "&lt;" + wrap(TAG, tagName);
      // If it was a closing tag, the slash sits before the name.
      if (match.indexOf("&lt;/") === 0) {
        head = "&lt;/" + wrap(TAG, tagName);
      }
      return head + highlightAttrs(rest || "") + "&gt;";
    });
  }

  function run() {
    var blocks = document.querySelectorAll("pre code");
    for (var i = 0; i < blocks.length; i++) {
      var el = blocks[i];
      if (el.dataset.highlighted === "1") continue;
      el.innerHTML = highlight(el.textContent);
      el.dataset.highlighted = "1";
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }
})();
