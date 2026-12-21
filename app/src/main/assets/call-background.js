(function () {
    "use strict";

    if (window.__XR_ROCKY_AUTO_CALL_BG__) return;
    window.__XR_ROCKY_AUTO_CALL_BG__ = true;

    var isMutatingDom = false;
    var isSpeakerOn = true;
    var toastTimer = null;
    var wallpaperCache = new WeakMap();

    // ১. Desktop Site অন থাকলেও মোবাইল ভিউপোর্ট ও স্কেল লক করা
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

    // ২. ২-কলাম Android কল গ্রিড, ক্লিয়ার ব্যাকগ্রাউন্ড, টপ ব্যাজ ও Speaker বাটন CSS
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
            "  -webkit-text-size-adjust: 100% !important;",
            "}",

            /* Desktop Site-এর চওড়া ডায়ালগ/মেইন র‍্যাপার ভেঙে মোবাইল ফিট করা */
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

            /* পিসির আলাদা রো ভেঙে এক গ্রিডে আনা */
            "html.xr-in-call .xr-call-row-unwrap {",
            "  display: contents !important;",
            "  position: static !important;",
            "  transform: none !important;",
            "}",

            /* ছবির মতো ঠিক ২-কলাম মোবাইল কল গ্রিড */
            "html.xr-in-call .xr-call-grid-active {",
            "  position: relative !important;",
            "  inset: auto !important;",
            "  transform: none !important;",
            "  display: grid !important;",
            "  grid-template-columns: repeat(2, minmax(0, 1fr)) !important;",
            "  gap: 6px !important;",
            "  padding: 54px 6px 132px 6px !important;",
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

            /* প্রতিটি মেম্বারের কার্ড */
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
            "  border-radius: 14px !important;",
            "  overflow: hidden !important;",
            "  background-color: #0d121d !important;",
            "  border: 1px solid rgba(255, 255, 255, 0.16) !important;",
            "  display: flex !important;",
            "  flex-direction: column !important;",
            "  align-items: center !important;",
            "  justify-content: center !important;",
            "  box-sizing: border-box !important;",
            "}",

            /* হাই-ক্লিয়ারিটি ব্যাকগ্রাউন্ড ওয়ালপেপার (অতিরিক্ত ব্লার/ঘোলাটে ভাব ছাড়া) */
            ".xr-bg-wallpaper {",
            "  position: absolute !important;",
            "  inset: 0 !important;",
            "  width: 100% !important;",
            "  height: 100% !important;",
            "  background-size: cover !important;",
            "  background-position: center center !important;",
            "  background-repeat: no-repeat !important;",
            "  image-rendering: -webkit-optimize-contrast !important;",
            "  image-rendering: crisp-edges !important;",
            "  filter: brightness(0.95) contrast(1.06) saturate(1.08) !important;",
            "  transform: translateZ(0) scale(1.01) !important;",
            "  z-index: 0 !important;",
            "  pointer-events: none !important;",
            "}",

            ".xr-bg-wallpaper::after {",
            "  content: '' !important;",
            "  position: absolute !important;",
            "  inset: 0 !important;",
            "  background: linear-gradient(to top, rgba(3, 6, 12, 0.82) 0%, rgba(3, 6, 12, 0.12) 45%, rgba(3, 6, 12, 0.18) 100%) !important;",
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

            /* উপরের বাম কোণে Participants কাউন্টার ব্যাজ */
            "#xr-participants-badge {",
            "  position: fixed !important;",
            "  top: 12px !important;",
            "  left: 12px !important;",
            "  z-index: 99997 !important;",
            "  padding: 6px 12px !important;",
            "  border-radius: 10px !important;",
            "  background: rgba(12, 16, 26, 0.86) !important;",
            "  border: 1px solid rgba(255, 255, 255, 0.16) !important;",
            "  color: #ffffff !important;",
            "  font-family: system-ui, -apple-system, sans-serif !important;",
            "  font-size: 12.5px !important;",
            "  font-weight: 700 !important;",
            "  pointer-events: none !important;",
            "}",

            /* নিচের কন্ট্রোল বারের ঠিক ওপরে Speaker বাটন */
            "#xr-speaker-dock {",
            "  position: fixed !important;",
            "  left: 50% !important;",
            "  bottom: 84px !important;",
            "  transform: translateX(-50%) !important;",
            "  z-index: 99998 !important;",
            "  display: flex !important;",
            "  align-items: center !important;",
            "  gap: 8px !important;",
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
            "  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.55) !important;",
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

    // ৩. কলের অডিও রাউটিং (Android WebView ব্রিজ + setSinkId + ভলিউম ফলব্যাক)
    function applyAudioRouting() {
        var mediaEls = document.querySelectorAll("audio, video");
        var targetVol = isSpeakerOn ? 1.0 : 0.25;
        for (var i = 0; i < mediaEls.length; i++) {
            try {
                if (!mediaEls[i].muted) mediaEls[i].volume = targetVol;
            } catch (e) {}
        }

        try {
            if (window.Android && typeof window.Android.setSpeakerphoneOn === "function") {
                window.Android.setSpeakerphoneOn(isSpeakerOn);
            } else if (window.AndroidInterface && typeof window.AndroidInterface.setSpeakerphoneOn === "function") {
                window.AndroidInterface.setSpeakerphoneOn(isSpeakerOn);
            }
        } catch (e) {}

        if (navigator.mediaDevices && typeof navigator.mediaDevices.enumerateDevices === "function") {
            navigator.mediaDevices.enumerateDevices().then(function (devices) {
                var outputs = devices.filter(function (d) { return d.kind === "audiooutput"; });
                if (outputs.length < 2) return;

                var chosen = outputs.find(function (d) {
                    var lbl = (d.label || "").toLowerCase();
                    return isSpeakerOn
                        ? lbl.indexOf("speaker") !== -1
                        : (lbl.indexOf("earpiece") !== -1 || lbl.indexOf("phone") !== -1 || lbl.indexOf("communications") !== -1);
                }) || (isSpeakerOn ? outputs[outputs.length - 1] : outputs[0]);

                if (chosen && chosen.deviceId) {
                    document.querySelectorAll("audio, video").forEach(function (el) {
                        if (typeof el.setSinkId === "function") {
                            el.setSinkId(chosen.deviceId).catch(function () {});
                        }
                    });
                }
            }).catch(function () {});
        }
    }

    function syncSpeakerUI() {
        if (!document.documentElement.classList.contains("xr-in-call")) {
            var dock = document.getElementById("xr-speaker-dock");
            if (dock) dock.remove();
            return;
        }

        var dock = document.getElementById("xr-speaker-dock");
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
        if (!document.documentElement.classList.contains("xr-in-call")) {
            var badge = document.getElementById("xr-participants-badge");
            if (badge) badge.remove();
            return;
        }
        var badge = document.getElementById("xr-participants-badge");
        if (!badge) {
            badge = document.createElement("div");
            badge.id = "xr-participants-badge";
            (document.body || document.documentElement).appendChild(badge);
        }
        badge.textContent = count > 0 ? (count + " participants") : "Group Call";
    }

    // ৪. কল স্ক্রিন শনাক্তকরণ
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

    // ৫. সবচেয়ে ভালো মানের ছবি (srcset / বড় naturalWidth) বের করা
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

    function applyTileDecoration(tile) {
        tile.classList.add("xr-call-tile");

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
            bgDiv.style.background = "linear-gradient(145deg, #1b2842 0%, #090d16 100%)";
        }

        tile.querySelectorAll("img").forEach(function (img) {
            if (isValidProfileImg(img)) img.classList.add("xr-avatar-ring");
        });
    }

    function findParticipantTile(mediaEl, callRoot) {
        var candidate = null;
        var current = mediaEl.parentElement;

        for (var step = 0; step < 7 && current && current !== callRoot; step++) {
            if (isIgnoredElement(current)) break;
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

    // ৬. মূল কল লেআউট সাজানো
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

            var mediaEls = callRoot.querySelectorAll('img[src*="fbcdn"], img[alt], video, svg image');
            var parentMap = new Map();
            var allTiles = new Set();

            for (var i = 0; i < mediaEls.length; i++) {
                var el = mediaEls[i];
                if (isIgnoredElement(el)) continue;
                if (el.tagName === "IMG" && !isValidProfileImg(el)) continue;

                var targetEl = el.tagName.toLowerCase() === "image" ? (el.closest("svg") || el) : el;
                var rect = targetEl.getBoundingClientRect();
                if (rect.width < 26 || rect.height < 26) continue;

                var tile = findParticipantTile(targetEl, callRoot);
                if (tile && tile.parentElement && !isIgnoredElement(tile)) {
                    var parent = tile.parentElement;
                    if (!parentMap.has(parent)) parentMap.set(parent, new Set());
                    parentMap.get(parent).add(tile);
                    allTiles.add(tile);
                }
            }

            var rowsByGrand = new Map();
            parentMap.forEach(function (tilesSet, parent) {
                var gp = parent.parentElement;
                if (gp && gp !== callRoot) {
                    if (!rowsByGrand.has(gp)) rowsByGrand.set(gp, []);
                    rowsByGrand.get(gp).push({ parent: parent, tiles: tilesSet });
                }
            });

            rowsByGrand.forEach(function (rows, gp) {
                if (rows.length >= 2) {
                    gp.classList.add("xr-call-grid-active");
                    gp.classList.remove("xr-single-tile");
                    rows.forEach(function (r) {
                        r.parent.classList.remove("xr-call-grid-active");
                        r.parent.classList.add("xr-call-row-unwrap");
                        r.tiles.forEach(applyTileDecoration);
                    });
                }
            });

            parentMap.forEach(function (tilesSet, gridParent) {
                if (gridParent.classList.contains("xr-call-row-unwrap")) return;
                if (tilesSet.size >= 1) {
                    gridParent.classList.add("xr-call-grid-active");
                    gridParent.classList.toggle("xr-single-tile", tilesSet.size === 1);
                    tilesSet.forEach(applyTileDecoration);
                }
            });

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
