/* Menu mobile (Sheet shadcn/Tailwind) + formulários + estatísticas ao vivo */
document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll(".elementor-menu-toggle").forEach(function (btn, i) {
    var wrap = btn.closest(".elementor-widget-nav-menu") || btn.parentElement;
    var sheet = wrap ? wrap.querySelector(".ui-sheet") : null;
    var backdrop = document.querySelector(".ui-sheet-backdrop");
    if (!sheet) return;
    sheet.id = "ld-menu-" + i;
    btn.setAttribute("aria-controls", sheet.id);
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-haspopup", "dialog");
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-modal", "true");
    sheet.setAttribute("aria-label", "Menú");
    sheet.setAttribute("aria-hidden", "true");
    var closeBtn = sheet.querySelector("[data-ld-close]");
    function setLinks(on) {
      sheet.querySelectorAll("a").forEach(function (a) {
        if (on) a.removeAttribute("tabindex"); else a.setAttribute("tabindex", "-1");
      });
    }
    setLinks(false);
    function open() {
      sheet.classList.add("ui-sheet-open");
      if (backdrop) backdrop.classList.add("ui-sheet-backdrop-open");
      sheet.setAttribute("aria-hidden", "false");
      btn.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      setLinks(true);
      if (closeBtn) closeBtn.focus();
    }
    function close() {
      sheet.classList.remove("ui-sheet-open");
      if (backdrop) backdrop.classList.remove("ui-sheet-backdrop-open");
      sheet.setAttribute("aria-hidden", "true");
      btn.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      setLinks(false);
      btn.focus();
    }
    btn.addEventListener("click", function () {
      if (sheet.classList.contains("ui-sheet-open")) close(); else open();
    });
    btn.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); btn.click(); }
    });
    if (closeBtn) closeBtn.addEventListener("click", close);
    if (backdrop) backdrop.addEventListener("click", close);
    sheet.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", close); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && sheet.classList.contains("ui-sheet-open")) close();
    });
  });

  document.querySelectorAll("form.elementor-form").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!f.querySelector(".ui-alert")) {
        var n = document.createElement("div");
        n.className = "ui-alert";
        n.setAttribute("role", "alert");
        n.innerHTML = 'Formulario temporalmente no disponible. Escríbenos en <a class="underline" href="https://t.me/grupolightesp" target="_blank" rel="noopener">Telegram</a>.';
        f.appendChild(n);
      }
    });
  });

  /* Estatísticas ao vivo (mesma fonte do site principal); o valor
     estático da página fica como reserva se a API falhar. */
  var stat = function (id) {
    var el = document.querySelector(".elementor-element-" + id + " .elementor-shortcode");
    return el;
  };
  var fmt = function (n, d) {
    return Number(n).toLocaleString("es-ES", {
      maximumFractionDigits: d == null ? 0 : d,
      minimumFractionDigits: d == null ? 0 : d,
    });
  };
  if (stat("c424a1e")) {
    fetch("https://api.geckoterminal.com/api/v2/networks/bsc/tokens/0x842668e2b9a73240abf6532dedc89c9c3e050c98")
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var a = j.data.attributes;
        stat("c424a1e").textContent = fmt(a.normalized_total_supply) + " LIGHT";
        stat("07b2960").textContent = "$" + fmt(a.fdv_usd, 2);
        stat("9d80c9a").textContent = "$" + fmt(a.volume_usd.h24, 2);
      })
      .catch(function () {});
    fetch("https://api.gopluslabs.io/api/v1/token_security/56?contract_addresses=0x842668e2b9a73240abf6532dedc89c9c3e050c98")
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var d = j.result["0x842668e2b9a73240abf6532dedc89c9c3e050c98"];
        if (d && d.holder_count) stat("65b08be").textContent = fmt(d.holder_count);
      })
      .catch(function () {});
  }
});

/* Compartir: URL + título da página visitada (Web Share API;
   sem suporte, copia o link e avisa). */
document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll("[data-ld-share]").forEach(function (btn) {
    var label = btn.querySelector("[data-ld-share-label]");
    var feedback = btn.parentElement.querySelector("[data-ld-share-feedback]");
    function aviso(msg) {
      if (feedback) feedback.textContent = msg;
      if (label) label.textContent = msg;
      setTimeout(function () {
        if (feedback) feedback.textContent = "";
        if (label) label.textContent = "Compartir";
      }, 2500);
    }
    function copiar(url) {
      function ok() { aviso("¡Enlace copiado!"); }
      function falhou() { aviso("Copia el enlace de la barra de direcciones"); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(ok).catch(falhou);
      } else {
        var ta = document.createElement("textarea");
        ta.value = url;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy") ? ok() : falhou(); }
        catch (e) { falhou(); }
        ta.remove();
      }
    }
    btn.addEventListener("click", function () {
      var dados = { title: document.title, text: document.title, url: location.href };
      if (navigator.share) {
        navigator.share(dados).catch(function (e) {
          if (e && e.name !== "AbortError") copiar(dados.url);
        });
      } else {
        copiar(dados.url);
      }
    });
  });
});

/* ld-buy-guard: Comprar LIGHT direto p/ DEX, mesma aba, sem interceptacao de ancora/Elementor */
document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll('a[href="https://dex.lightdefi.org"]').forEach(function (a) {
    a.removeAttribute("target");
    a.classList.remove("elementor-item-anchor");
    a.addEventListener("click", function (e) { e.stopPropagation(); }, true);
  });
});
