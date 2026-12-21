(function () {
    "use strict";

    if (window.__XR_ROCKY_AUTO_CALL_BG__) return;
    window.__XR_ROCKY_AUTO_CALL_BG__ = true;

    var isMutatingDom = false;
    var isSpeakerOn = true;
    var isListOpen = false;
    var toastTimer = null;

    var FALLBACK_GRADIENTS = [
        "linear-gradient(145deg, #16325b 0%, #0a1428 55%, #060911 100%)",
        "linear-gradient(145deg, #12453b 0%, #081f1b 55%, #050a0a 100%)",
        "linear-gradient(145deg, #3b1d5e 0%, #190c2b 55%, #07050d 100%)",
        "linear-gradient(145deg, #4f2238 0%, #210d18 55%, #090508 100%)"
    ];

    function enforceMobileViewport() {
        var head = document.head || document.documentElement;
        if (!head) return;

        var meta = document.querySelector('meta[name="viewport"]');
        if (!meta) {
            meta = document.createElement("meta");
            meta.name = "viewport";
            head.appendChild(meta);
        }

        var targetContent = "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover";
        if (meta.getAttribute("content") !== targetContent) {
            meta.setAttribute("content", targetContent);
        }
    }

    function injectStyles() {
        if (document.getElementById("xr-rocky-call-style")) return;

        var style = document.createElement("style");
        style.id = "xr-rocky-call-style";
        style.textContent = [
            "@keyframes xrRingPulse {",
            "  0%, 100% { box-shadow: 0 0 12px rgba(24, 224, 148, 0.78), 0 0 24px rgba(0, 212, 255, 0.32); }",
            "  50% { box-shadow: 0 0 18px rgba(24, 224, 148, 0.98), 0 0 32px rgba(0, 212, 255, 0.52); }",
            "}",

            "html.xr-in-call, html.xr-in-call body {",
            "  background: radial-gradient(circle at 50% 0%, #141b2d 0%, #07090e 65%, #000000 100%) !important;",
            "  background-color: #000000 !important;",
            "  width: 100vw !important;",
            "  max-width: 100vw !important;",
            "  overflow-x: hidden !important;",
            "  margin: 0 !important;",
            "  padding: 0 !important;",
            "}",

            "html.xr-in-call [role='main'], html.xr-in-call [role='dialog'] {",
            "  width: 100vw !important;",
            "  max-width: 100vw !important;",
            "  min-width: 0 !important;",
            "  left: 0 !important;",
            "  right: 0 !important;",
            "  background-color: transparent !important;",
            "  box-sizing: border-box !important;",
            "}",

            "html.xr-in-call .xr-call-row-unwrap {",
            "  display: contents !important;",
            "}",

            /* Android Messenger ২-কলাম কল লিস্ট */
            "html.xr-in-call .xr-call-grid-active {",
            "  position: relative !important;",
            "  display: grid !important;",
            "  grid-template-columns: repeat(2, minmax(0, 1fr)) !important;",
            "  gap: 8px !important;",
            "  padding: 12px 10px 128px 10px !important;",
            "  margin: 0 auto !important;",
            "  width: 100% !important;",
            "  max-width: 100vw !important;",
            "  max-height: calc(100vh - 64px) !important;",
            "  box-sizing: border-box !important;",
            "  overflow-y: auto !important;",
            "  overflow-x: hidden !important;",
            "  -webkit-overflow-scrolling: touch !important;",
            "  scrollbar-width: none !important;",
            "}",
            "html.xr-in-call .xr-call-grid-active::-webkit-scrollbar { display: none !important; }",

            "html.xr-in-call .xr-call-grid-active.xr-single-tile {",
            "  grid-template-columns: minmax(0, 1fr) !important;",
            "}",
            "html.xr-in-call .xr-call-grid-active.xr-single-tile > .xr-call-tile {",
            "  aspect-ratio: 3 / 4 !important;",
            "  min-height: 300px !important;",
            "}",

            "html.xr-in-call .xr-call-grid-active:not(.xr-single-tile) > .xr-call-tile:last-child:nth-child(odd) {",
            "  grid-column: 1 / -1 !important;",
            "  aspect-ratio: 16 / 10 !important;",
            "}",

            "html.xr-in-call .xr-call-tile {",
            "  position: relative !important;",
            "  inset: auto !important;",
            "  transform: none !important;",
            "  aspect-ratio: 1 / 1.06 !important;",
            "  min-height: 158px !important;",
            "  width: 100% !important;",
            "  border-radius: 18px !important;",
            "  overflow: hidden !important;",
            "  background-color: #0e1422 !important;",
            "  border: 1px solid rgba(255, 255, 255, 0.16) !important;",
            "  display: flex !important;",
            "  flex-direction: column !important;",
            "  align-items: center !important;",
            "  justify-content: center !important;",
            "  box-sizing: border-box !important;",
            "  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.62) !important;",
            "}",

            "html.xr-in-call .xr-call-tile div:not(.xr-bg-wallpaper):not([role='button']) {",
            "  background-color: transparent !important;",
            "}",

            /* কলের ব্যাকগ্রাউন্ড ওয়ালপেপার (সবসময় অ্যাক্টিভ ও শার্প) */
            ".xr-bg-wallpaper {",
            "  position: absolute !important;",
            "  inset: 0 !important;",
            "  width: 100% !important;",
            "  height: 100% !important;",
            "  background-size: cover !important;",
            "  background-position: center center !important;",
            "  background-repeat: no-repeat !important;",
            "  image-rendering: -webkit-optimize-contrast !important;",
            "  filter: brightness(0.86) contrast(1.08) saturate(1.12) !important;",
            "  transform: scale(1.02) !important;",
            "  z-index: 0 !important;",
            "  pointer-events: none !important;",
            "}",
            ".xr-bg-wallpaper::after {",
            "  content: '' !important;",
            "  position: absolute !important;",
            "  inset: 0 !important;",
            "  background: radial-gradient(circle at center, rgba(0,0,0,0.06) 35%, rgba(0,0,0,0.42) 100%),",
            "              linear-gradient(to top, rgba(4,7,14,0.86) 0%, rgba(4,7,14,0.16) 48%, rgba(4,7,14,0.22) 100%) !important;",
            "}",

            "html.xr-in-call .xr-call-tile > *:not(.xr-bg-wallpaper) {",
            "  position: relative !important;",
            "  z-index: 2 !important;",
            "}",

            "html.xr-in-call .xr-call-tile video {",
            "  position: absolute !important;",
            "  inset: 0 !important;",
            "  width: 100% !important;",
            "  height: 100% !important;",
            "  object-fit: cover !important;",
            "  z-index: 1 !important;",
            "}",

            ".xr-avatar-ring {",
            "  border-radius: 50% !important;",
            "  border: 2.5px solid #18e094 !important;",
            "  background-color: #0b0e14 !important;",
            "  animation: xrRingPulse 2.8s ease-in-out infinite !important;",
            "}",

            /* কল কন্ট্রোল বার + পাশেই স্পিকার ও লিস্ট বাটন */
            "html.xr-in-call .xr-call-controls-bar {",
            "  max-width: calc(100vw - 16px) !important;",
            "  border-radius: 28px !important;",
            "  backdrop-filter: blur(12px) !important;",
            "  -webkit-backdrop-filter: blur(12px) !important;",
            "  z-index: 60 !important;",
            "}",

            "#xr-call-extra-bar {",
            "  position: fixed !important;",
            "  left: 50% !important;",
            "  bottom: 84px !important;",
            "  transform: translateX(-50%) !important;",
            "  display: flex !important;",
            "  align-items: center !important;",
            "  gap: 8px !important;",
            "  padding: 6px 10px !important;",
            "  border-radius: 999px !important;",
            "  background: rgba(16, 22, 36, 0.88) !important;",
            "  border: 1px solid rgba(255, 255, 255, 0.16) !important;",
            "  backdrop-filter: blur(14px) !important;",
            "  z-index: 99998 !important;",
            "}",
            "html.xr-in-call .xr-controls-docked #xr-call-extra-bar,",
            "#xr-call-extra-bar.xr-docked {",
            "  bottom: auto !important;",
            "  top: auto !important;",
            "  transform: none !important;",
            "  position: relative !important;",
            "  left: auto !important;",
            "}",
            ".xr-extra-btn {",
            "  border: none !important;",
            "  border-radius: 999px !important;",
            "  padding: 7px 12px !important;",
            "  font-size: 12.5px !important;",
            "  font-weight: 600 !important;",
            "  color: #fff !important;",
            "  background: rgba(255,255,255,0.12) !important;",
            "  cursor: pointer !important;",
            "}",
            ".xr-extra-btn.xr-active {",
            "  background: #ffffff !important;",
            "  color: #0b0f19 !important;",
            "}",

            "#xr-call-list-modal {",
            "  position: fixed !important;",
            "  inset: 0 !important;",
            "  background: rgba(0, 0, 0, 0.65) !important;",
            "  backdrop-filter: blur(4px) !important;",
            "  z-index: 99999 !important;",
            "  display: flex !important;",
            "  align-items: flex-end !important;",
            "}",
            "#xr-call-list-sheet {",
            "  width: 100% !important;",
            "  max-height: 72vh !important;",
            "  background: #141824 !important;",
            "  border-top-left-radius: 22px !important;",
            "  border-top-right-radius: 22px !important;",
            "  padding: 14px 16px 24px 16px !important;",
            "  color: #fff !important;",
            "  display: flex !important;",
            "  flex-direction: column !important;",
            "}",
            ".xr-sheet-header { display: flex; justify-content: space-between; align-items: center; padding-bottom: 10px; border-bottom: 1px solid rgba(255,255,255,0.1); }",
            ".xr-sheet-list { overflow-y: auto; margin-top: 10px; display: flex; flex-direction: column; gap: 8px; }",
            ".xr-sheet-item { display: flex; align-items: center; gap: 12px; padding: 10px 12px; border-radius: 14px; background: rgba(255,255,255,0.06); }",
            ".xr-sheet-avatar { width: 44px; height: 44px; border-radius: 50%; object-fit: cover; border: 2px solid #18e094; }",

            "#xr-call-toast {",
            "  position: fixed !important;",
            "  top: 60px !important;",
            "  left: 50% !important;",
            "  transform: translateX(-50%) !important;",
            "  padding: 8px 16px !important;",
            "  border-radius: 999px !important;",
            "  background: rgba(15, 22, 36, 0.94) !important;",
            "  border: 1px solid rgba(24, 224, 148, 0.5) !important;",
            "  color: #fff !important;",
            "  font-size: 13px !important;",
            "  font-weight: 600 !important;",
            "  z-index: 100000 !important;",
            "  pointer-events: none !important;",
            "}"
        ].join("\n");
        (document.head || document.documentElement).appendChild(style);
    }

    function showToast(msg) {
        var old = document.getElementById("xr-call-toast");
        if (old) old.remove();
        var toast = document.createElement("div");
        toast.id = "xr-call-toast";
        toast.textContent = msg;
        (document.body || document.documentElement).appendChild(toast);
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
            var el = document.getElementById("xr-call-toast");
            if (el) el.remove();
        }, 1800);
    }

    function isCallScreenActive() {
        var href = (window.location.href || "").toLowerCase();
        if (href.indexOf("/groupcall") !== -1 || href.indexOf("/videocall") !== -1 || href.indexOf("call_id=") !== -1) {
            return true;
        }
        var el = document.querySelector(
            '[aria-label*="Leave call" i], [aria-label*="End call" i], [aria-label*="Hang up" i], [aria-label*="Call controls" i], [aria-label*="কল শেষ" i], [aria-label*="কল কাটুন" i]'
        );
        return !!el;
    }

    function findCallRoot() {
        var callControl = document.querySelector(
            '[aria-label*="Leave call" i], [aria-label*="End call" i], [aria-label*="Hang up" i], [aria-label*="Call controls" i], [aria-label*="কল শেষ" i], [aria-label*="কল কাটুন" i]'
        );
        if (callControl) {
            return callControl.closest('[role="dialog"]') || callControl.closest('[role="main"]') || document.body;
        }
        return document.querySelector('[role="dialog"]') || document.querySelector('[role="main"]') || document.body;
    }

    function applyAudioRouting() {
        var mediaEls = document.querySelectorAll("audio, video");
        var targetVol = isSpeakerOn ? 1.0 : 0.28;
        for (var i = 0; i < mediaEls.length; i++) {
            try {
                if (!mediaEls[i].muted) mediaEls[i].volume = targetVol;
            } catch (e) {}
        }
        try {
            if (window.Android && typeof window.Android.setSpeakerphoneOn === "function") {
                window.Android.setSpeakerphoneOn(isSpeakerOn);
            }
        } catch (e) {}
    }

    function isValidProfileImg(img) {
        if (!img || !img.src) return false;
        var src = img.src;
        if (src.indexOf("data:image/svg") !== -1 || src.indexOf("emoji") !== -1) return false;
        var rect = img.getBoundingClientRect();
        if ((rect.width > 0 && rect.width < 24) || (rect.height > 0 && rect.height < 24)) {
            if (src.indexOf("fbcdn") === -1) return false;
        }
        return true;
    }

    function extractImageUrl(tile) {
        var imgs = tile.querySelectorAll("img");
        for (var i = 0; i < imgs.length; i++) {
            if (isValidProfileImg(imgs[i])) {
                imgs[i].decoding = "sync";
                return imgs[i].src;
            }
        }
        var svgImgs = tile.querySelectorAll("image");
        for (var j = 0; j < svgImgs.length; j++) {
            var href = svgImgs[j].getAttribute("xlink:href") || svgImgs[j].getAttribute("href");
            if (href && href.indexOf("emoji") === -1) return href;
        }
        return null;
    }

    function findDirectWallpaperChild(tile) {
        for (var i = 0; i < tile.children.length; i++) {
            if (tile.children[i].classList && tile.children[i].classList.contains("xr-bg-wallpaper")) {
                return tile.children[i];
            }
        }
        return null;
    }

    function applyTileDecoration(tile, idx) {
        tile.classList.add("xr-call-tile");
        var bgDiv = findDirectWallpaperChild(tile);
        if (!bgDiv) {
            bgDiv = document.createElement("div");
            bgDiv.className = "xr-bg-wallpaper";
            tile.insertBefore(bgDiv, tile.firstChild);
        }

        var bgUrl = extractImageUrl(tile);
        if (bgUrl) {
            var expectedBg = 'url("' + bgUrl + '")';
            if (bgDiv.style.backgroundImage !== expectedBg) {
                bgDiv.style.background = "";
                bgDiv.style.backgroundImage = expectedBg;
            }
        } else {
            var fallback = FALLBACK_GRADIENTS[idx % FALLBACK_GRADIENTS.length];
            bgDiv.style.backgroundImage = "none";
            bgDiv.style.background = fallback;
        }

        var imgs = tile.querySelectorAll("img");
        for (var i = 0; i < imgs.length; i++) {
            if (isValidProfileImg(imgs[i])) imgs[i].classList.add("xr-avatar-ring");
        }
    }

    function renderCallListModal() {
        var existing = document.getElementById("xr-call-list-modal");
        if (!isListOpen) {
            if (existing) existing.remove();
            return;
        }
        var tiles = document.querySelectorAll(".xr-call-tile");
        if (!existing) {
            existing = document.createElement("div");
            existing.id = "xr-call-list-modal";
            existing.addEventListener("click", function (e) {
                if (e.target === existing) {
                    isListOpen = false;
                    renderCallListModal();
                }
            });
            document.body.appendChild(existing);
        }

        var rows = "";
        for (var i = 0; i < tiles.length; i++) {
            var name = (tiles[i].getAttribute("aria-label") || ("Member " + (i + 1))).trim();
            var url = extractImageUrl(tiles[i]);
            rows += '<div class="xr-sheet-item">' +
                (url ? '<img class="xr-sheet-avatar" src="' + url + '" alt="">' : '<div class="xr-sheet-avatar"></div>') +
                '<div><div style="font-weight:600;">' + name.replace(/</g, "&lt;") + '</div><div style="font-size:12px;color:#18e094;">In Call</div></div>' +
            '</div>';
        }

        existing.innerHTML =
            '<div id="xr-call-list-sheet">' +
                '<div class="xr-sheet-header">' +
                    '<div style="font-weight:700;">Call Participants (' + tiles.length + ')</div>' +
                    '<button id="xr-close-list-btn" style="border:none;border-radius:50%;width:32px;height:32px;background:rgba(255,255,255,0.12);color:#fff;">✕</button>' +
                '</div>' +
                '<div class="xr-sheet-list">' + (rows || '<div style="text-align:center;color:#9aa4bf;padding:12px;">Connecting...</div>') + '</div>' +
            '</div>';

        var closeBtn = document.getElementById("xr-close-list-btn");
        if (closeBtn) {
            closeBtn.onclick = function () {
                isListOpen = false;
                renderCallListModal();
            };
        }
    }

    function placeExtraBarNearControls(callRoot) {
        var bar = document.getElementById("xr-call-extra-bar");
        if (!document.documentElement.classList.contains("xr-in-call")) {
            if (bar) bar.remove();
            isListOpen = false;
            renderCallListModal();
            return;
        }

        if (!bar) {
            bar = document.createElement("div");
            bar.id = "xr-call-extra-bar";

            var spk = document.createElement("button");
            spk.id = "xr-btn-speaker";
            spk.type = "button";
            spk.className = "xr-extra-btn";
            spk.onclick = function () {
                isSpeakerOn = !isSpeakerOn;
                applyAudioRouting();
                placeExtraBarNearControls(callRoot);
                showToast(isSpeakerOn ? "Speaker ON" : "Earpiece Mode");
            };

            var lst = document.createElement("button");
            lst.id = "xr-btn-list";
            lst.type = "button";
            lst.className = "xr-extra-btn";
            lst.onclick = function () {
                isListOpen = !isListOpen;
                renderCallListModal();
            };

            bar.appendChild(spk);
            bar.appendChild(lst);
        }

        var toolbar = callRoot && callRoot.querySelector('[role="toolbar"], [aria-label*="Call controls" i]');
        if (toolbar && toolbar.parentElement) {
            toolbar.classList.add("xr-call-controls-bar");
            toolbar.parentElement.classList.add("xr-controls-docked");
            bar.classList.add("xr-docked");
            if (bar.nextSibling !== toolbar) {
                toolbar.parentElement.insertBefore(bar, toolbar);
            }
        } else {
            bar.classList.remove("xr-docked");
            if (bar.parentElement !== document.body) {
                document.body.appendChild(bar);
            }
        }

        var spkBtn = document.getElementById("xr-btn-speaker");
        if (spkBtn) {
            spkBtn.textContent = isSpeakerOn ? "🔊 Speaker" : "🔈 Earpiece";
            spkBtn.classList.toggle("xr-active", isSpeakerOn);
        }

        var lstBtn = document.getElementById("xr-btn-list");
        if (lstBtn) {
            var count = document.querySelectorAll(".xr-call-tile").length;
            lstBtn.textContent = "👥 List (" + count + ")";
        }
    }

    function enhanceCallLayout() {
        if (isMutatingDom) return;
        isMutatingDom = true;

        try {
            enforceMobileViewport();
            injectStyles();

            var active = isCallScreenActive();
            document.documentElement.classList.toggle("xr-in-call", active);
            if (!active) {
                placeExtraBarNearControls(null);
                return;
            }

            applyAudioRouting();
            var callRoot = findCallRoot();
            if (!callRoot) return;

            var mediaEls = callRoot.querySelectorAll('img[src*="fbcdn"], img[alt], video, svg image');
            var parentMap = new Map();

            for (var i = 0; i < mediaEls.length; i++) {
                var el = mediaEls[i];
                if (el.closest("#xr-call-extra-bar, #xr-call-list-modal, [role='toolbar'], [aria-label*='Call controls' i]")) continue;
                if (el.tagName === "IMG" && !isValidProfileImg(el)) continue;

                var rect = el.getBoundingClientRect();
                if (rect.width < 26 || rect.height < 26) continue;

                var tile = el.closest('[data-xr-tile="1"]') || el.parentElement;
                var hops = 0;
                while (tile && tile !== callRoot && hops < 6) {
                    var r = tile.getBoundingClientRect();
                    if (r.width >= 80 && r.height >= 80) break;
                    tile = tile.parentElement;
                    hops++;
                }
                if (!tile || !tile.parentElement || tile === callRoot) continue;

                tile.setAttribute("data-xr-tile", "1");
                if (!parentMap.has(tile.parentElement)) parentMap.set(tile.parentElement, new Set());
                parentMap.get(tile.parentElement).add(tile);
            }

            parentMap.forEach(function (tilesSet, gridParent) {
                if (tilesSet.size < 1) return;
                gridParent.classList.add("xr-call-grid-active");
                gridParent.classList.toggle("xr-single-tile", tilesSet.size === 1);
                var idx = 0;
                tilesSet.forEach(function (tile) {
                    applyTileDecoration(tile, idx++);
                });
            });

            placeExtraBarNearControls(callRoot);
            if (isListOpen) renderCallListModal();
        } catch (err) {
        } finally {
            setTimeout(function () {
                isMutatingDom = false;
            }, 60);
        }
    }

    var observerTimer = null;
    var observer = new MutationObserver(function () {
        if (isMutatingDom || observerTimer) return;
        observerTimer = setTimeout(function () {
            observerTimer = null;
            enhanceCallLayout();
        }, 180);
    });

    if (document.documentElement) {
        observer.observe(document.documentElement, { childList: true, subtree: true });
    }

    window.addEventListener("resize", enhanceCallLayout);
    setInterval(enhanceCallLayout, 900);
    enhanceCallLayout();
})();
