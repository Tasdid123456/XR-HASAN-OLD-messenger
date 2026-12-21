(function () {
    "use strict";

    if (window.__XR_ROCKY_AUTO_CALL_BG__) return;
    window.__XR_ROCKY_AUTO_CALL_BG__ = true;

    var isMutatingDom = false;
    var isSpeakerOn = true;
    var toastTimer = null;
    var wallpaperCache = new WeakMap();

    var FALLBACK_GRADIENTS = [
        "linear-gradient(145deg, #16325b 0%, #091224 100%)",
        "linear-gradient(145deg, #12453b 0%, #071916 100%)",
        "linear-gradient(145deg, #3b1d5e 0%, #150924 100%)",
        "linear-gradient(145deg, #4f2238 0%, #1c0a13 100%)"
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

        var target = "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover";
        if (meta.getAttribute("content") !== target) {
            meta.setAttribute("content", target);
        }
    }

    function injectStyles() {
        if (document.getElementById("xr-rocky-call-style")) return;

        var style = document.createElement("style");
        style.id = "xr-rocky-call-style";
        style.textContent = [
            "@keyframes xrRingPulse {",
            "  0%, 100% { box-shadow: 0 0 0 2px rgba(24, 224, 148, 0.85), 0 0 16px rgba(24, 224, 148, 0.55); }",
            "  50% { box-shadow: 0 0 0 3px rgba(0, 229, 255, 0.95), 0 0 24px rgba(24, 224, 148, 0.8); }",
            "}",

            "html.xr-in-call, html.xr-in-call body {",
            "  background: #05070c !important;",
            "  width: 100vw !important;",
            "  max-width: 100vw !important;",
            "  min-width: 0 !important;",
            "  overflow-x: hidden !important;",
            "  margin: 0 !important;",
            "  padding: 0 !important;",
            "  zoom: 1 !important;",
            "}",

            "html.xr-in-call [role='main'],",
            "html.xr-in-call [role='dialog'] {",
            "  position: relative !important;",
            "  width: 100vw !important;",
            "  max-width: 100vw !important;",
            "  min-width: 0 !important;",
            "  left: 0 !important;",
            "  right: 0 !important;",
            "  margin: 0 !important;",
            "  transform: none !important;",
            "  background: transparent !important;",
            "  box-sizing: border-box !important;",
            "}",

            "html.xr-in-call .xr-call-row-unwrap {",
            "  display: contents !important;",
            "  position: static !important;",
            "  transform: none !important;",
            "}",

            /* নেস্টেড গ্রিড প্রতিরোধ: শুধু বাইরের গ্রিড কন্টেইনারই গ্রিড হবে */
            "html.xr-in-call .xr-call-grid-active:not(.xr-call-tile):not(.xr-call-tile *) {",
            "  position: relative !important;",
            "  inset: auto !important;",
            "  transform: none !important;",
            "  display: grid !important;",
            "  grid-template-columns: repeat(2, minmax(0, 1fr)) !important;",
            "  gap: 8px !important;",
            "  padding: 56px 8px 136px 8px !important;",
            "  margin: 0 auto !important;",
            "  width: 100% !important;",
            "  max-width: 100vw !important;",
            "  min-height: 100dvh !important;",
            "  box-sizing: border-box !important;",
            "  align-content: start !important;",
            "  overflow-y: auto !important;",
            "  overflow-x: hidden !important;",
            "  -webkit-overflow-scrolling: touch !important;",
            "}",

            "html.xr-in-call .xr-call-grid-active.xr-single-tile {",
            "  grid-template-columns: minmax(0, 1fr) !important;",
            "}",

            "html.xr-in-call .xr-call-grid-active:not(.xr-single-tile) > .xr-call-tile:last-child:nth-child(odd) {",
            "  grid-column: 1 / -1 !important;",
            "  aspect-ratio: 16 / 10 !important;",
            "}",

            "html.xr-in-call .xr-call-tile {",
            "  position: relative !important;",
            "  inset: auto !important;",
            "  transform: none !important;",
            "  float: none !important;",
            "  flex: none !important;",
            "  width: 100% !important;",
            "  min-width: 0 !important;",
            "  aspect-ratio: 1 / 1.06 !important;",
            "  min-height: 164px !important;",
            "  border-radius: 16px !important;",
            "  overflow: hidden !important;",
            "  background-color: #0d121d !important;",
            "  border: 1px solid rgba(255, 255, 255, 0.16) !important;",
            "  display: flex !important;",
            "  flex-direction: column !important;",
            "  align-items: center !important;",
            "  justify-content: center !important;",
            "  box-sizing: border-box !important;",
            "}",

            /* কার্ডের ভেতরের সাব-র‍্যাপারগুলো গ্রিড/ওভারল্যাপ তৈরি করা থেকে বিরত রাখা */
            "html.xr-in-call .xr-call-tile .xr-call-grid-active {",
            "  display: flex !important;",
            "  padding: 0 !important;",
            "  margin: 0 !important;",
            "  min-height: 0 !important;",
            "  grid-template-columns: none !important;",
            "}",

            "html.xr-in-call .xr-call-tile svg.xr-placeholder-silhouette {",
            "  display: none !important;",
            "}",

            ".xr-bg-wallpaper {",
            "  position: absolute !important;",
            "  inset: 0 !important;",
            "  width: 100% !important;",
            "  height: 100% !important;",
            "  background-size: cover !important;",
            "  background-position: center center !important;",
            "  background-repeat: no-repeat !important;",
            "  image-rendering: -webkit-optimize-contrast !important;",
            "  filter: brightness(0.92) contrast(1.06) saturate(1.1) !important;",
            "  z-index: 0 !important;",
            "  pointer-events: none !important;",
            "}",

            ".xr-bg-wallpaper::after {",
            "  content: '' !important;",
            "  position: absolute !important;",
            "  inset: 0 !important;",
            "  background: linear-gradient(to top, rgba(3, 6, 12, 0.85) 0%, rgba(3, 6, 12, 0.14) 48%, rgba(3, 6, 12, 0.2) 100%) !important;",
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
            "  background-color: #090d16 !important;",
            "  animation: xrRingPulse 2.6s ease-in-out infinite !important;",
            "}",

            "#xr-participants-badge {",
            "  position: fixed !important;",
            "  top: 12px !important;",
            "  left: 12px !important;",
            "  z-index: 99997 !important;",
            "  padding: 6px 12px !important;",
            "  border-radius: 10px !important;",
            "  background: rgba(12, 16, 26, 0.88) !important;",
            "  border: 1px solid rgba(255, 255, 255, 0.16) !important;",
            "  color: #ffffff !important;",
            "  font-family: system-ui, -apple-system, sans-serif !important;",
            "  font-size: 12.5px !important;",
            "  font-weight: 700 !important;",
            "  pointer-events: none !important;",
            "}",

            "#xr-speaker-dock {",
            "  position: fixed !important;",
            "  left: 50% !important;",
            "  bottom: 84px !important;",
            "  transform: translateX(-50%) !important;",
            "  z-index: 99998 !important;",
            "}",

            "#xr-speaker-btn {",
            "  display: inline-flex !important;",
            "  align-items: center !important;",
            "  gap: 7px !important;",
            "  padding: 9px 16px !important;",
            "  border-radius: 999px !important;",
            "  border: 1px solid rgba(255, 255, 255, 0.22) !important;",
            "  background: rgba(16, 22, 36, 0.92) !important;",
            "  color: #ffffff !important;",
            "  font-family: system-ui, -apple-system, sans-serif !important;",
            "  font-size: 13px !important;",
            "  font-weight: 700 !important;",
            "  cursor: pointer !important;",
            "}",

            "#xr-speaker-btn.is-on {",
            "  background: #18e094 !important;",
            "  color: #06110c !important;",
            "  border-color: transparent !important;",
            "}",

            "#xr-call-toast {",
            "  position: fixed !important;",
            "  top: 56px !important;",
            "  left: 50% !important;",
            "  transform: translateX(-50%) !important;",
            "  z-index: 100000 !important;",
            "  padding: 7px 14px !important;",
            "  border-radius: 999px !important;",
            "  background: rgba(10, 14, 24, 0.94) !important;",
            "  border: 1px solid rgba(24, 224, 148, 0.5) !important;",
            "  color: #fff !important;",
            "  font-family: system-ui, -apple-system, sans-serif !important;",
            "  font-size: 12.5px !important;",
            "  font-weight: 600 !important;",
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
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
            var el = document.getElementById("xr-call-toast");
            if (el) el.remove();
        }, 1800);
    }

    function applyAudioRouting() {
        var targetVol = isSpeakerOn ? 1.0 : 0.25;
        document.querySelectorAll("audio, video").forEach(function (el) {
            try {
                if (!el.muted) el.volume = targetVol;
            } catch (e) {}
        });

        try {
            if (window.Android && typeof window.Android.setSpeakerphoneOn === "function") {
                window.Android.setSpeakerphoneOn(isSpeakerOn);
            } else if (window.AndroidInterface && typeof window.AndroidInterface.setSpeakerphoneOn === "function") {
                window.AndroidInterface.setSpeakerphoneOn(isSpeakerOn);
            }
        } catch (e) {}
    }

    function syncSpeakerUI() {
        var dock = document.getElementById("xr-speaker-dock");
        if (!document.documentElement.classList.contains("xr-in-call")) {
            if (dock) dock.remove();
            return;
        }
        if (!dock) {
            dock = document.createElement("div");
            dock.id = "xr-speaker-dock";

            var btn = document.createElement("button");
            btn.id = "xr-speaker-btn";
            btn.type = "button";
            btn.addEventListener("click", function () {
                isSpeakerOn = !isSpeakerOn;
                applyAudioRouting();
                syncSpeakerUI();
                showToast(isSpeakerOn ? "Speaker ON" : "Earpiece Mode");
            });

            dock.appendChild(btn);
            (document.body || document.documentElement).appendChild(dock);
        }
        var btn = document.getElementById("xr-speaker-btn");
        if (btn) {
            btn.textContent = isSpeakerOn ? "🔊 Speaker ON" : "🔈 Earpiece";
            btn.classList.toggle("is-on", isSpeakerOn);
        }
    }

    function syncParticipantsBadge(count) {
        var badge = document.getElementById("xr-participants-badge");
        if (!document.documentElement.classList.contains("xr-in-call")) {
            if (badge) badge.remove();
            return;
        }
        if (!badge) {
            badge = document.createElement("div");
            badge.id = "xr-participants-badge";
            (document.body || document.documentElement).appendChild(badge);
        }
        badge.textContent = count > 0 ? (count + " participants") : "Group Call";
    }

    function isCallScreenActive() {
        var href = (window.location.href || "").toLowerCase();
        if (href.indexOf("/groupcall") !== -1 || href.indexOf("/videocall") !== -1 || href.indexOf("call_id=") !== -1) {
            return true;
        }
        var selectors = [
            '[aria-label*="Leave call" i]', '[aria-label*="End call" i]', '[aria-label*="Hang up" i]',
            '[aria-label*="Call controls" i]', '[aria-label*="Mute microphone" i]', '[aria-label*="Turn off video" i]',
            '[aria-label*="কল শেষ" i]', '[aria-label*="কল কাটুন" i]', '[aria-label*="মাইক্রোফোন" i]'
        ];
        for (var i = 0; i < selectors.length; i++) {
            var el = document.querySelector(selectors[i]);
            if (el) {
                var lbl = (el.getAttribute("aria-label") || "").toLowerCase();
                if (lbl.indexOf("start") === -1 && lbl.indexOf("শুরু") === -1) return true;
            }
        }
        return false;
    }

    function findCallRoot() {
        var ctrl = document.querySelector(
            '[aria-label*="Leave call" i], [aria-label*="End call" i], [aria-label*="Hang up" i], [aria-label*="Call controls" i], [aria-label*="কল শেষ" i], [aria-label*="কল কাটুন" i]'
        );
        if (ctrl) {
            return ctrl.closest('[role="dialog"]') || ctrl.closest('[role="main"]') || document.body;
        }
        return document.querySelector('[role="main"]') || document.body;
    }

    function pickBestImgUrl(img) {
        if (!img) return null;
        if (img.srcset) {
            var parts = img.srcset.split(",").map(function (s) { return s.trim().split(/\s+/); });
            parts.sort(function (a, b) {
                var wa = parseInt((a[1] || "0").replace(/\D/g, ""), 10) || 0;
                var wb = parseInt((b[1] || "0").replace(/\D/g, ""), 10) || 0;
                return wb - wa;
            });
            if (parts[0] && parts[0][0]) return parts[0][0];
        }
        return img.currentSrc || img.src || null;
    }

    function isValidProfileImg(img) {
        if (!img || !img.src) return false;
        if (img.src.indexOf("data:image/svg") !== -1 || img.src.indexOf("emoji") !== -1) return false;
        var rect = img.getBoundingClientRect();
        if ((rect.width > 0 && rect.width < 24) || (rect.height > 0 && rect.height < 24)) {
            if (img.src.indexOf("fbcdn") === -1) return false;
        }
        return true;
    }

    function extractImageUrl(tile) {
        var imgs = tile.querySelectorAll("img");
        var bestUrl = null;
        var bestArea = -1;
        for (var i = 0; i < imgs.length; i++) {
            if (!isValidProfileImg(imgs[i])) continue;
            var rect = imgs[i].getBoundingClientRect();
            var area = (imgs[i].naturalWidth || rect.width || 1) * (imgs[i].naturalHeight || rect.height || 1);
            if (area >= bestArea) {
                bestArea = area;
                bestUrl = pickBestImgUrl(imgs[i]);
            }
        }
        if (bestUrl) return bestUrl;

        var svgImg = tile.querySelector("svg image");
        if (svgImg) {
            var href = svgImg.getAttribute("xlink:href") || svgImg.getAttribute("href");
            if (href && href.indexOf("emoji") === -1) return href;
        }
        return null;
    }

    function isIgnoredElement(el) {
        if (!el) return true;
        return !!el.closest(
            '#xr-speaker-dock, #xr-participants-badge, #xr-call-toast, header, nav, [role="navigation"], [role="toolbar"], [aria-label*="Call controls" i], [contenteditable="true"]'
        );
    }

    function markPlaceholderSilhouettes(tile) {
        tile.querySelectorAll("svg").forEach(function (svg) {
            if (svg.classList.contains("xr-avatar-ring")) return;
            if (!svg.querySelector("image")) {
                svg.classList.add("xr-placeholder-silhouette");
            }
        });
    }

    function applyTileDecoration(tile, idx) {
        tile.classList.add("xr-call-tile");
        tile.setAttribute("data-xr-locked", "1");
        markPlaceholderSilhouettes(tile);

        var bgDiv = Array.prototype.find.call(tile.children, function (c) {
            return c.classList && c.classList.contains("xr-bg-wallpaper");
        });
        if (!bgDiv) {
            bgDiv = document.createElement("div");
            bgDiv.className = "xr-bg-wallpaper";
            tile.insertBefore(bgDiv, tile.firstChild);
        }

        var url = extractImageUrl(tile);
        if (url && wallpaperCache.get(bgDiv) !== url) {
            wallpaperCache.set(bgDiv, url);
            bgDiv.style.backgroundImage = 'url("' + url + '")';
        } else if (!url && !bgDiv.style.backgroundImage) {
            bgDiv.style.background = FALLBACK_GRADIENTS[idx % FALLBACK_GRADIENTS.length];
        }

        tile.querySelectorAll("img").forEach(function (img) {
            if (isValidProfileImg(img)) img.classList.add("xr-avatar-ring");
        });
    }

    /* ভেতরে অন্য কোনো locked tile থাকলে ওই নোডকে কার্ড হিসেবে ধরা হবে না */
    function findParticipantTile(mediaEl, callRoot) {
        var lockedAncestor = mediaEl.closest('[data-xr-locked="1"]');
        if (lockedAncestor) return lockedAncestor;

        var candidate = null;
        var current = mediaEl.parentElement;

        for (var step = 0; step < 7 && current && current !== callRoot; step++) {
            if (isIgnoredElement(current)) break;
            if (current.querySelector('[data-xr-locked="1"]')) break;

            var rect = current.getBoundingClientRect();
            if (rect.width >= 75 && rect.height >= 75) {
                var validImgs = Array.prototype.filter.call(current.querySelectorAll("img"), isValidProfileImg).length;
                var videos = current.querySelectorAll("video").length;
                if (validImgs > 1 || videos > 1) break;
                candidate = current;
            }
            current = current.parentElement;
        }
        return candidate;
    }

    function enhanceCallLayout() {
        if (isMutatingDom) return;
        isMutatingDom = true;

        try {
            enforceMobileViewport();
            injectStyles();

            if (!isCallScreenActive()) {
                document.documentElement.classList.remove("xr-in-call");
                syncSpeakerUI();
                syncParticipantsBadge(0);
                return;
            }

            document.documentElement.classList.add("xr-in-call");
            applyAudioRouting();

            var callRoot = findCallRoot();
            if (!callRoot) return;

            var mediaEls = callRoot.querySelectorAll('img[src*="fbcdn"], img[alt], video, svg image, svg');
            var parentMap = new Map();
            var allTiles = new Set();

            for (var i = 0; i < mediaEls.length; i++) {
                var el = mediaEls[i];
                if (isIgnoredElement(el)) continue;

                var targetEl = el.tagName.toLowerCase() === "image" ? (el.closest("svg") || el) : el;
                if (targetEl.tagName.toLowerCase() === "img" && !isValidProfileImg(targetEl)) continue;

                var rect = targetEl.getBoundingClientRect();
                if (rect.width < 28 || rect.height < 28) continue;

                var tile = findParticipantTile(targetEl, callRoot);
                if (tile && tile.parentElement && !isIgnoredElement(tile)) {
                    var parent = tile.parentElement;
                    if (!parentMap.has(parent)) parentMap.set(parent, new Set());
                    parentMap.get(parent).add(tile);
                    allTiles.add(tile);
                }
            }

            /* সবচেয়ে বড় টাইল-সংখ্যাওয়ালা প্যারেন্টকেই মূল গ্রিড হিসেবে বেছে নেওয়া */
            var bestGrid = null;
            var bestTiles = null;

            parentMap.forEach(function (tilesSet, parent) {
                if (parent.closest('[data-xr-locked="1"]')) return;
                if (!bestTiles || tilesSet.size > bestTiles.size) {
                    bestGrid = parent;
                    bestTiles = tilesSet;
                }
            });

            callRoot.querySelectorAll(".xr-call-grid-active").forEach(function (g) {
                if (g !== bestGrid) g.classList.remove("xr-call-grid-active", "xr-single-tile");
            });

            if (bestGrid && bestTiles && bestTiles.size >= 1) {
                bestGrid.classList.add("xr-call-grid-active");
                bestGrid.classList.toggle("xr-single-tile", bestTiles.size === 1);

                var idx = 0;
                bestTiles.forEach(function (tile) {
                    applyTileDecoration(tile, idx++);
                });
            }

            syncParticipantsBadge(allTiles.size);
            syncSpeakerUI();
        } catch (e) {
            // কল স্ক্রিন ক্র্যাশ না করার জন্য নীরব ফলব্যাক
        } finally {
            setTimeout(function () {
                isMutatingDom = false;
            }, 60);
        }
    }

    var timer = null;
    var observer = new MutationObserver(function () {
        if (isMutatingDom || timer) return;
        timer = setTimeout(function () {
            timer = null;
            enhanceCallLayout();
        }, 160);
    });

    if (document.documentElement) {
        observer.observe(document.documentElement, { childList: true, subtree: true });
    }

    window.addEventListener("resize", enhanceCallLayout);
    setInterval(enhanceCallLayout, 900);
    enhanceCallLayout();
})();
