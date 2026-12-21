(function () {
    "use strict";

    if (window.__XR_ROCKY_AUTO_CALL_BG__) return;
    window.__XR_ROCKY_AUTO_CALL_BG__ = true;

    var isMutatingDom = false;

    // ১. মোবাইল ফোনের ভিউপোর্ট ফোর্স করা (যেন পিসি লেআউট জুম আউট হয়ে না আসে)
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

    // ২. আকর্ষণীয় ২-কলামের Android মোবাইল কল লিস্ট ও অটো ব্যাকগ্রাউন্ড CSS
    function injectStyles() {
        if (document.getElementById("xr-rocky-call-style")) return;

        var style = document.createElement("style");
        style.id = "xr-rocky-call-style";
        style.textContent = `
            @keyframes xrRingPulse {
                0%, 100% {
                    box-shadow: 0 0 12px rgba(24, 224, 148, 0.78), 0 0 24px rgba(0, 212, 255, 0.32);
                }
                50% {
                    box-shadow: 0 0 18px rgba(24, 224, 148, 0.98), 0 0 32px rgba(0, 212, 255, 0.52);
                }
            }

            html.xr-in-call,
            html.xr-in-call body {
                background: radial-gradient(circle at 50% 0%, #141b2d 0%, #07090e 65%, #000000 100%) !important;
                background-color: #000000 !important;
                width: 100% !important;
                max-width: 100vw !important;
                overflow-x: hidden !important;
                margin: 0 !important;
                padding: 0 !important;
            }

            /* কলের মেইন কন্টেইনার পুরো মোবাইল স্ক্রিনে ফিট রাখা */
            html.xr-in-call [role="main"],
            html.xr-in-call [role="dialog"] {
                width: 100% !important;
                max-width: 100vw !important;
                min-width: 0 !important;
                left: 0 !important;
                right: 0 !important;
                background-color: transparent !important;
                box-sizing: border-box !important;
            }

            /* পিসির আলাদা রো বা র‍্যাপার ভেঙে এক গ্রিডে মার্জ করা */
            html.xr-in-call .xr-call-row-unwrap {
                display: contents !important;
                width: auto !important;
                height: auto !important;
                max-width: none !important;
                max-height: none !important;
            }

            /* ছবির মতো ঠিক ২ কলামের (2-Column) মোবাইল কল লিস্ট গ্রিড */
            html.xr-in-call .xr-call-grid-active {
                position: relative !important;
                display: grid !important;
                grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
                grid-auto-rows: auto !important;
                gap: 7px !important;
                padding: 10px 8px 104px 8px !important;
                margin: 0 auto !important;
                width: 100% !important;
                max-width: 100vw !important;
                min-width: 0 !important;
                height: auto !important;
                max-height: calc(100vh - 76px) !important;
                box-sizing: border-box !important;
                align-content: start !important;
                justify-items: stretch !important;
                align-items: stretch !important;
                overflow-y: auto !important;
                overflow-x: hidden !important;
                -webkit-overflow-scrolling: touch !important;
                scrollbar-width: none !important;
                transform: none !important;
                inset: auto !important;
            }

            html.xr-in-call .xr-call-grid-active::-webkit-scrollbar {
                display: none !important;
            }

            /* ১-টু-১ কলে শুধু ১ জন থাকলে ফুল-উইথ প্রিমিয়াম কার্ড */
            html.xr-in-call .xr-call-grid-active.xr-single-tile {
                grid-template-columns: minmax(0, 1fr) !important;
            }

            html.xr-in-call .xr-call-grid-active.xr-single-tile > .xr-call-tile {
                aspect-ratio: 3 / 4 !important;
                min-height: 300px !important;
            }

            /* প্রতিটি পার্টিসিপেন্টের টাইল (পিসির পজিশন, সাইজ ও ট্রান্সফর্ম সম্পূর্ণ রিসেট) */
            html.xr-in-call .xr-call-tile {
                position: relative !important;
                top: auto !important;
                left: auto !important;
                right: auto !important;
                bottom: auto !important;
                inset: auto !important;
                transform: none !important;
                aspect-ratio: 1 / 1.04 !important;
                min-height: 156px !important;
                min-width: 0 !important;
                width: 100% !important;
                height: auto !important;
                max-width: none !important;
                max-height: none !important;
                flex: none !important;
                margin: 0 !important;
                padding: 0 !important;
                border-radius: 16px !important;
                overflow: hidden !important;
                background-color: #10141e !important;
                border: 1px solid rgba(255, 255, 255, 0.16) !important;
                display: flex !important;
                flex-direction: column !important;
                align-items: center !important;
                justify-content: center !important;
                box-sizing: border-box !important;
                box-shadow: 0 8px 20px rgba(0, 0, 0, 0.6) !important;
            }

            /* প্রতিটি মেম্বারের প্রোফাইল ছবি অটো ব্যাকগ্রাউন্ড ওয়ালপেপার হিসেবে */
            .xr-bg-wallpaper {
                position: absolute !important;
                inset: 0 !important;
                width: 100% !important;
                height: 100% !important;
                background-size: cover !important;
                background-position: center center !important;
                background-repeat: no-repeat !important;
                filter: brightness(0.84) contrast(1.07) saturate(1.12) !important;
                transform: scale(1.03) !important;
                z-index: 0 !important;
                pointer-events: none !important;
            }

            /* ব্যাকগ্রাউন্ডের ওপর হালকা প্রিমিয়াম ভিনিয়েট ও নিচের নাম পড়ার শেড */
            .xr-bg-wallpaper::after {
                content: "" !important;
                position: absolute !important;
                inset: 0 !important;
                background: radial-gradient(circle at center, rgba(0, 0, 0, 0.08) 35%, rgba(0, 0, 0, 0.45) 100%),
                            linear-gradient(to top, rgba(4, 7, 14, 0.86) 0%, rgba(4, 7, 14, 0.18) 45%, rgba(4, 7, 14, 0.25) 100%) !important;
            }

            html.xr-in-call .xr-call-tile > *:not(.xr-bg-wallpaper) {
                position: relative !important;
                z-index: 2 !important;
            }

            /* ভিডিও অন করলে ব্যাকগ্রাউন্ডের ওপর পুরো কার্ড জুড়ে ভিডিও চলবে */
            html.xr-in-call .xr-call-tile video {
                position: absolute !important;
                inset: 0 !important;
                width: 100% !important;
                height: 100% !important;
                object-fit: cover !important;
                z-index: 1 !important;
            }

            /* মাঝখানের গোল প্রোফাইল অ্যাভাটারে গ্লোয়িং রিং */
            .xr-avatar-ring {
                border-radius: 50% !important;
                border: 2.5px solid #18e094 !important;
                background-color: #0b0e14 !important;
                animation: xrRingPulse 2.8s ease-in-out infinite !important;
                box-sizing: border-box !important;
            }

            /* টাইলের ভেতরের নাম ও ব্যাজ স্পষ্ট রাখা */
            html.xr-in-call .xr-call-tile span,
            html.xr-in-call .xr-call-tile div {
                text-shadow: 0 1px 4px rgba(0, 0, 0, 0.9) !important;
            }

            /* মেম্বার লিস্ট প্যানেল ওপেন করলে মোবাইল ফিট রাখা */
            html.xr-in-call .xr-mobile-list-panel {
                display: flex !important;
                flex-direction: column !important;
                width: 100% !important;
                max-width: 100vw !important;
                gap: 8px !important;
                padding: 10px !important;
                overflow-y: auto !important;
                -webkit-overflow-scrolling: touch !important;
                box-sizing: border-box !important;
            }

            /* নিচের কল কন্ট্রোল বার (Mute / Video / End Call) সুন্দর ডার্ক গ্লাস ফিট */
            html.xr-in-call .xr-call-controls-bar {
                max-width: calc(100vw - 16px) !important;
                border-radius: 28px !important;
                backdrop-filter: blur(12px) !important;
                -webkit-backdrop-filter: blur(12px) !important;
                box-sizing: border-box !important;
                z-index: 60 !important;
            }
        `;
        (document.head || document.documentElement).appendChild(style);
    }

    // ৩. ইউজার আসলেই কলে আছে কি না তা নিশ্চিত হওয়া (সাধারণ চ্যাটে ভুল করে চালু হবে না)
    function isCallScreenActive() {
        var href = (window.location.href || "").toLowerCase();
        if (
            href.indexOf("/groupcall") !== -1 ||
            href.indexOf("/videocall") !== -1 ||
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
            '[aria-label*="ক্যামেরা বন্ধ" i]',
            '[aria-label*="ক্যামেরা চালু" i]'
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

    // ৪. কলের মেইন এরিয়া খুঁজে বের করা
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

    // ৫. ইমোজি বা ছোট আইকন বাদ দিয়ে আসল প্রোফাইল ছবি শনাক্ত করা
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
            if (href && href.indexOf("emoji") === -1) return href;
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

    function isIgnoredElement(el) {
        if (!el) return true;
        if (
            el.closest(
                'header, nav, [role="navigation"], [role="toolbar"], [aria-label*="Call controls" i], [aria-label*="Chats" i], [aria-label*="Conversation" i], [aria-label*="Threads" i], [contenteditable="true"]'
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

    // ৬. প্রতিটি টাইলে অটো ব্যাকগ্রাউন্ড ও গ্লোয়িং অ্যাভাটার সেট করা
    function applyTileDecoration(tile) {
        if (!tile.classList.contains("xr-call-tile")) {
            tile.classList.add("xr-call-tile");
        }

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
                bgDiv.style.backgroundColor = "#10141e";
            }
        } else if (!bgDiv.style.backgroundImage && !bgDiv.style.background) {
            bgDiv.style.background = "linear-gradient(145deg, #1b2842 0%, #0b0f19 100%)";
        }

        var avatarImgs = tile.querySelectorAll("img");
        for (var i = 0; i < avatarImgs.length; i++) {
            if (isValidProfileImg(avatarImgs[i])) {
                if (!avatarImgs[i].classList.contains("xr-avatar-ring")) {
                    avatarImgs[i].classList.add("xr-avatar-ring");
                }
            }
        }

        var svgAvatars = tile.querySelectorAll("svg");
        for (var s = 0; s < svgAvatars.length; s++) {
            if (svgAvatars[s].querySelector("image")) {
                var sRect = svgAvatars[s].getBoundingClientRect();
                if (sRect.width >= 30 && sRect.height >= 30 && !svgAvatars[s].classList.contains("xr-avatar-ring")) {
                    svgAvatars[s].classList.add("xr-avatar-ring");
                }
            }
        }
    }

    // পিসির ইনলাইন পজিশন/সাইজ স্টাইল পরিষ্কার করা যাতে ২-কলাম গ্রিড ভাঙতে না পারে
    function findParticipantTile(mediaEl, callRoot) {
        var candidate = null;
        var current = mediaEl.parentElement;

        for (var step = 0; step < 7 && current && current !== callRoot; step++) {
            if (current.classList && current.classList.contains("xr-call-controls-bar")) break;
            if (isIgnoredElement(current)) break;

            var rect = current.getBoundingClientRect();
            if (rect.width >= 75 && rect.height >= 75) {
                // যদি এর ভেতরে ১টির বেশি মানুষের আলাদা মিডিয়া থাকে, তাহলে আগেরটাই আসল টাইল
                var innerVideos = current.querySelectorAll("video").length;
                var innerAvatars = 0;
                var imgs = current.querySelectorAll("img");
                for (var i = 0; i < imgs.length; i++) {
                    if (isValidProfileImg(imgs[i])) innerAvatars++;
                }
                if (innerAvatars === 0) {
                    innerAvatars = current.querySelectorAll("svg image").length;
                }

                if (innerVideos > 1 || innerAvatars > 1) {
                    break;
                }
                candidate = current;
            }
            current = current.parentElement;
        }
        return candidate;
    }

    // ৭. কলের মূল লেআউট ও ২-কলামের মোবাইল গ্রিড সাজানো
    function enhanceCallLayout() {
        if (isMutatingDom) return;
        isMutatingDom = true;

        try {
            enforceMobileViewport();
            injectStyles();

            var active = isCallScreenActive();
            if (!active) {
                document.documentElement.classList.remove("xr-in-call");
                return;
            }

            if (!document.documentElement.classList.contains("xr-in-call")) {
                document.documentElement.classList.add("xr-in-call");
            }

            var callRoot = findCallRoot();
            if (!callRoot) return;

            // কলের কন্ট্রোল বার আলাদা রাখা
            var toolbars = callRoot.querySelectorAll('[role="toolbar"], [aria-label*="Call controls" i]');
            for (var t = 0; t < toolbars.length; t++) {
                toolbars[t].classList.add("xr-call-controls-bar");
            }

            // মেম্বার লিস্ট ভিউ থাকলে মোবাইল ফিট রাখা
            var lists = callRoot.querySelectorAll('[role="list"]');
            for (var l = 0; l < lists.length; l++) {
                if (!isIgnoredElement(lists[l])) {
                    lists[l].classList.add("xr-mobile-list-panel");
                }
            }

            // সব পার্টিসিপেন্টের ছবি/ভিডিও খুঁজে বের করা
            var mediaEls = callRoot.querySelectorAll('img[src*="fbcdn"], img[alt], video, svg image');
            var parentMap = new Map();

            for (var i = 0; i < mediaEls.length; i++) {
                var el = mediaEls[i];
                if (isIgnoredElement(el)) continue;
                if (el.tagName === "IMG" && !isValidProfileImg(el)) continue;

                var rectEl = el.tagName.toLowerCase() === "image" ? el.closest("svg") || el : el;
                var rect = rectEl.getBoundingClientRect();
                if (rect.width < 26 || rect.height < 26) continue;

                var chosenTile = findParticipantTile(rectEl, callRoot);
                if (chosenTile && chosenTile.parentElement && !isIgnoredElement(chosenTile)) {
                    var parent = chosenTile.parentElement;
                    if (!parentMap.has(parent)) {
                        parentMap.set(parent, new Set());
                    }
                    parentMap.get(parent).add(chosenTile);
                }
            }

            // পিসির একাধিক Row থাকলে সেগুলোকে ভেঙে একক ২-কলাম গ্রিডে রূপান্তর করা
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
                        for (var r = 0; r < rows.length; r++) {
                            rows[r].parent.classList.remove("xr-call-grid-active");
                            rows[r].parent.classList.add("xr-call-row-unwrap");
                            rows[r].tiles.forEach(function (tile) {
                                applyTileDecoration(tile);
                            });
                        }
                    }
                });
            }

            // সরাসরি গ্রিড কন্টেইনারগুলোর জন্য ২-কলাম গ্রিড অ্যাক্টিভ করা
            parentMap.forEach(function (tilesSet, gridParent) {
                if (gridParent.classList.contains("xr-call-row-unwrap")) return;
                if (tilesSet.size >= 2 || (tilesSet.size === 1 && callRoot.querySelector("video"))) {
                    gridParent.classList.add("xr-call-grid-active");
                    if (tilesSet.size === 1) {
                        gridParent.classList.add("xr-single-tile");
                    } else {
                        gridParent.classList.remove("xr-single-tile");
                    }

                    tilesSet.forEach(function (tile) {
                        applyTileDecoration(tile);
                    });
                }
            });
        } catch (err) {
            // এরর হলে যেন কল ডিসকানেক্ট বা স্ক্রিন ক্র্যাশ না করে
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
