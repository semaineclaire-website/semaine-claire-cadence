/* ==========================================================================
   SEMAINE CLAIRE — Interactions globales du site (navigation, onglets,
   visionneuse des carnets PDF, recherche FAQ et Service Worker hors-ligne)
   ========================================================================== */
(function () {
  "use strict";

  var rootPrefix = document.documentElement.getAttribute("data-root") || "./";

  /* ---------- 1. Barre de navigation & menu mobile ---------- */
  var header = document.querySelector(".site-header");
  var navToggle = document.getElementById("nav-toggle");
  var navMenu = document.getElementById("nav-menu");

  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  if (navToggle && navMenu) {
    var closeMenu = function () {
      navMenu.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Ouvrir le menu de navigation");
    };

    navToggle.addEventListener("click", function () {
      var open = navMenu.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute(
        "aria-label",
        open ? "Fermer le menu de navigation" : "Ouvrir le menu de navigation"
      );
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navMenu.classList.contains("is-open")) {
        closeMenu();
        navToggle.focus();
      }
    });

    document.addEventListener("click", function (e) {
      if (
        navMenu.classList.contains("is-open") &&
        !navMenu.contains(e.target) &&
        !navToggle.contains(e.target)
      ) {
        closeMenu();
      }
    });
  }

  /* ---------- 2. Onglets d'aperçu produit (Accueil) ---------- */
  var tablists = document.querySelectorAll('[role="tablist"]');
  tablists.forEach(function (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));

    function activateTab(selectedTab, moveFocus) {
      tabs.forEach(function (tab) {
        var isSelected = tab === selectedTab;
        tab.setAttribute("aria-selected", isSelected ? "true" : "false");
        tab.setAttribute("tabindex", isSelected ? "0" : "-1");
        var panelId = tab.getAttribute("aria-controls");
        var panel = panelId ? document.getElementById(panelId) : null;
        if (panel) {
          panel.hidden = !isSelected;
        }
      });
      if (moveFocus) selectedTab.focus();
    }

    tabs.forEach(function (tab, idx) {
      tab.addEventListener("click", function () {
        activateTab(tab, false);
      });
      tab.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          var dir = e.key === "ArrowRight" ? 1 : -1;
          var nextIdx = (idx + dir + tabs.length) % tabs.length;
          activateTab(tabs[nextIdx], true);
        }
      });
    });
  });

  /* Cases interactives de démonstration dans le Hero d'accueil */
  var demoChecks = document.querySelectorAll(".js-demo-check");
  var demoCounter = document.getElementById("demo-progress-text");

  function updateDemoProgress() {
    if (!demoCounter || !demoChecks.length) return;
    var checked = 0;
    demoChecks.forEach(function (btn) {
      if (btn.classList.contains("is-checked")) checked++;
    });
    demoCounter.textContent = checked + "/5 jours cochés";
  }

  demoChecks.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var next = !btn.classList.contains("is-checked");
      btn.classList.toggle("is-checked", next);
      btn.setAttribute("aria-pressed", next ? "true" : "false");
      updateDemoProgress();
    });
  });

  /* ---------- 3. Galerie des carnets & Visionneuse PDF (/carnets) ---------- */
  var pageModal = document.getElementById("viewer-modal");
  if (pageModal) {
    var modalTitle = document.getElementById("viewer-title");
    var modalImgWrap = document.getElementById("viewer-img-wrap");
    var modalPdfWrap = document.getElementById("viewer-pdf-wrap");
    var modalImg = document.getElementById("viewer-img");
    var modalPdfFrame = document.getElementById("viewer-pdf-frame");
    var modalDownload = document.getElementById("viewer-download");
    var modalOpenTab = document.getElementById("viewer-open-tab");
    var modalPrev = document.getElementById("viewer-prev");
    var modalNext = document.getElementById("viewer-next");
    var modalClose = document.getElementById("viewer-close");
    var modalStepInfo = document.getElementById("viewer-step-info");

    var currentGallery = [];
    var currentIndex = 0;
    var lastTrigger = null;

    var closeModal = function () {
      pageModal.hidden = true;
      document.body.style.overflow = "";
      if (modalPdfFrame) modalPdfFrame.src = "about:blank";
      if (lastTrigger) lastTrigger.focus();
    };

    var renderGalleryItem = function () {
      var item = currentGallery[currentIndex];
      if (!item) return;
      modalTitle.textContent = item.title;
      modalImg.src = item.src;
      modalImg.alt = item.title;
      if (modalStepInfo) {
        modalStepInfo.textContent =
          "Aperçu " + (currentIndex + 1) + " sur " + currentGallery.length;
      }
      if (modalDownload && item.pdf) {
        modalDownload.href = item.pdf;
        modalDownload.setAttribute("download", item.downloadName || "");
      }
      if (modalOpenTab && item.pdf) {
        modalOpenTab.href = item.pdf;
      }
      if (modalPrev) modalPrev.disabled = currentIndex === 0;
      if (modalNext) modalNext.disabled = currentIndex === currentGallery.length - 1;
    };

    /* Ouverture d'une miniature de page */
    var thumbs = Array.prototype.slice.call(document.querySelectorAll(".js-page-thumb"));
    thumbs.forEach(function (btn) {
      btn.addEventListener("click", function () {
        lastTrigger = btn;
        var group = btn.getAttribute("data-group");
        var groupButtons = thumbs.filter(function (b) {
          return b.getAttribute("data-group") === group;
        });
        currentGallery = groupButtons.map(function (b) {
          return {
            src: b.getAttribute("data-full"),
            title: b.getAttribute("data-title"),
            pdf: b.getAttribute("data-pdf"),
            downloadName: b.getAttribute("data-download")
          };
        });
        currentIndex = groupButtons.indexOf(btn);

        modalImgWrap.hidden = false;
        modalPdfWrap.hidden = true;
        if (modalPrev) modalPrev.hidden = false;
        if (modalNext) modalNext.hidden = false;
        if (modalStepInfo) modalStepInfo.hidden = false;

        renderGalleryItem();
        pageModal.hidden = false;
        document.body.style.overflow = "hidden";
        modalClose.focus();
      });
    });

    /* Ouverture de la liseuse PDF intégrée */
    var pdfTriggers = document.querySelectorAll(".js-open-pdf");
    pdfTriggers.forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        lastTrigger = btn;
        var pdfUrl = btn.getAttribute("data-pdf") || btn.getAttribute("href");
        var title = btn.getAttribute("data-title") || "Consultation du document PDF";
        var dlName = btn.getAttribute("data-download") || "";

        modalTitle.textContent = title;
        modalImgWrap.hidden = true;
        modalPdfWrap.hidden = false;
        if (modalPrev) modalPrev.hidden = true;
        if (modalNext) modalNext.hidden = true;
        if (modalStepInfo) {
          modalStepInfo.hidden = false;
          modalStepInfo.textContent = "Document PDF complet";
        }
        modalPdfFrame.src = pdfUrl;
        if (modalDownload) {
          modalDownload.href = pdfUrl;
          modalDownload.setAttribute("download", dlName);
        }
        if (modalOpenTab) {
          modalOpenTab.href = pdfUrl;
        }

        pageModal.hidden = false;
        document.body.style.overflow = "hidden";
        modalClose.focus();
      });
    });

    if (modalPrev) {
      modalPrev.addEventListener("click", function () {
        if (currentIndex > 0) {
          currentIndex--;
          renderGalleryItem();
        }
      });
    }

    if (modalNext) {
      modalNext.addEventListener("click", function () {
        if (currentIndex < currentGallery.length - 1) {
          currentIndex++;
          renderGalleryItem();
        }
      });
    }

    if (modalClose) {
      modalClose.addEventListener("click", closeModal);
    }

    pageModal.addEventListener("click", function (e) {
      if (e.target === pageModal) closeModal();
    });

    document.addEventListener("keydown", function (e) {
      if (pageModal.hidden) return;
      if (e.key === "Escape") {
        closeModal();
      } else if (!modalImgWrap.hidden && e.key === "ArrowLeft" && currentIndex > 0) {
        currentIndex--;
        renderGalleryItem();
      } else if (
        !modalImgWrap.hidden &&
        e.key === "ArrowRight" &&
        currentIndex < currentGallery.length - 1
      ) {
        currentIndex++;
        renderGalleryItem();
      }
    });
  }

  /* ---------- 4. FAQ accordéons & recherche instantanée (/faq) ---------- */
  var faqButtons = document.querySelectorAll(".faq-question");
  faqButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var expanded = btn.getAttribute("aria-expanded") === "true";
      var panelId = btn.getAttribute("aria-controls");
      var panel = panelId ? document.getElementById(panelId) : null;
      btn.setAttribute("aria-expanded", expanded ? "false" : "true");
      if (panel) panel.hidden = expanded;
    });
  });

  var faqSearch = document.getElementById("faq-search-input");
  var faqFilters = document.querySelectorAll(".faq-filter");
  var faqItems = document.querySelectorAll(".faq-item");
  var faqEmpty = document.getElementById("faq-empty");
  var activeCategory = "all";

  function filterFaq() {
    if (!faqItems.length) return;
    var q = faqSearch ? faqSearch.value.trim().toLowerCase() : "";
    var visibleCount = 0;

    faqItems.forEach(function (item) {
      var cat = item.getAttribute("data-category") || "all";
      var text = item.textContent.toLowerCase();
      var matchCat = activeCategory === "all" || cat === activeCategory;
      var matchQuery = !q || text.indexOf(q) !== -1;
      var show = matchCat && matchQuery;
      item.hidden = !show;
      if (show) visibleCount++;

      /* Ouvre automatiquement les réponses lorsqu'une recherche textuelle est saisie */
      if (q && show) {
        var btn = item.querySelector(".faq-question");
        var panel = item.querySelector(".faq-answer");
        if (btn && panel) {
          btn.setAttribute("aria-expanded", "true");
          panel.hidden = false;
        }
      }
    });

    if (faqEmpty) {
      faqEmpty.hidden = visibleCount > 0;
    }
  }

  if (faqSearch) {
    faqSearch.addEventListener("input", filterFaq);
  }

  faqFilters.forEach(function (fbtn) {
    fbtn.addEventListener("click", function () {
      activeCategory = fbtn.getAttribute("data-filter") || "all";
      faqFilters.forEach(function (b) {
        b.setAttribute("aria-pressed", b === fbtn ? "true" : "false");
      });
      filterFaq();
    });
  });

  /* ---------- 5. Service Worker pour utilisation hors-ligne ---------- */
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register(rootPrefix + "sw.js").catch(function () {
        /* Ignoré silencieusement si le navigateur bloque le stockage */
      });
    });
  }
})();
