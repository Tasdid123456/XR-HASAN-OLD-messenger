(function () {
    "use strict";

    if (window.__XR_HASAN_CALL_BG_ACTIVE__) return;
    window.__XR_HASAN_CALL_BG_ACTIVE__ = true;

    // ১. পুরো অ্যাপে মোবাইল ফোনের ভিউপোর্ট ঠিক রাখা
    function enforceViewport() {
        var head = document.head || document.documentElement;
        if (!head) return;

        var meta = document.querySelector('meta[name="viewport"]');
        if (!meta) {
            meta = document.createElement("meta");
            meta.name = "viewport";
            head.appendChild(meta);
        }

        var targetContent = "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no";
        if (meta.getAttribute("content") !== targetContent) {
            meta.setAttribute("content", targetContent);
        }
    }

    // ২. অটো ব্যাকগ্রাউন্ড ও অ্যান্ড্রয়েড মোবাইল কল লিস্টের CSS ইনজেক্ট করা
    function injectStyles() {
        if (document.getElementById("xr-hasan-call-style")) return;

        var style = document.createElement("style");
        style.id = "xr-hasan-call-style";
        style.textContent = `
            html, body {
                max-width: 100vw !important;
                overflow-x: hidden !important;
            }

            /* শুধুমাত্র কলে উঠলেই ফুল ডার্ক ব্যাকগ্রাউন্ড ও মোবাইল ফ্রেম অ্যাক্টিভ হবে */
            html.xr-in-call,
            html.xr-in-call body {
                background: radial-gradient(circle at 25% 15%, #182238 0%, #0b0e14 60%, #05070b 100%) !important;
                background-color: #0b0e14 !important;
                width: 100% !important;
                max-width: 100vw !important;
                overflow-x: hidden !important;
            }

            html.xr-in-call [role="main"],
            html.xr-in-call [role="dialog"] {
                max-width: 100vw !important;
                min-width: 0 !important;
                width: 100% !important;
                background-color: transparent !important;
                box-sizing: border-box !important;
            }

            @media (max-width: 768px) {
                div[role="banner"], div[role="navigation"] {
                    max-width: 100vw !important;
                }
            }

            /* পিসির রো-র‍্যাপার ভেঙে এক গ্রিডে আনার জন্য */
            html.xr-in-call .xr-call-row-unwrap {
                display: contents !important;
            }

            /* অ্যান্ড্রয়েড মোবাইল ফোনের মতো ২-কলামের কল লিস্ট গ্রিড */
            html.xr-in-call .xr-call-grid-active {
                position: relative !important;
                display: grid !important;
                grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
                grid-auto-rows: minmax(168px, auto) !important;
                gap: 8px !important;
                padding: 10px 8px 96px 8px !important;
                margin: 0 auto !important;
                width: 100% !important;
                max-width: 100vw !important;
                min-width: 0 !important;
                height: auto !important;
                max-height: calc(100vh - 80px) !important;
                box-sizing: border-box !important;
                align-content: start !important;
                justify-items: stretch !important;
                overflow-y: auto !important;
                overflow-x: hidden !important;
                -webkit-overflow-scrolling: touch !important;
                transform: none !important;
            }

            /* ১-টু-১ কলে শুধু ১ জন রিমোট মেম্বার থাকলে পুরো স্ক্রিনজুড়ে সুন্দর কার্ড */
            html.xr-in-call .xr-call-grid-active.xr-single-tile {
                grid-template-columns: minmax(0, 1fr) !important;
            }

            html.xr-in-call .xr-call-grid-active.xr-single-tile > .xr-call-tile {
                min-height: 280px !important;
            }

            /* প্রতিটি পার্টিসিপেন্টের মোবাইল কল টাইল (পিসির পজিশন রিসেটসহ) */
            html.xr-in-call .xr-call-tile {
                position: relative !important;
                top: auto !important;
                left: auto !important;
                right: auto !important;
                bottom: auto !important;
                inset: auto !important;
                transform: none !important;
                border-radius: 18px !important;
                overflow: hidden !important;
                background-color: #131720 !important;
                border: 1px solid rgba(255, 255, 255, 0.14) !important;
                min-height: 168px !important;
                min-width: 0 !important;
                width: 100% !important;
                height: auto !important;
                max-width: none !important;
                max-height: none !important;
                flex: none !important;
                margin: 0 !important;
                display: flex !important;
                flex-direction: column !important;
                align-items: center !important;
                justify-content: center !important;
                box-sizing: border-box !important;
                box-shadow: 0 6px 18px rgba(0, 0, 0, 0.48) !important;
            }

            /* প্রতিটি মেম্বারের নিজস্ব অটো কল ব্যাকগ্রাউন্ড ওয়ালপেপার */
            .xr-bg-wallpaper {
                position: absolute !important;
                top: 0 !important;
                left: 0 !important;
                right: 0 !important;
                bottom: 0 !important;
                width: 100% !important;
                height: 100% !important;
                background-size: cover !important;
                background-position: center center !important;
                background-repeat: no-repeat !important;
                filter: blur(1.5px) brightness(0.68) contrast(1.08) !important;
                transform: scale(1.08) !important;
                z-index: 0 !important;
                pointer-events: none !important;
            }

            /* নামের লেখা পরিষ্কার দেখানোর জন্য নিচে হালকা ডার্ক শেড */
            .xr-bg-wallpaper::after {
                content: "" !important;
                position: absolute !important;
                inset: 0 !important;
                background: linear-gradient(to top, rgba(5, 8, 15, 0.85) 0%, rgba(5, 8, 15, 0.15) 55%, rgba(5, 8, 15, 0.35) 100%) !important;
            }

            html.xr-in-call .xr-call-tile > *:not(.xr-bg-wallpaper) {
                position: relative !important;
                z-index: 2 !important;
            }

            /* ভিডিও অন করলে ব্যাকগ্রাউন্ডের ওপর ফুল কভার হবে */
            html.xr-in-call .xr-call-tile video {
                position: absolute !important;
                top: 0 !important;
                left: 0 !important;
                width: 100% !important;
                height: 100% !important;
                object-fit: cover !important;
                z-index: 1 !important;
            }

            /* প্রোফাইল অ্যাভাটারে সবুজ গ্লোয়িং রিং */
            .xr-avatar-ring {
                border: 3px solid #18e094 !important;
                box-shadow: 0 0 14px rgba(24, 224, 148, 0.82) !important;
                border-radius: 50% !important;
                background-color: #0b0e14 !important;
            }

            /* কলের ভেতরে 'Participants' বা মেম্বার লিস্ট প্যানেল ওপেন করলে মোবাইলের মতো দেখাবে */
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

            /* নিচের কল কন্ট্রোল বার (Mute/End Call) মোবাইলের নিচে সুন্দরভাবে ফিট রাখা */
            html.xr-in-call .xr-call-controls-bar {
                max-width: 100vw !important;
                box-sizing: border-box !important;
                z-index: 50 !important;
            }
        `;
        (document.head || document.documentElement).appendChild(style);
    }

    // ৩. ইউজার কলে আছে কি না তা ইংরেজি, বাংলা ও URL থেকে নিশ্চিত হওয়া
    function isCallScreenActive() {
        var href = (window.location.href || "").toLowerCase();
        if (
            href.indexOf("/groupcall") !== -1 ||
            href.indexOf("/videocall") !== -1 ||
            href.indexOf("call_id=") !== -1
        ) {
            return true;
        }

        var selectors = [
            '[aria-label*="Leave call" i]',
            '[aria-label*="End call" i]',
            '[aria-label*="Decline" i]',
            '[aria-label*="Call controls" i]',
            '[aria-label*="Mute" i]',
            '[aria-label*="Unmute" i]',
            '[aria-label*="Turn off video" i]',
            '[aria-label*="Turn on video" i]',
            '[aria-label*="কল শেষ" i]',
            '[aria-label*="কল ছেড়ে" i]',
            '[aria-label*="মিউট" i]',
            '[aria-label*="ভিডিও" i]',
            '[data-testid*="call" i]'
        ];

        for (var i = 0; i < selectors.length; i++) {
            if (document.querySelector(selectors[i])) return true;
        }
        return false;
    }

    // ৪. কলের মেইন এরিয়া খুঁজে বের করা (যেন সাধারণ চ্যাট লিস্টে কোনো প্রভাব না পড়ে)
    function findCallRoot() {
        var callControl = document.querySelector(
            '[aria-label*="Leave call" i], [aria-label*="End call" i], [aria-label*="Call controls" i], [aria-label*="কল শেষ" i], [aria-label*="কল ছেড়ে" i]'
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

    // ৫. ইমোজি বা আইকন বাদ দিয়ে আসল প্রোফাইল ছবির লিংক বের করা
    function isValidProfileImg(img) {
        if (!img || !img.src) return false;
        var src = img.src;
        if (src.indexOf("data:image/svg") !== -1) return false;
        if (src.indexOf("emoji") !== -1 || src.indexOf("/images/emoji") !== -1) return false;

        var rect = img.getBoundingClientRect();
        if ((rect.width > 0 && rect.width < 22) || (rect.height > 0 && rect.height < 22)) {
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
        if (el.closest('header, nav, [role="navigation"], [role="toolbar"], [aria-label*="Chats" i], [aria-label*="Conversation" i], [aria-label*="Threads" i], [contenteditable="true"]')) {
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

    function applyTileDecoration(tile) {
        tile.classList.add("xr-call-tile");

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
                bgDiv.style.backgroundColor = "#131720";
            }
        } else if (!bgDiv.style.backgroundImage && !bgDiv.style.background) {
            bgDiv.style.background = "linear-gradient(145deg, #1b273d 0%, #0d121d 100%)";
        }

        var avatarImgs = tile.querySelectorAll("img");
        for (var i = 0; i < avatarImgs.length; i++) {
            if (isValidProfileImg(avatarImgs[i])) {
                avatarImgs[i].classList.add("xr-avatar-ring");
            }
        }
    }

    // ৬. কলের মূল লেআউট ও মোবাইল কল লিস্ট সাজানো
    function enhanceCallLayout() {
        try {
            enforceViewport();
            injectStyles();

            var active = isCallScreenActive();
            if (!active) {
                document.documentElement.classList.remove("xr-in-call");
                return;
            }

            document.documentElement.classList.add("xr-in-call");

            var callRoot = findCallRoot();
            if (!callRoot) return;

            // কন্ট্রোল বার সুরক্ষিত রাখা
            var toolbars = callRoot.querySelectorAll('[role="toolbar"], [aria-label*="Call controls" i]');
            for (var t = 0; t < toolbars.length; t++) {
                toolbars[t].classList.add("xr-call-controls-bar");
            }

            // মেম্বার লিস্ট (যদি লিস্ট ভিউ থাকে) মোবাইলের মতো ভার্টিক্যাল করা
            var lists = callRoot.querySelectorAll('[role="list"]');
            for (var l = 0; l < lists.length; l++) {
                if (!isIgnoredElement(lists[l])) {
                    lists[l].classList.add("xr-mobile-list-panel");
                }
            }

            // পার্টিসিপেন্ট টাইল খুঁজে বের করা
            var mediaEls = callRoot.querySelectorAll('img[src*="fbcdn"], img[alt], video, svg image');
            var parentMap = new Map();

            for (var i = 0; i < mediaEls.length; i++) {
                var el = mediaEls[i];
                if (isIgnoredElement(el)) continue;
                if (el.tagName === "IMG" && !isValidProfileImg(el)) continue;

                var rect = el.getBoundingClientRect();
                if (rect.width < 26 || rect.height < 26) continue;

                // নিচ থেকে উপরে গিয়ে আসল পার্টিসিপেন্ট কার্ড খোঁজা
                var chosenTile = null;
                var current = el.parentElement;
                for (var step = 0; step < 6 && current && current !== callRoot; step++) {
                    if (current.classList && current.classList.contains("xr-call-controls-bar")) break;
                    var cRect = current.getBoundingClientRect();
                    if (cRect.width >= 85 && cRect.height >= 85) {
                        chosenTile = current;
                        // যদি এর প্যারেন্ট পুরো স্ক্রিন বা গ্রিড হয়, তাহলে এটাই আসল টাইল
                        if (current.parentElement && current.parentElement.children.length >= 2) {
                            break;
                        }
                    }
                    current = current.parentElement;
                }

                if (chosenTile && chosenTile.parentElement && !isIgnoredElement(chosenTile)) {
                    var parent = chosenTile.parentElement;
                    if (!parentMap.has(parent)) {
                        parentMap.set(parent, new Set());
                    }
                    parentMap.get(parent).add(chosenTile);
                }
            }

            // যদি মেসেঞ্জার পিসির মতো টাইলগুলোকে ২-৩টা আলাদা row div-এ ভাগ করে, তাহলে এক গ্রিডে মার্জ করা
            var multiTileParents = [];
            parentMap.forEach(function (tilesSet, parent) {
                if (tilesSet.size >= 1) {
                    multiTileParents.push({ parent: parent, tiles: tilesSet });
                }
            });

            if (multiTileParents.length > 1) {
                // চেক করি প্যারেন্টগুলো একই গ্র্যান্ডপ্যারেন্টের ভেতরে রো কি না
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

            // সাধারণ সরাসরি গ্রিড প্যারেন্টগুলোর জন্য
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
            // কোনো এরর হলেও যেন অ্যাপের কল স্ক্রিন ক্র্যাশ না করে
        }
    }

    var observerTimer = null;
    var observer = new MutationObserver(function () {
        if (observerTimer) return;
        observerTimer = setTimeout(function () {
            observerTimer = null;
            enhanceCallLayout();
        }, 200);
    });

    if (document.documentElement) {
        observer.observe(document.documentElement, { childList: true, subtree: true });
    }

    window.addEventListener("resize", enhanceCallLayout);
    setInterval(enhanceCallLayout, 1000);
    enhanceCallLayout();
})();
