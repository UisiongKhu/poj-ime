(function () {
  "use strict";

  const STORAGE_KEYS = {
    text: "poj_ime_text_v1",
    mode: "poj_ime_mode_v1",
    theme: "poj_ime_theme_v1",
    font: "poj_ime_font_v1",
    fontSize: "poj_ime_font_size_v1",
  };

  const FONT_SIZES = [10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36];
  const DEFAULT_FONT_SIZE = 20;

  // All bundled POJ fonts:
  // extend: true = visually verified clean rendering of i + tone mark + U+0323 (no extra dot on i)
  const FONT_CATALOG = [
    {
      id: "andika",
      name: "Andika",
      face: "Andika POJ",
      group: "Extended POJ",
      extend: true,
      stack: '"Andika POJ", "Andika", "Gentium POJ", "Noto Sans POJ", sans-serif',
    },
    {
      id: "gentium",
      name: "Gentium",
      face: "Gentium POJ",
      group: "Extended POJ",
      extend: true,
      stack: '"Gentium POJ", "Gentium Plus", "Andika POJ", serif',
    },
    {
      id: "charis",
      name: "Charis",
      face: "Charis POJ",
      group: "Extended POJ",
      extend: true,
      stack: '"Charis POJ", "Charis SIL", "Andika POJ", serif',
    },
    {
      id: "doulos",
      name: "Doulos SIL",
      face: "Doulos SIL POJ",
      group: "Extended POJ",
      extend: true,
      stack: '"Doulos SIL POJ", "Doulos SIL", "Andika POJ", serif',
    },
    {
      id: "noto-sans",
      name: "Noto Sans",
      face: "Noto Sans POJ",
      group: "Extended POJ",
      extend: true,
      stack: '"Noto Sans POJ", "Noto Sans", "Andika POJ", sans-serif',
    },
    {
      id: "noto-serif",
      name: "Noto Serif",
      face: "Noto Serif POJ",
      group: "Extended POJ",
      extend: true,
      stack: '"Noto Serif POJ", "Noto Serif", "Gentium POJ", serif',
    },
    {
      id: "nunito-poj",
      name: "NunitoPOJ",
      face: "NunitoPOJ",
      group: "aiongg / POJFonts",
      extend: false,
      stack: '"NunitoPOJ", "Andika POJ", sans-serif',
    },
    {
      id: "poj-garamond",
      name: "poj-Garamond",
      face: "poj-Garamond",
      group: "aiongg / POJFonts",
      extend: false,
      stack: '"poj-Garamond", "Gentium POJ", serif',
    },
    {
      id: "poj-chhiuki",
      name: "POJ ChhiuKi",
      face: "POJ ChhiuKi",
      group: "aiongg / POJFonts",
      extend: false,
      stack: '"POJ ChhiuKi", "Andika POJ", cursive, sans-serif',
    },
    {
      id: "poj-haimi",
      name: "POJ HaiMi",
      face: "POJ HaiMi",
      group: "aiongg / POJFonts",
      extend: false,
      stack: '"POJ HaiMi", "Andika POJ", sans-serif',
    },
    {
      id: "poj-phiaute",
      name: "poj-Phiaute",
      face: "poj-Phiaute",
      group: "aiongg / POJFonts",
      extend: false,
      stack: '"poj-Phiaute", "Andika POJ", sans-serif',
    },
    {
      id: "gochihand-poj",
      name: "GochiHandPOJ",
      face: "GochiHandPOJ",
      group: "aiongg / POJFonts",
      extend: false,
      stack: '"GochiHandPOJ", "Andika POJ", cursive, sans-serif',
    },
    {
      id: "poj-vibes",
      name: "POJVibes",
      face: "POJVibes",
      group: "aiongg / POJFonts",
      extend: false,
      stack: '"POJVibes", "Gentium POJ", cursive, serif',
    },
  ];

  const SHIFT_TAP_MAX_MS = 800;

  // DOM references
  const htmlEl = document.documentElement;
  const editor = document.getElementById("poj-editor");
  const btnModePoj = document.getElementById("btn-mode-poj");
  const btnModeEn = document.getElementById("btn-mode-en");
  const modeToast = document.getElementById("mode-toast");
  const charCounter = document.getElementById("char-counter");
  const conversionPill = document.getElementById("conversion-pill");
  const fontPicker = document.getElementById("font-picker");
  const btnFont = document.getElementById("btn-font");
  const fontLabel = document.getElementById("font-label");
  const fontMenu = document.getElementById("font-menu");
  const btnCopy = document.getElementById("btn-copy");
  const copyLabel = document.getElementById("copy-label");
  const btnClear = document.getElementById("btn-clear");
  const btnGuide = document.getElementById("btn-guide");
  const btnGuideClose = document.getElementById("btn-guide-close");
  const guideBackdrop = document.getElementById("guide-backdrop");
  const btnTheme = document.getElementById("btn-theme");

  // Initialize exact taigi_viet_telex v2.0.1 POJ rule engine
  const engine = new window.TaigiVietTelexEngine(window.TAIGI_VIET_TELEX_POJ_RULES);

  // State
  let mode = "POJ";
  let currentFontId = "andika";
  let isApplyingRule = false;
  let lastIdentifiedKeydownAt = 0;
  let lastPreventedKey = null;
  let lastPreventedAt = 0;
  let shiftTapArmed = false;
  let shiftDownAt = 0;
  let toastTimer = null;
  let pillTimer = null;
  let copyTimer = null;

  // Safe localStorage helpers
  function loadStorage(key, fallback) {
    try {
      const value = window.localStorage.getItem(key);
      return value !== null ? value : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_) {
      // Ignore storage errors in restricted environments
    }
  }

  // Mode management
  function setMode(nextMode, options) {
    const opts = options || {};
    const normalized = nextMode === "EN" ? "EN" : "POJ";
    const changed = normalized !== mode;
    mode = normalized;

    htmlEl.setAttribute("data-mode", mode);
    btnModePoj.setAttribute("aria-pressed", String(mode === "POJ"));
    btnModeEn.setAttribute("aria-pressed", String(mode === "EN"));
    saveStorage(STORAGE_KEYS.mode, mode);

    if (opts.toast && (changed || opts.forceToast)) {
      showModeToast(mode === "POJ" ? "POJ · Pe̍h-ōe-jī" : "EN · English");
    }
    if (opts.refocus) {
      editor.focus();
    }
  }

  function toggleMode(options) {
    setMode(mode === "POJ" ? "EN" : "POJ", options);
  }

  function showModeToast(label) {
    modeToast.textContent = label;
    modeToast.classList.add("visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      modeToast.classList.remove("visible");
    }, 950);
  }

  function flashConversion(fromText, toText) {
    if (!fromText || fromText === toText) return;
    conversionPill.textContent = fromText + " → " + toText;
    conversionPill.classList.add("active");
    window.clearTimeout(pillTimer);
    pillTimer = window.setTimeout(function () {
      conversionPill.classList.remove("active");
    }, 1800);
  }

  // Undo-friendly text replacement before caret
  function replaceBeforeCaret(replaceLen, replacement) {
    const start = editor.selectionStart;
    const end = editor.selectionEnd;
    const from = Math.max(0, start - replaceLen);

    isApplyingRule = true;
    try {
      editor.setSelectionRange(from, end);
      let inserted = false;
      try {
        inserted = document.execCommand("insertText", false, replacement);
      } catch (_) {
        inserted = false;
      }

      if (!inserted) {
        editor.setRangeText(replacement, from, end, "end");
        editor.dispatchEvent(new Event("input", { bubbles: true }));
      }
    } finally {
      isApplyingRule = false;
    }

    updateStatsAndSave();
  }

  // Apply an IME key against the text preceding the caret
  function tryApplyImeKey(key, event) {
    const start = editor.selectionStart;
    const end = editor.selectionEnd;

    // Only apply Backspace tone-stripping rules when there is no text selection
    if ((key === "BKSP" || key === "SHIFT_BKSP") && start !== end) {
      return false;
    }

    const before = editor.value.slice(0, start);
    const res = engine.match(before, key);
    if (!res.matched) {
      return false;
    }

    event.preventDefault();
    replaceBeforeCaret(res.replaceLen, res.output);

    if (key === "BKSP" || key === "SHIFT_BKSP") {
      flashConversion(res.context + " ⌫", res.output);
    } else {
      const rawSeq = res.context + key;
      if (rawSeq !== res.output) {
        flashConversion(rawSeq, res.output);
      }
    }
    return true;
  }

  // Detect touch-primary devices (phones/tablets) so accidental soft-keyboard Shift taps never switch modes
  function isTouchPrimaryDevice() {
    if (!window.matchMedia) return false;
    return (
      window.matchMedia("(pointer: coarse)").matches &&
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    );
  }

  // Primary keyboard handler inside the single textarea
  editor.addEventListener("keydown", function (e) {
    // 1. Shift-tap detection (PC/physical pointer devices only; disabled on touch devices)
    if (e.key === "Shift") {
      if (
        !isTouchPrimaryDevice() &&
        !e.repeat &&
        !e.ctrlKey &&
        !e.altKey &&
        !e.metaKey &&
        !e.isComposing
      ) {
        shiftTapArmed = true;
        shiftDownAt = Date.now();
      } else {
        shiftTapArmed = false;
      }
      return;
    }

    // Any other key cancels a pending Shift tap (e.g. Shift+T for capital T)
    shiftTapArmed = false;

    // Record identified physical keystrokes so beforeinput never double-processes them
    if (e.key !== "Unidentified" && e.key !== "Process") {
      lastIdentifiedKeydownAt = performance.now();
    }

    // 2. Ignore EN mode, OS IME composition, or modifier shortcuts
    if (mode !== "POJ") return;
    if (e.isComposing || e.key === "Process") return;
    if (e.ctrlKey || e.altKey || e.metaKey) return;

    // 3. Handle Backspace tone-stripping rules
    if (e.key === "Backspace") {
      tryApplyImeKey(e.shiftKey ? "SHIFT_BKSP" : "BKSP", e);
      return;
    }

    // 4. Handle printable character keys
    if (e.key.length === 1) {
      if (tryApplyImeKey(e.key, e)) {
        lastPreventedKey = e.key;
        lastPreventedAt = performance.now();
      } else {
        lastPreventedKey = null;
      }
    }
  });

  editor.addEventListener("keyup", function (e) {
    if (e.key === "Shift" && shiftTapArmed) {
      shiftTapArmed = false;
      if (!isTouchPrimaryDevice() && Date.now() - shiftDownAt <= SHIFT_TAP_MAX_MS) {
        toggleMode({ toast: true });
      }
    }
  });

  // Cancel Shift-tap if focus leaves or mouse interacts while Shift is held
  function cancelShiftTap() {
    shiftTapArmed = false;
  }
  editor.addEventListener("blur", cancelShiftTap);
  window.addEventListener("blur", cancelShiftTap);
  window.addEventListener("mousedown", cancelShiftTap);

  // Mobile / virtual keyboard fallback (only when keydown did not identify the key)
  editor.addEventListener("beforeinput", function (e) {
    if (isApplyingRule || mode !== "POJ" || e.isComposing) return;
    if (e.inputType === "insertText" && typeof e.data === "string" && e.data.length === 1) {
      const now = performance.now();
      // Suppress stray synthetic beforeinput for a key already converted in keydown
      if (lastPreventedKey === e.data && now - lastPreventedAt < 80) {
        lastPreventedKey = null;
        e.preventDefault();
        return;
      }
      // Skip if desktop keydown already inspected this keystroke
      if (now - lastIdentifiedKeydownAt < 80) {
        return;
      }
      tryApplyImeKey(e.data, e);
    }
  });

  // Stats & persistence
  function updateStatsAndSave() {
    const val = editor.value;
    // Count Unicode grapheme-ish characters cleanly (code points)
    const charCount = Array.from(val).length;
    const trimmed = val.trim();
    const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;
    charCounter.textContent =
      charCount + (charCount === 1 ? " char · " : " chars · ") +
      wordCount + (wordCount === 1 ? " word" : " words");
    const isEmpty = val.length === 0;
    btnCopy.disabled = isEmpty;
    btnClear.disabled = isEmpty;
    saveStorage(STORAGE_KEYS.text, val);
  }

  editor.addEventListener("input", updateStatsAndSave);

  // Mode switch button clicks
  btnModePoj.addEventListener("click", function () {
    setMode("POJ", { toast: true, refocus: true });
  });
  btnModeEn.addEventListener("click", function () {
    setMode("EN", { toast: true, refocus: true });
  });

  // Copy button
  btnCopy.addEventListener("click", async function () {
    const text = editor.value;
    if (!text) {
      editor.focus();
      return;
    }
    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch (_) {
      copied = false;
    }
    if (!copied) {
      const prevStart = editor.selectionStart;
      const prevEnd = editor.selectionEnd;
      editor.select();
      try {
        copied = document.execCommand("copy");
      } catch (_) {
        copied = false;
      }
      editor.setSelectionRange(prevStart, prevEnd);
    }

    if (copied) {
      btnCopy.classList.add("copied");
      copyLabel.textContent = "Copied";
      window.clearTimeout(copyTimer);
      copyTimer = window.setTimeout(function () {
        btnCopy.classList.remove("copied");
        copyLabel.textContent = "Copy";
      }, 1500);
    }
    editor.focus();
  });

  // Clear button (preserves undo stack)
  btnClear.addEventListener("click", function () {
    if (!editor.value) {
      editor.focus();
      return;
    }
    isApplyingRule = true;
    try {
      editor.focus();
      editor.setSelectionRange(0, editor.value.length);
      let cleared = false;
      try {
        cleared = document.execCommand("delete");
      } catch (_) {
        cleared = false;
      }
      if (!cleared) {
        editor.value = "";
      }
    } finally {
      isApplyingRule = false;
    }
    updateStatsAndSave();
    editor.focus();
  });

  // Key reference dialog
  function openGuide() {
    guideBackdrop.hidden = false;
    window.requestAnimationFrame(function () {
      guideBackdrop.classList.add("open");
      btnGuideClose.focus();
    });
  }

  function closeGuide() {
    guideBackdrop.classList.remove("open");
    window.setTimeout(function () {
      guideBackdrop.hidden = true;
      editor.focus();
    }, 180);
  }

  btnGuide.addEventListener("click", openGuide);
  btnGuideClose.addEventListener("click", closeGuide);
  guideBackdrop.addEventListener("click", function (e) {
    if (e.target === guideBackdrop) closeGuide();
  });
  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !guideBackdrop.hidden) {
      e.preventDefault();
      closeGuide();
    }
  });

  // Font selector management
  function renderFontMenu() {
    fontMenu.innerHTML = "";
    let lastGroup = null;
    FONT_CATALOG.forEach(function (font) {
      if (font.group !== lastGroup) {
        if (lastGroup !== null) {
          const divider = document.createElement("div");
          divider.className = "font-group-divider";
          divider.setAttribute("role", "separator");
          fontMenu.appendChild(divider);
        }
        const label = document.createElement("div");
        label.className = "font-group-label";
        label.textContent = font.group;
        fontMenu.appendChild(label);
        lastGroup = font.group;
      }

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "font-option";
      btn.setAttribute("role", "option");
      btn.setAttribute("data-font-id", font.id);
      btn.setAttribute("aria-selected", String(font.id === currentFontId));

      const left = document.createElement("span");
      left.className = "font-option-left";
      left.innerHTML =
        '<svg class="font-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';

      const nameSpan = document.createElement("span");
      nameSpan.className = "font-option-name";
      nameSpan.textContent = font.name;
      left.appendChild(nameSpan);
      btn.appendChild(left);

      if (font.extend) {
        const badge = document.createElement("span");
        badge.className = "extend-badge";
        badge.textContent = "Extend";
        badge.title = "Properly renders i with tone marks + U+0323 dot below";
        btn.appendChild(badge);
      }

      btn.addEventListener("click", function () {
        applyFont(font.id, { refocus: true });
        closeFontMenu();
      });

      fontMenu.appendChild(btn);
    });
  }

  function applyFont(fontId, options) {
    const opts = options || {};
    const font =
      FONT_CATALOG.find(function (f) { return f.id === fontId; }) ||
      FONT_CATALOG[0];
    currentFontId = font.id;
    htmlEl.style.setProperty("--font-poj", font.stack);
    editor.style.fontFamily = font.stack;
    conversionPill.style.fontFamily = font.stack;
    fontLabel.textContent = font.name;
    saveStorage(STORAGE_KEYS.font, font.id);

    if (document.fonts && typeof document.fonts.load === "function") {
      document.fonts
        .load('400 20px "' + font.face + '"', "Tâi-gí ị́")
        .then(function () {
          if (currentFontId === font.id) {
            editor.style.fontFamily = "";
            void editor.offsetWidth;
            editor.style.fontFamily = font.stack;
          }
        })
        .catch(function () {});
    }

    const items = fontMenu.querySelectorAll(".font-option");
    items.forEach(function (el) {
      el.setAttribute("aria-selected", String(el.getAttribute("data-font-id") === font.id));
    });

    if (opts.refocus) {
      editor.focus();
    }
  }

  function openFontMenu() {
    fontMenu.hidden = false;
    btnFont.setAttribute("aria-expanded", "true");
    window.requestAnimationFrame(function () {
      fontMenu.classList.add("open");
      const active = fontMenu.querySelector('.font-option[aria-selected="true"]');
      if (active) active.focus();
    });
  }

  function closeFontMenu(returnFocusToBtn) {
    if (fontMenu.hidden) return;
    fontMenu.classList.remove("open");
    btnFont.setAttribute("aria-expanded", "false");
    window.setTimeout(function () {
      fontMenu.hidden = true;
      if (returnFocusToBtn) btnFont.focus();
    }, 150);
  }

  btnFont.addEventListener("click", function (e) {
    e.stopPropagation();
    if (fontMenu.hidden) {
      openFontMenu();
    } else {
      closeFontMenu();
      editor.focus();
    }
  });

  fontMenu.addEventListener("keydown", function (e) {
    const options = Array.from(fontMenu.querySelectorAll(".font-option"));
    const idx = options.indexOf(document.activeElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      options[(idx + 1) % options.length].focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      options[(idx - 1 + options.length) % options.length].focus();
    } else if (e.key === "Escape") {
      e.preventDefault();
      closeFontMenu(true);
    }
  });

  document.addEventListener("click", function (e) {
    if (!fontMenu.hidden && !fontPicker.contains(e.target)) {
      closeFontMenu();
    }
  });

  // Theme management
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  function applyTheme(theme) {
    const isDark = theme === "dark";
    htmlEl.setAttribute("data-theme", isDark ? "dark" : "light");
    btnTheme.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", isDark ? "#191715" : "#f6f4ef");
    }
    saveStorage(STORAGE_KEYS.theme, isDark ? "dark" : "light");
  }

  btnTheme.addEventListener("click", function () {
    const current = htmlEl.getAttribute("data-theme") === "dark" ? "dark" : "light";
    applyTheme(current === "dark" ? "light" : "dark");
    editor.focus();
  });

  // PWA Service Worker & Install Prompt
  const btnInstall = document.getElementById("btn-install");
  let deferredInstallPrompt = null;

  if (
    "serviceWorker" in navigator &&
    (window.location.protocol === "https:" ||
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1")
  ) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js").catch(function () {
        // Ignore registration errors in restricted contexts
      });
    });
  }

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (btnInstall) {
      btnInstall.hidden = false;
    }
  });

  if (btnInstall) {
    btnInstall.addEventListener("click", async function () {
      if (!deferredInstallPrompt) return;
      btnInstall.hidden = true;
      deferredInstallPrompt.prompt();
      try {
        await deferredInstallPrompt.userChoice;
      } catch (_) {}
      deferredInstallPrompt = null;
      editor.focus();
    });
  }

  window.addEventListener("appinstalled", function () {
    deferredInstallPrompt = null;
    if (btnInstall) {
      btnInstall.hidden = true;
    }
  });

  // Font size management
  const btnFontDec = document.getElementById("btn-font-dec");
  const btnFontReset = document.getElementById("btn-font-reset");
  const btnFontInc = document.getElementById("btn-font-inc");
  let currentFontSize = DEFAULT_FONT_SIZE;

  function applyFontSize(px, options) {
    const opts = options || {};
    const parsed = Number(px);
    const closest = FONT_SIZES.reduce(function (best, s) {
      return Math.abs(s - parsed) < Math.abs(best - parsed) ? s : best;
    }, DEFAULT_FONT_SIZE);
    currentFontSize = closest;
    htmlEl.style.setProperty("--editor-font-size", closest + "px");
    if (btnFontReset) btnFontReset.textContent = String(closest);
    if (btnFontDec) btnFontDec.disabled = closest <= FONT_SIZES[0];
    if (btnFontInc) btnFontInc.disabled = closest >= FONT_SIZES[FONT_SIZES.length - 1];
    saveStorage(STORAGE_KEYS.fontSize, String(closest));
    if (opts.refocus) editor.focus();
  }

  if (btnFontDec) {
    btnFontDec.addEventListener("click", function () {
      const idx = FONT_SIZES.indexOf(currentFontSize);
      if (idx > 0) applyFontSize(FONT_SIZES[idx - 1], { refocus: true });
    });
  }
  if (btnFontInc) {
    btnFontInc.addEventListener("click", function () {
      const idx = FONT_SIZES.indexOf(currentFontSize);
      if (idx >= 0 && idx < FONT_SIZES.length - 1) applyFontSize(FONT_SIZES[idx + 1], { refocus: true });
    });
  }
  if (btnFontReset) {
    btnFontReset.addEventListener("click", function () {
      applyFontSize(DEFAULT_FONT_SIZE, { refocus: true });
    });
  }

  // Bootstrap saved preferences
  (function init() {
    renderFontMenu();
    const savedFont = loadStorage(STORAGE_KEYS.font, "andika");
    applyFont(savedFont, { refocus: false });

    const savedSize = loadStorage(STORAGE_KEYS.fontSize, String(DEFAULT_FONT_SIZE));
    applyFontSize(savedSize, { refocus: false });

    const savedTheme = loadStorage(STORAGE_KEYS.theme, null);
    if (savedTheme === "dark" || savedTheme === "light") {
      applyTheme(savedTheme);
    } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      applyTheme("dark");
    } else {
      applyTheme("light");
    }

    const savedMode = loadStorage(STORAGE_KEYS.mode, "POJ");
    setMode(savedMode, { toast: false });

    const savedText = loadStorage(STORAGE_KEYS.text, "");
    if (savedText) {
      editor.value = savedText;
    }
    updateStatsAndSave();
    editor.focus();
  })();
})();
