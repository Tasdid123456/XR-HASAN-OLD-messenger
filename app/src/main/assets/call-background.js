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
        "linear-gradient(145deg, #4f2238 0%, #210d18 55%, #090508 100%)",
        "linear-gradient(145deg, #1d3b53 0%, #0c1a26 55%, #05080d 100%)",
        "linear-gradient(145deg, #2d3e23 0%, #121b0e 55%, #060906 100%)"
    ];

    // ১. কলে উঠলে পিসি জুম-আউট বন্ধ করে মোবাইল ভিউপোর্ট ফোর্স করা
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

    // ২. মেসেঞ্জার মোবাইল স্টাইল কল গ্রিড, অটো ব্যাকগ্রাউন্ড, স্পিকার ও কল লিস্ট CSS
    function injectStyles() {
        if (document.getElementById("xr-rocky-call-style")) return;

        var style = document.createElement("style");
        style.id = "xr-rocky-call-style";
        style.textContent = [
            "@keyframes xrRingPulse {",
            "  0%, 100% { box-shadow: 0 0 12px rgba(24, 224, 148, 0.78), 0 0 22px rgba(0, 178, 255, 0.35); }",
            "  50% { box-shadow: 0 0 18px rgba(24, 224, 148, 0.98), 0 0 30px rgba(0, 178, 255, 0.55); }",
            "}",
            "@keyframes xrBgFloat {",
            "  0%, 100% { transform: scale(1.04); }",
            "  50% { transform: scale(1.08); }",
            "}",

            /* পিসি ডেস্কটপ সাইটের সব চওড়া লেআউট কলের সময় পুরোপুরি অফ করে মোবাইল ফিট করা */
            "html.xr-in-call, html.xr-in-call body {",
            "  background: radial-gradient(circle at 50% 0%, #16213e 0%, #090d16 60%, #000000 100%) !important;",
            "  background-color: #000000 !important;",
            "  width: 100vw !important;",
            "  max-width: 100vw !important;",
            "  min-width: 0 !important;",
            "  height: 100% !important;",
            "  overflow-x: hidden !important;",
            "  margin: 0 !important;",
            "  padding: 0 !important;",
            "  zoom: 1 !important;",
            "}",

            "html.xr-in-call [role='main'],",
            "html.xr-in-call [role='dialog'] {",
            "  width: 100vw !important;",
            "  max-width: 100vw !important;",
            "  min-width: 0 !important;",
            "  left: 0 !important;",
            "  right: 0 !important;",
            "  margin: 0 !important;",
            "  background-color: transparent !important;",
            "  box-sizing: border-box !important;",
            "  overflow-x: hidden !important;",
            "}",

            /* পিসির আলাদা রো বা র‍্যাপার ভেঙে এক গ্রিডে আনা */
            "html.xr-in-call .xr-call-row-unwrap {",
            "  display: contents !important;",
            "  position: static !important;",
            "  transform: none !important;",
            "  width: auto !important;",
            "  height: auto !important;",
            "}",

            /* মেসেঞ্জার মোবাইল স্টাইল ২-কলাম কল গ্রিড */
            "html.xr-in-call .xr-call-grid-active {",
            "  position: relative !important;",
            "  top: auto !important;",
            "  left: auto !important;",
            "  right: auto !important;",
            "  bottom: auto !important;",
            "  inset: auto !important;",
            "  transform: none !important;",
            "  display: grid !important;",
            "  grid-template-columns: repeat(2, minmax(0, 1fr)) !important;",
            "  grid-auto-rows: auto !important;",
            "  gap: 8px !important;",
            "  padding: 10px 10px 148px 10px !important;",
            "  margin: 0 auto !important;",
            "  width: 100% !important;",
            "  max-width: 100vw !important;",
            "  min-width: 0 !important;",
            "  height: auto !important;",
            "  max-height: calc(100vh - 64px) !important;",
            "  box-sizing: border-box !important;",
            "  align-content: start !important;",
            "  justify-items: stretch !important;",
            "  align-items: stretch !important;",
            "  overflow-y: auto !important;",
            "  overflow-x: hidden !important;",
            "  -webkit-overflow-scrolling: touch !important;",
            "  scrollbar-width: none !important;",
            "}",
            "html.xr-in-call .xr-call-grid-active::-webkit-scrollbar { display: none !important; }",

            /* ১-টু-১ কলে ১ জন থাকলে ফুল প্রিমিয়াম কার্ড */
            "html.xr-in-call .xr-call-grid-active.xr-single-tile {",
            "  grid-template-columns: minmax(0, 1fr) !important;",
            "}",
            "html.xr-in-call .xr-call-grid-active.xr-single-tile > .xr-call-tile {",
            "  aspect-ratio: 3 / 4 !important;",
            "  min-height: 320px !important;",
            "}",

            /* ৩, ৫ বা বিজোড় মেম্বার হলে শেষের কার্ডটি মেসেঞ্জারের মতো পুরো নিচে সুন্দরভাবে বসবে */
            "html.xr-in-call .xr-call-grid-active:not(.xr-single-tile) > .xr-call-tile:last-child:nth-child(odd) {",
            "  grid-column: 1 / -1 !important;",
            "  aspect-ratio: 16 / 10 !important;",
            "  min-height: 170px !important;",
            "}",

            /* প্রতিটি পার্টিসিপেন্টের কার্ড (১ কার্ড = ১ জন, কোনো ওভারল্যাপ নয়) */
            "html.xr-in-call .xr-call-tile {",
            "  position: relative !important;",
            "  top: auto !important;",
            "  left: auto !important;",
            "  right: auto !important;",
            "  bottom: auto !important;",
            "  inset: auto !important;",
            "  transform: none !important;",
            "  float: none !important;",
            "  aspect-ratio: 1 / 1.08 !important;",
            "  min-height: 162px !important;",
            "  min-width: 0 !important;",
            "  width: 100% !important;",
            "  height: auto !important;",
            "  max-width: 100% !important;",
            "  max-height: none !important;",
            "  flex: none !important;",
            "  margin: 0 !important;",
            "  padding: 0 !important;",
            "  border-radius: 18px !important;",
            "  overflow: hidden !important;",
            "  background-color: #0e1422 !important;",
            "  border: 1px solid rgba(255, 255, 255, 0.16) !important;",
            "  display: flex !important;",
            "  flex-direction: column !important;",
            "  align-items: center !important;",
            "  justify-content: center !important;",
            "  box-sizing: border-box !important;",
            "  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.65) !important;",
            "}",

            /* ভেতরের মেসেঞ্জার লেয়ারগুলোর কালো/গ্রে ব্যাকগ্রাউন্ড স্বচ্ছ করা যাতে ওয়ালপেপার সবসময় দেখা যায় */
            "html.xr-in-call .xr-call-tile div:not(.xr-bg-wallpaper):not([role='button']) {",
            "  background-color: transparent !important;",
            "  max-width: 100% !important;",
            "}",

            /* অটো কল ব্যাকগ্রাউন্ড ওয়ালপেপার (সবসময় কাজ করবে) */
            ".xr-bg-wallpaper {",
            "  position: absolute !important;",
            "  inset: 0 !important;",
            "  width: 100% !important;",
            "  height: 100% !important;",
            "  background-size: cover !important;",
            "  background-position: center center !important;",
            "  background-repeat: no-repeat !important;",
            "  filter: brightness(0.82) contrast(1.08) saturate(1.15) !important;",
            "  animation: xrBgFloat 12s ease-in-out infinite !important;",
            "  z-index: 0 !important;",
            "  pointer-events: none !important;",
            "}",
            ".xr-bg-wallpaper::after {",
            "  content: '' !important;",
            "  position: absolute !important;",
            "  inset: 0 !important;",
            "  background: radial-gradient(circle at center, rgba(0,0,0,0.06) 30%, rgba(0,0,0,0.45) 100%),",
            "              linear-gradient(to top, rgba(4,7,15,0.88) 0%, rgba(4,7,15,0.22) 48%, rgba(4,7,15,0.25) 100%) !important;",
            "}",

            "html.xr-in-call .xr-call-tile > *:not(.xr-bg-wallpaper) {",
            "  position: relative !important;",
            "  z-index: 2 !important;",
            "}",

            /* ভিডিও অন করলে পুরো কার্ড জুড়ে ভিডিও চলবে */
            "html.xr-in-call .xr-call-tile video {",
            "  position: absolute !important;",
            "  inset: 0 !important;",
            "  width: 100% !important;",
            "  height: 100% !important;",
            "  object-fit: cover !important;",
            "  z-index: 1 !important;",
            "}",

            /* গোল অ্যাভাটার গ্লোয়িং রিং */
            ".xr-avatar-ring {",
            "  border-radius: 50% !important;",
            "  border: 2.5px solid #18e094 !important;",
            "  background-color: #0b101b !important;",
            "  animation: xrRingPulse 2.8s ease-in-out infinite !important;",
            "  box-sizing: border-box !important;",
            "}",

            "html.xr-in-call .xr-call-tile span,",
            "html.xr-in-call .xr-call-tile div {",
            "  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.92) !important;",
            "}",

            /* মেসেঞ্জার কন্ট্রোল বার মোবাইল ফিট */
            "html.xr-in-call .xr-call-controls-bar {",
            "  max-width: calc(100vw - 16px) !important;",
            "  border-radius: 28px !important;",
            "  backdrop-filter: blur(12px) !important;",
            "  -webkit-backdrop-filter: blur(12px) !important;",
            "  box-sizing: border-box !important;",
            "  z-index: 60 !important;",
            "}",

            /* স্পিকার এবং মেসেঞ্জার কল লিস্ট ফ্লোটিং বার */
            "#xr-call-extra-bar {",
            "  position: fixed !important;",
            "  left: 50% !important;",
            "  bottom: 86px !important;",
            "  transform: translateX(-50%) !important;",
            "  display: flex !important;",
            "  align-items: center !important;",
            "  gap: 10px !important;",
            "  padding: 6px 10px !important;",
            "  border-radius: 999px !important;",
            "  background: rgba(18, 24, 38, 0.84) !important;",
            "  border: 1px solid rgba(255, 255, 255, 0.16) !important;",
            "  backdrop-filter: blur(14px) !important;",
            "  -webkit-backdrop-filter: blur(14px) !important;",
            "  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.55) !important;",
            "  z-index: 99998 !important;",
            "}",
            ".xr-extra-btn {",
            "  display: inline-flex !important;",
            "  align-items: center !important;",
            "  gap: 6px !important;",
            "  padding: 7px 13px !important;",
            "  border: none !important;",
            "  border-radius: 999px !important;",
            "  font-family: system-ui, -apple-system, sans-serif !important;",
            "  font-size: 12.5px !important;",
            "  font-weight: 600 !important;",
            "  cursor: pointer !important;",
            "  color: #ffffff !important;",
            "  background: rgba(255, 255, 255, 0.12) !important;",
            "  transition: transform 0.15s ease, background 0.2s ease !important;",
            "}",
            ".xr-extra-btn:active { transform: scale(0.95) !important; }",
            ".xr-extra-btn.xr-active {",
            "  background: #ffffff !important;",
            "  color: #0b0f19 !important;",
            "}",

            /* মেসেঞ্জার স্টাইল কল লিস্ট প্যানেল (Bottom Sheet) */
            "#xr-call-list-modal {",
            "  position: fixed !important;",
            "  inset: 0 !important;",
            "  background: rgba(0, 0, 0, 0.65) !important;",
            "  backdrop-filter: blur(4px) !important;",
            "  z-index: 99999 !important;",
            "  display: flex !important;",
            "  align-items: flex-end !important;",
            "  justify-content: center !important;",
            "}",
            "#xr-call-list-sheet {",
            "  width: 100% !important;",
            "  max-width: 100vw !important;",
            "  max-height: 70vh !important;",
            "  background: #141824 !important;",
            "  border-top-left-radius: 22px !important;",
            "  border-top-right-radius: 22px !important;",
            "  border-top: 1px solid rgba(255, 255, 255, 0.14) !important;",
            "  padding: 14px 16px 24px 16px !important;",
            "  box-sizing: border-box !important;",
            "  display: flex !important;",
            "  flex-direction: column !important;",
            "  color: #ffffff !important;",
            "  font-family: system-ui, -apple-system, sans-serif !important;",
            "}",
            ".xr-sheet-header {",
            "  display: flex !important;",
            "  align-items: center !important;",
            "  justify-content: space-between !important;",
            "  padding-bottom: 12px !important;",
            "  border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;",
            "}",
            ".xr-sheet-title { font-size: 16px !important; font-weight: 700 !important; }",
            ".xr-sheet-close {",
            "  width: 32px !important; height: 32px !important; border-radius: 50% !important;",
            "  border: none !important; background: rgba(255,255,255,0.12) !important;",
            "  color: #fff !important; font-size: 16px !important; cursor: pointer !important;",
            "}",
            ".xr-sheet-list {",
            "  overflow-y: auto !important;",
            "  margin-top: 10px !important;",
            "  display: flex !important;",
            "  flex-direction: column !important;",
            "  gap: 8px !important;",
            "}",
            ".xr-sheet-item {",
            "  display: flex !important;",
            "  align-items: center !important;",
            "  gap: 12px !important;",
            "  padding: 10px 12px !important;",
            "  border-radius: 14px !important;",
            "  background: rgba(255, 255, 255, 0.06) !important;",
            "}",
            ".xr-sheet-avatar {",
            "  width: 44px !important; height: 44px !important; border-radius: 50% !important;",
            "  object-fit: cover !important; border: 2px solid #18e094 !important;",
            "  background: #1d263b !important; display: flex !important;",
            "  align-items: center !important; justify-content: center !important;",
            "  font-weight: 700 !important; font-size: 16px !important; flex-shrink: 0 !important;",
            "}",
            ".xr-sheet-info { display: flex !important; flex-direction: column !important; min-width: 0 !important; }",
            ".xr-sheet-name { font-size: 14.5px !important; font-weight: 600 !important; color: #fff !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; }",
            ".xr-sheet-sub { font-size: 12px !important; color: #18e094 !important; margin-top: 2px !important; }",

            /* টোস্ট নোটিফিকেশন */
            "#xr-call-toast {",
            "  position: fixed !important;",
            "  top: 64px !important;",
            "  left: 50% !important;",
            "  transform: translateX(-50%) !important;",
            "  padding: 8px 16px !important;",
            "  border-radius: 999px !important;",
            "  background: rgba(15, 22, 36, 0.92) !important;",
            "  border: 1px solid rgba(24, 224, 148, 0.45) !important;",
            "  color: #ffffff !important;",
            "  font-family: system-ui, -apple-system, sans-serif !important;",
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
        }, 2000);
    }

    // ৩. ইউজার কলে আছে কি না তা নিশ্চিতভাবে শনাক্ত করা (অল-টাইম অ্যাক্টিভ)
    function isCallScreenActive() {
        var href = (window.location.href || "").toLowerCase();
        if (
            href.indexOf("/groupcall") !== -1 ||
            href.indexOf("/videocall") !== -1 ||
            href.indexOf("/call/") !== -1 ||
            href.indexOf("call_id=") !== -1
        ) {
            return true;
        }

        var activeCallSelectors = [
            '[aria-label*="Leave call" i]',
            '[aria-label*="End call" i]',
            '[aria-label*="Hang up" i]',
            '[aria-label*="Call controls" i]',
            '[aria-label*="Mute microphone" i]',
            '[aria-label*="Unmute microphone" i]',
            '[aria-label*="Turn off video" i]',
            '[aria-label*="Turn on video" i]',
            '[aria-label*="Turn off camera" i]',
            '[aria-label*="Turn on camera" i]',
            '[aria-label*="কল শেষ" i]',
            '[aria-label*="কল ছেড়ে" i]',
            '[aria-label*="কল কাটুন" i]',
            '[aria-label*="মাইক্রোফোন" i]',
            '[aria-label*="ক্যামেরা" i]'
        ];

        for (var i = 0; i < activeCallSelectors.length; i++) {
            var el = document.querySelector(activeCallSelectors[i]);
            if (el) {
                var label = (el.getAttribute("aria-label") || "").toLowerCase();
                if (label.indexOf("start") === -1 && label.indexOf("শুরু") === -1) {
                    return true;
                }
            }
        }
        return false;
    }

    function findCallRoot() {
        var callControl = document.querySelector(
            '[aria-label*="Leave call" i], [aria-label*="End call" i], [aria-label*="Hang up" i], [aria-label*="Call controls" i], [aria-label*="কল শেষ" i], [aria-label*="কল ছেড়ে" i], [aria-label*="কল কাটুন" i]'
        );

        if (callControl) {
            var dialog = callControl.closest('[role="dialog"]');
            if (dialog) return dialog;
            var main = callControl.closest('[role="main"]');
            if (main) return main;
        }

        var href = (window.location.href || "").toLowerCase();
        if (href.indexOf("/groupcall") !== -1 || href.indexOf("/videocall") !== -1) {
            return document.querySelector('[role="main"]') || document.body;
        }

        return document.querySelector('[role="dialog"]') || document.querySelector('[role="main"]') || document.body;
    }

    // ৪. স্পিকার অপশন (Speaker ON / Earpiece Mode)
    function applyAudioRouting() {
        var mediaEls = document.querySelectorAll("audio, video");
        var targetVol = isSpeakerOn ? 1.0 : 0.28;

        for (var i = 0; i < mediaEls.length; i++) {
            try {
                if (!mediaEls[i].muted) {
                    mediaEls[i].volume = targetVol;
                }
            } catch (e) {}
        }

        // Android WebView-তে কোনো নেটিভ স্পিকার ব্রিজ থাকলে কল করা
        try {
            if (window.Android && typeof window.Android.setSpeakerphoneOn === "function") {
                window.Android.setSpeakerphoneOn(isSpeakerOn);
            } else if (window.AndroidInterface && typeof window.AndroidInterface.setSpeakerphoneOn === "function") {
                window.AndroidInterface.setSpeakerphoneOn(isSpeakerOn);
            }
        } catch (e) {}

        // Chromium WebView-তে setSinkId সাপোর্ট করলে স্পিকার/ইয়ারপিস ডিভাইস সুইচ করা
        if (navigator.mediaDevices && typeof navigator.mediaDevices.enumerateDevices === "function") {
            navigator.mediaDevices.enumerateDevices().then(function (devices) {
                var outputs = [];
                for (var j = 0; j < devices.length; j++) {
                    if (devices[j].kind === "audiooutput") outputs.push(devices[j]);
                }
                if (outputs.length < 2) return;

                var chosen = null;
                for (var k = 0; k < outputs.length; k++) {
                    var lbl = (outputs[k].label || "").toLowerCase();
                    if (isSpeakerOn && lbl.indexOf("speaker") !== -1) {
                        chosen = outputs[k];
                        break;
                    }
                    if (!isSpeakerOn && (lbl.indexOf("earpiece") !== -1 || lbl.indexOf("phone") !== -1 || lbl.indexOf("communications") !== -1)) {
                        chosen = outputs[k];
                        break;
                    }
                }
                if (!chosen) chosen = isSpeakerOn ? outputs[outputs.length - 1] : outputs[0];

                if (chosen && chosen.deviceId) {
                    var allMedia = document.querySelectorAll("audio, video");
                    for (var m = 0; m < allMedia.length; m++) {
                        if (typeof allMedia[m].setSinkId === "function") {
                            allMedia[m].setSinkId(chosen.deviceId).catch(function () {});
                        }
                    }
                }
            }).catch(function () {});
        }
    }

    function toggleSpeaker() {
        isSpeakerOn = !isSpeakerOn;
        applyAudioRouting();
        updateExtraBar();
        showToast(isSpeakerOn ? "Speaker ON" : "Speaker OFF (Earpiece)");
    }

    // ৫. প্রোফাইল ছবি ও নাম বের করা
    function isValidProfileImg(img) {
        if (!img || !img.src) return false;
        var src = img.src;
        if (src.indexOf("data:image/svg") !== -1) return false;
        if (src.indexOf("emoji") !== -1 || src.indexOf("/images/emoji") !== -1) return false;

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
                return imgs[i].src;
            }
        }

        var svgImgs = tile.querySelectorAll("image");
        for (var j = 0; j < svgImgs.length; j++) {
            var href = svgImgs[j].getAttribute("xlink:href") || svgImgs[j].getAttribute("href");
            if (href && href.indexOf("emoji") === -1 && href.indexOf("data:image/svg") === -1) return href;
        }

        var bgEls = tile.querySelectorAll('[style*="background-image"]');
        for (var k = 0; k < bgEls.length; k++) {
            if (bgEls[k].classList.contains("xr-bg-wallpaper")) continue;
            var bg = bgEls[k].style.backgroundImage;
            if (bg && bg !== "none" && bg.indexOf("url(") !== -1) {
                var match = bg.match(/url\(["']?(.*?)["']?\)/);
                if (match && match[1]) return match[1];
            }
        }
        return null;
    }

    function extractParticipantName(tile, index) {
        var aria = tile.getAttribute("aria-label");
        if (aria && aria.trim().length > 1) return aria.trim();

        var imgs = tile.querySelectorAll("img[alt]");
        for (var i = 0; i < imgs.length; i++) {
            var alt = (imgs[i].getAttribute("alt") || "").trim();
            if (alt && alt.toLowerCase() !== "profile picture" && alt.length > 1) return alt;
        }

        var spans = tile.querySelectorAll("span, div");
        for (var s = 0; s < spans.length; s++) {
            if (spans[s].children.length === 0) {
                var txt = (spans[s].textContent || "").trim();
                if (txt.length >= 2 && txt.length <= 36) return txt;
            }
        }
        return "Member " + (index + 1);
    }

    function isIgnoredElement(el) {
        if (!el) return true;
        if (el.id === "xr-call-extra-bar" || el.id === "xr-call-list-modal" || el.id === "xr-call-toast") return true;
        if (
            el.closest(
                '#xr-call-extra-bar, #xr-call-list-modal, header, nav, [role="navigation"], [role="toolbar"], [aria-label*="Call controls" i], [aria-label*="Chats" i], [aria-label*="Conversation" i], [aria-label*="Threads" i], [contenteditable="true"]'
            )
        ) {
            return true;
        }
        return false;
    }

    function findDirectWallpaperChild(tile) {
        var children = tile.children;
        for (var i = 0; i < children.length; i++) {
            if (children[i].classList && children[i].classList.contains("xr-bg-wallpaper")) {
                return children[i];
            }
        }
        return null;
    }

    function applyTileDecoration(tile, tileIndex) {
        tile.classList.add("xr-call-tile");
        tile.setAttribute("data-xr-tile", "1");

        var bgUrl = extractImageUrl(tile);
        var bgDiv = findDirectWallpaperChild(tile);

        if (!bgDiv) {
            bgDiv = document.createElement("div");
            bgDiv.className = "xr-bg-wallpaper";
            tile.insertBefore(bgDiv, tile.firstChild);
        }

        if (bgUrl) {
            var expectedBg = 'url("' + bgUrl + '")';
            if (bgDiv.style.backgroundImage !== expectedBg) {
                bgDiv.style.backgroundImage = expectedBg;
                bgDiv.style.background = "";
                bgDiv.style.backgroundImage = expectedBg;
            }
        } else {
            var fallback = FALLBACK_GRADIENTS[tileIndex % FALLBACK_GRADIENTS.length];
            if (!bgDiv.style.backgroundImage || bgDiv.style.backgroundImage.indexOf("url(") !== -1) {
                bgDiv.style.backgroundImage = "none";
            }
            if (bgDiv.style.background !== fallback) {
                bgDiv.style.background = fallback;
            }
        }

        var avatarImgs = tile.querySelectorAll("img");
        for (var i = 0; i < avatarImgs.length; i++) {
            if (isValidProfileImg(avatarImgs[i])) {
                avatarImgs[i].classList.add("xr-avatar-ring");
            }
        }

        var svgAvatars = tile.querySelectorAll("svg");
        for (var s = 0; s < svgAvatars.length; s++) {
            var sRect = svgAvatars[s].getBoundingClientRect();
            if (sRect.width >= 34 && sRect.width <= 120 && sRect.height >= 34 && sRect.height <= 120) {
                svgAvatars[s].classList.add("xr-avatar-ring");
            }
        }
    }

    // ৬. দুটি এলিমেন্ট একই মানুষের নাকি আলাদা ২ জন মানুষের, তা চেক করা (ডুপ্লিকেট বক্স বন্ধের মূল সমাধান)
    function rectsOverlapSignificantly(r1, r2) {
        var xOverlap = Math.max(0, Math.min(r1.right, r2.right) - Math.max(r1.left, r2.left));
        var yOverlap = Math.max(0, Math.min(r1.bottom, r2.bottom) - Math.max(r1.top, r2.top));
        var overlapArea = xOverlap * yOverlap;
        var minArea = Math.min(r1.width * r1.height, r2.width * r2.height);
        return minArea > 0 && (overlapArea / minArea) > 0.35;
    }

    function hasDistinctMultipleParticipants(container) {
        var medias = container.querySelectorAll("video, img, svg");
        var boxes = [];
        for (var i = 0; i < medias.length; i++) {
            var m = medias[i];
            if (isIgnoredElement(m)) continue;
            if (m.tagName === "IMG" && m.src && m.src.indexOf("emoji") !== -1) continue;
            var r = m.getBoundingClientRect();
            if (r.width >= 36 && r.height >= 36) {
                boxes.push(r);
            }
        }
        if (boxes.length < 2) return false;

        for (var a = 0; a < boxes.length; a++) {
            for (var b = a + 1; b < boxes.length; b++) {
                if (!rectsOverlapSignificantly(boxes[a], boxes[b])) {
                    return true; // আলাদা জায়গায় ২টি মিডিয়া আছে মানে এরা আলাদা ২ জন মানুষ
                }
            }
        }
        return false;
    }

    function findParticipantTile(mediaEl, callRoot) {
        var existing = mediaEl.closest('[data-xr-tile="1"]');
        if (existing) return existing;

        var candidate = null;
        var current = mediaEl.parentElement;

        for (var step = 0; step < 8 && current && current !== callRoot; step++) {
            if (current.classList && current.classList.contains("xr-call-controls-bar")) break;
            if (isIgnoredElement(current)) break;

            if (hasDistinctMultipleParticipants(current)) {
                break; // এখানে একাধিক মানুষ চলে এসেছে, তাই এর আগেরটাই ১ জনের আসল কার্ড
            }

            var rect = current.getBoundingClientRect();
            if (rect.width >= 75 && rect.height >= 75) {
                candidate = current;
            }
            current = current.parentElement;
        }
        return candidate;
    }

    // ৭. মেসেঞ্জার স্টাইল কল লিস্ট পপআপ তৈরি ও আপডেট
    function renderCallListModal() {
        var existing = document.getElementById("xr-call-list-modal");
        if (!isListOpen) {
            if (existing) existing.remove();
            return;
        }

        var tiles = document.querySelectorAll('.xr-call-tile');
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

        var itemsHtml = "";
        for (var i = 0; i < tiles.length; i++) {
            var name = extractParticipantName(tiles[i], i);
            var imgUrl = extractImageUrl(tiles[i]);
            var hasVideo = !!tiles[i].querySelector("video");
            var avatarHtml = imgUrl
                ? '<img class="xr-sheet-avatar" src="' + imgUrl + '" alt="">'
                : '<div class="xr-sheet-avatar">' + name.charAt(0).toUpperCase() + '</div>';
            var subText = hasVideo ? "Video On • In Call" : "Audio • Connected";

            itemsHtml +=
                '<div class="xr-sheet-item">' +
                    avatarHtml +
                    '<div class="xr-sheet-info">' +
                        '<div class="xr-sheet-name">' + name.replace(/</g, "&lt;") + '</div>' +
                        '<div class="xr-sheet-sub">' + subText + '</div>' +
                    '</div>' +
                '</div>';
        }

        if (!itemsHtml) {
            itemsHtml = '<div style="padding:16px;text-align:center;color:#9aa4bf;">Connecting call participants...</div>';
        }

        existing.innerHTML =
            '<div id="xr-call-list-sheet">' +
                '<div class="xr-sheet-header">' +
                    '<div class="xr-sheet-title">Call Participants (' + tiles.length + ')</div>' +
                    '<button class="xr-sheet-close" id="xr-close-list-btn">✕</button>' +
                '</div>' +
                '<div class="xr-sheet-list">' + itemsHtml + '</div>' +
            '</div>';

        var closeBtn = document.getElementById("xr-close-list-btn");
        if (closeBtn) {
            closeBtn.onclick = function () {
                isListOpen = false;
                renderCallListModal();
            };
        }
    }

    function updateExtraBar() {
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

            var spkBtn = document.createElement("button");
            spkBtn.id = "xr-btn-speaker";
            spkBtn.className = "xr-extra-btn";
            spkBtn.type = "button";
            spkBtn.onclick = toggleSpeaker;

            var listBtn = document.createElement("button");
            listBtn.id = "xr-btn-list";
            listBtn.className = "xr-extra-btn";
            listBtn.type = "button";
            listBtn.onclick = function () {
                isListOpen = !isListOpen;
                renderCallListModal();
            };

            bar.appendChild(spkBtn);
            bar.appendChild(listBtn);
            (document.body || document.documentElement).appendChild(bar);
        }

        var spk = document.getElementById("xr-btn-speaker");
        if (spk) {
            spk.textContent = isSpeakerOn ? "🔊 Speaker" : "🔈 Earpiece";
            if (isSpeakerOn) {
                spk.classList.add("xr-active");
            } else {
                spk.classList.remove("xr-active");
            }
        }

        var lst = document.getElementById("xr-btn-list");
        if (lst) {
            var count = document.querySelectorAll(".xr-call-tile").length;
            lst.textContent = "👥 Call List" + (count > 0 ? " (" + count + ")" : "");
        }
    }

    // ৮. মূল কল লেআউট আপডেট ফাংশন
    function enhanceCallLayout() {
        if (isMutatingDom) return;
        isMutatingDom = true;

        try {
            enforceMobileViewport();
            injectStyles();

            var active = isCallScreenActive();
            if (!active) {
                document.documentElement.classList.remove("xr-in-call");
                updateExtraBar();
                return;
            }

            document.documentElement.classList.add("xr-in-call");
            applyAudioRouting();

            var callRoot = findCallRoot();
            if (!callRoot) return;

            var toolbars = callRoot.querySelectorAll('[role="toolbar"], [aria-label*="Call controls" i]');
            for (var t = 0; t < toolbars.length; t++) {
                toolbars[t].classList.add("xr-call-controls-bar");
            }

            var mediaEls = callRoot.querySelectorAll("video, img, svg");
            var parentMap = new Map();

            for (var i = 0; i < mediaEls.length; i++) {
                var el = mediaEls[i];
                if (isIgnoredElement(el)) continue;
                if (el.tagName === "IMG" && !isValidProfileImg(el)) continue;

                var rect = el.getBoundingClientRect();
                if (rect.width < 32 || rect.height < 32) continue;

                var chosenTile = findParticipantTile(el, callRoot);
                if (chosenTile && chosenTile.parentElement && !isIgnoredElement(chosenTile)) {
                    var parent = chosenTile.parentElement;
                    if (!parentMap.has(parent)) {
                        parentMap.set(parent, new Set());
                    }
                    parentMap.get(parent).add(chosenTile);
                }
            }

            // পিসির একাধিক Row থাকলে সেগুলোকে ভেঙে একটি মোবাইল গ্রিডে মার্জ করা
            var multiTileParents = [];
            parentMap.forEach(function (tilesSet, parent) {
                if (tilesSet.size >= 1) {
                    multiTileParents.push({ parent: parent, tiles: tilesSet });
                }
            });

            if (multiTileParents.length > 1) {
                var grandMap = new Map();
                for (var m = 0; m < multiTileParents.length; m++) {
                    var p = multiTileParents[m].parent;
                    if (p.parentElement && p.parentElement !== callRoot) {
                        var gp = p.parentElement;
                        if (!grandMap.has(gp)) grandMap.set(gp, []);
                        grandMap.get(gp).push(multiTileParents[m]);
                    }
                }

                grandMap.forEach(function (rows, grandParent) {
                    if (rows.length >= 2) {
                        grandParent.classList.add("xr-call-grid-active");
                        grandParent.classList.remove("xr-single-tile");
                        var idx = 0;
                        for (var r = 0; r < rows.length; r++) {
                            rows[r].parent.classList.remove("xr-call-grid-active");
                            rows[r].parent.classList.add("xr-call-row-unwrap");
                            rows[r].tiles.forEach(function (tile) {
                                applyTileDecoration(tile, idx++);
                            });
                        }
                    }
                });
            }

            // সরাসরি গ্রিড কন্টেইনারগুলোর জন্য ২-কলাম মোবাইল গ্রিড সেট করা
            parentMap.forEach(function (tilesSet, gridParent) {
                if (gridParent.classList.contains("xr-call-row-unwrap")) return;
                if (tilesSet.size >= 2 || (tilesSet.size === 1 && callRoot.querySelector("video, img, svg"))) {
                    gridParent.classList.add("xr-call-grid-active");
                    if (tilesSet.size === 1) {
                        gridParent.classList.add("xr-single-tile");
                    } else {
                        gridParent.classList.remove("xr-single-tile");
                    }

                    var idx = 0;
                    tilesSet.forEach(function (tile) {
                        applyTileDecoration(tile, idx++);
                    });
                }
            });

            updateExtraBar();
            if (isListOpen) renderCallListModal();
        } catch (err) {
            // কল যেন ক্র্যাশ না করে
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
        }, 160);
    });

    if (document.documentElement) {
        observer.observe(document.documentElement, { childList: true, subtree: true });
    }

    window.addEventListener("resize", enhanceCallLayout);
    setInterval(enhanceCallLayout, 700);
    enhanceCallLayout();
})();
