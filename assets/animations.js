/* LightDeFi — animações (idêntico em lightdefi.org e es.lightdefi.org)
   IntersectionObserver + transições/keyframes CSS (assets/tailwind.css).
   Sem biblioteca externa. Respeita prefers-reduced-motion: nesse caso
   nada é escondido nem contado — a página fica exatamente como estava.
   Sem JS também nada é escondido (as classes só entram via este arquivo). */
(function () {
  "use strict";

  /* ---------- Contadores: parse/format (testável em Node) ---------- */
  // Separa prefixo ($), número e sufixo (LIGHT, B, %) do texto exibido.
  // Aceita en-US (7,150,000,000 / $4,248,577.00) e es-ES (7.150.000.000 /
  // $4.248.577,00) e o compacto estático do site ES (7.15B).
  function parseStat(text, locale) {
    if (!text) return null;
    var m = String(text).match(/^(\D*?)([0-9][0-9.,]*)(.*)$/);
    if (!m) return null;
    var prefix = m[1], token = m[2], suffix = m[3] || "";
    var compact = /^[BMK]\b/.test(suffix.trim());
    var decSep = locale && locale.indexOf("es") === 0 ? "," : ".";
    var thouSep = decSep === "," ? "." : ",";
    var decimals = 0, value;
    if (compact && /^\d+\.\d+$/.test(token)) {
      // 7.15B — ponto decimal mesmo no locale es
      decimals = token.split(".")[1].length;
      value = parseFloat(token);
      return { prefix: prefix, suffix: suffix, value: value, decimals: decimals, decimalChar: "." };
    }
    var parts = token.split(decSep);
    if (parts.length === 2 && parts[1].length > 0 && parts[1].length <= 2) {
      decimals = parts[1].length;
      value = parseFloat(parts[0].split(thouSep).join("") + "." + parts[1]);
    } else {
      value = parseFloat(token.split(thouSep).join("").split(decSep).join(""));
    }
    if (!isFinite(value)) return null;
    return { prefix: prefix, suffix: suffix, value: value, decimals: decimals, decimalChar: decSep };
  }

  function formatStat(parsed, value, locale) {
    var num;
    if (parsed.decimalChar === "." && locale && locale.indexOf("es") === 0 && parsed.decimals > 0) {
      num = value.toFixed(parsed.decimals); // mantém 7.15B como estava
    } else {
      num = Number(value).toLocaleString(locale || "en-US", {
        minimumFractionDigits: parsed.decimals,
        maximumFractionDigits: parsed.decimals,
      });
    }
    return parsed.prefix + num + parsed.suffix;
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { parseStat: parseStat, formatStat: formatStat };
  }
  if (typeof document === "undefined") return;

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var locale = (document.documentElement.lang || "en").indexOf("es") === 0 ? "es-ES" : "en-US";
  var easeOut = function (t) { return 1 - Math.pow(1 - t, 4); };

  function animateValue(duration, onFrame, onDone) {
    var start = null;
    function frame(ts) {
      if (start === null) start = ts;
      var t = Math.min(1, (ts - start) / duration);
      onFrame(easeOut(t));
      if (t < 1) requestAnimationFrame(frame);
      else if (onDone) onDone();
    }
    requestAnimationFrame(frame);
  }

  /* ---------- Menu mobile: índices p/ entrada em cascata dos links ---------- */
  document.querySelectorAll("#ld-drawer .sheet-link, .ui-sheet .ui-sheet-link")
    .forEach(function (a, i) { a.style.setProperty("--ld-i", i % 10); });

  /* Drawer EN (<dialog>): fechar deslizando p/ fora (botão ×, fundo, Esc).
     Clique em link mantém o comportamento atual (fecha e navega). */
  var drawer = document.getElementById("ld-drawer");
  if (drawer && !reduced) {
    var closing = false;
    var closeAnimated = function () {
      if (closing || !drawer.open) return;
      closing = true;
      drawer.classList.add("ld-sheet-out");
      setTimeout(function () {
        drawer.classList.remove("ld-sheet-out");
        closing = false;
        if (drawer.open) {
          if (drawer.close) drawer.close(); // dispara o 'close' que devolve o foco
          else drawer.removeAttribute("open");
        }
      }, 260);
    };
    drawer.addEventListener("click", function (e) {
      if (e.target === drawer || e.target.closest("[data-ld-close]")) {
        e.preventDefault();
        e.stopPropagation();
        closeAnimated();
      }
    }, true);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && drawer.open) { e.preventDefault(); closeAnimated(); }
    }, true);
  }

  if (reduced || !("IntersectionObserver" in window)) return;

  /* ---------- Hero: entrada animada da 1ª seção de conteúdo ---------- */
  var sections = Array.prototype.slice.call(
    document.querySelectorAll(".elementor-top-section"));
  var isHeader = function (s) {
    return !!s.querySelector(".elementor-menu-toggle, .elementor-nav-menu");
  };
  var contentSections = sections.filter(function (s) { return !isHeader(s); });
  var hero = contentSections[0];
  if (hero) {
    hero.classList.add("ld-hero");
    // Widgets do hero em cascata (slides já animam via CSS do slide ativo)
    var heroWidgets = hero.querySelectorAll(
      ".elementor-widget-heading, .elementor-widget-text-editor, " +
      ".elementor-widget-button, .elementor-widget-image");
    Array.prototype.slice.call(heroWidgets, 0, 6).forEach(function (w, i) {
      w.classList.add("ld-hero-item");
      w.style.setProperty("--ld-delay", (150 + i * 130) + "ms");
    });
  }

  /* ---------- Entrada ao rolar (fade/slide, em cascata) ---------- */
  var revealIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      revealIO.unobserve(en.target);
      en.target.classList.add("ld-in");
      var delay = parseInt(en.target.style.getPropertyValue("--ld-delay")) || 0;
      // Limpa as classes depois da transição p/ o hover responder rápido
      setTimeout(function () {
        en.target.classList.remove("ld-reveal", "ld-in");
        en.target.style.removeProperty("--ld-delay");
      }, delay + 800);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

  var reveal = function (el, i) {
    if (!el || el.classList.contains("ld-reveal")) return;
    el.classList.add("ld-reveal");
    el.style.setProperty("--ld-delay", Math.min(i || 0, 6) * 90 + "ms");
    revealIO.observe(el);
  };

  contentSections.slice(1).forEach(function (section) {
    var cards = section.querySelectorAll(
      "article.elementor-post, .elementor-element-f08d918 .elementor-column");
    if (cards.length) {
      // Seção de cards/estatísticas: cada card entra em cascata
      cards.forEach(function (c, i) { reveal(c, i); });
      return;
    }
    var cols = section.querySelectorAll(
      ":scope > .elementor-container > .elementor-column");
    if (cols.length >= 2) {
      cols.forEach(function (c, i) { reveal(c, i); });
    } else {
      reveal(section, 0);
    }
  });

  // Rede de segurança: se algo já visível não tiver entrado em 3,5s, mostra.
  setTimeout(function () {
    document.querySelectorAll(".ld-reveal:not(.ld-in)").forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("ld-in");
    });
  }, 3500);

  /* ---------- Contadores das estatísticas (supply/mcap/holders/volume) --- */
  var STAT_IDS = ["c424a1e", "07b2960", "65b08be", "9d80c9a"];
  STAT_IDS.forEach(function (id) {
    var el = document.querySelector(".elementor-element-" + id + " .elementor-shortcode");
    if (!el) return;
    var visible = false, counted = false, writing = false, pending = null, lastValue = null;

    var runCount = function (parsed) {
      counted = true;
      lastValue = parsed.value;
      writing = true;
      animateValue(1700, function (t) {
        el.textContent = formatStat(parsed, parsed.value * t, locale);
      }, function () {
        el.textContent = formatStat(parsed, parsed.value, locale);
        writing = false;
      });
    };
    var consider = function () {
      var parsed = parseStat(el.textContent.trim(), locale);
      if (!parsed) return; // placeholder (… / —): espera o dado ao vivo
      if (counted && parsed.value === lastValue) return; // eco da própria contagem
      if (visible && !counted) runCount(parsed);
      else if (visible && counted && pending !== el.textContent.trim()) {
        // Dado ao vivo chegou depois da contagem: reconta até o valor novo
        pending = el.textContent.trim();
        runCount(parsed);
      } else {
        pending = el.textContent.trim();
      }
    };
    new MutationObserver(function () { if (!writing) consider(); })
      .observe(el, { childList: true, characterData: true, subtree: true });
    new IntersectionObserver(function (entries, io) {
      if (entries[0].isIntersecting) {
        visible = true;
        io.disconnect();
        consider();
      }
    }, { threshold: 0.4 }).observe(el);
  });

  /* ---------- Barras de progresso: 0 → 50/30/20% com % contando ---------- */
  document.querySelectorAll(".progress-bar, .ui-progress-bar").forEach(function (bar) {
    var wrap = bar.closest("[role='progressbar']");
    var target = parseFloat(
      (wrap && wrap.getAttribute("aria-valuenow")) || bar.getAttribute("data-max"));
    if (!isFinite(target)) return;
    var label = bar.querySelector(".ui-progress-value") || bar;
    bar.style.width = "0%";
    new IntersectionObserver(function (entries, io) {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      animateValue(1500, function (t) {
        bar.style.width = (target * t) + "%";
        label.textContent = Math.round(target * t) + "%";
      }, function () {
        bar.style.width = target + "%";
        label.textContent = target + "%";
      });
    }, { threshold: 0.5 }).observe(bar);
  });
})();
