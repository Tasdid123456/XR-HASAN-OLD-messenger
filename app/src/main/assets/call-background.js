(function () {
    if (window.__XR_HASAN_CALL_BG_ACTIVE__) return;
    window.__XR_HASAN_CALL_BG_ACTIVE__ = true;

    function enforceViewport() {
        var meta = document.querySelector('meta[name="viewport"]');
        if (!meta) {
            meta = document.createElement('meta');
            meta.name = 'viewport';
            document.head.appendChild(meta);
        }
        var targetContent = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no';
        if (meta.getAttribute('content') !== targetContent) {
            meta.setAttribute('content', targetContent);
        }
    }

    function injectStyles() {
        if (document.getElementById('xr-hasan-call-style')) return;
        var style = document.createElement('style');
        style.id = 'xr-hasan-call-style';
        style.textContent = `
            html, body {
                max-width: 100vw !important;
                overflow-x: hidden !important;
                background-color: #0b0e14 !important;
            }

            /* Mobile-friendly chat/login width adjustments */
            @media (max-width: 768px) {
                div[role="banner"], div[role="navigation"] {
                    max-width: 100vw !important;
                }
            }

            /* Always-on Group Call Mobile 2-Column Grid */
            .xr-call-grid-active {
                display: grid !important;
                grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
                grid-auto-rows: minmax(165px, auto) !important;
                gap: 8px !important;
                padding: 8px !important;
                width: 100% !important;
                max-width: 100vw !important;
                box-sizing: border-box !important;
                align-content: start !important;
                justify-items: stretch !important;
                overflow-y: auto !important;
            }

            .xr-call-tile {
                position: relative !important;
                border-radius: 18px !important;
                overflow: hidden !important;
                background-color: #131720 !important;
                border: 1px solid rgba(255, 255, 255, 0.12) !important;
                min-height: 168px !important;
                aspect-ratio: 1 / 1.06 !important;
                width: 100% !important;
                height: auto !important;
                max-width: none !important;
                max-height: none !important;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45) !important;
            }

            .xr-bg-wallpaper {
                position: absolute !important;
                inset: 0 !important;
                width: 100% !important;
                height: 100% !important;
                background-size: cover !important;
                background-position: center center !important;
                background-repeat: no-repeat !important;
                filter: brightness(0.75) contrast(1.05) !important;
                z-index: 0 !important;
                pointer-events: none !important;
            }

            .xr-call-tile > *:not(.xr-bg-wallpaper) {
                position: relative !important;
                z-index: 2 !important;
            }

            .xr-call-tile video {
                position: absolute !important;
                inset: 0 !important;
                width: 100% !important;
                height: 100% !important;
                object-fit: cover !important;
                z-index: 1 !important;
            }

            .xr-avatar-ring {
                border: 3px solid #18e094 !important;
                box-shadow: 0 0 14px rgba(24, 224, 148, 0.8) !important;
                border-radius: 50% !important;
                background-color: #0b0e14 !important;
            }
        `;
        (document.head || document.documentElement).appendChild(style);
    }

    function extractImageUrl(tile) {
        var imgs = tile.querySelectorAll('img');
        for (var i = 0; i < imgs.length; i++) {
            var img = imgs[i];
            if (img.src && img.src.indexOf('data:image/svg') === -1 && (img.naturalWidth >= 24 || img.width >= 24 || img.src.indexOf('fbcdn') !== -1)) {
                return img.src;
            }
        }
        var svgImgs = tile.querySelectorAll('image');
        for (var j = 0; j < svgImgs.length; j++) {
            var href = svgImgs[j].getAttribute('xlink:href') || svgImgs[j].getAttribute('href');
            if (href) return href;
        }
        return null;
    }

    function isCallScreenActive() {
        var selectors = [
            '[aria-label*="Leave call" i]',
            '[aria-label*="End call" i]',
            '[aria-label*="Decline" i]',
            '[aria-label*="Mute" i]',
            '[aria-label*="Turn off video" i]',
            '[aria-label*="Turn on video" i]'
        ];
        for (var i = 0; i < selectors.length; i++) {
            if (document.querySelector(selectors[i])) return true;
        }
        return false;
    }

    function enhanceCallLayout() {
        enforceViewport();
        injectStyles();

        if (!isCallScreenActive()) return;

        // Find participant tiles inside active call container
        var allImgs = document.querySelectorAll('img[src*="fbcdn"], img[alt], video');
        var candidateParents = new Map();

        allImgs.forEach(function (el) {
            if (el.closest('header, nav, [role="navigation"]')) return;
            var rect = el.getBoundingClientRect();
            if (rect.width < 28 || rect.height < 28) return;

            var tile = el.closest('div[data-testid], div[role="listitem"], div[class]');
            if (!tile) return;

            // Walk up up to 4 levels to find tile container
            var current = el.parentElement;
            for (var step = 0; step < 5 && current; step++) {
                var cRect = current.getBoundingClientRect();
                if (cRect.width >= 90 && cRect.height >= 90 && cRect.width < window.innerWidth * 0.95) {
                    tile = current;
                    break;
                }
                current = current.parentElement;
            }

            if (tile && tile.parentElement) {
                var parent = tile.parentElement;
                if (!candidateParents.has(parent)) {
                    candidateParents.set(parent, new Set());
                }
                candidateParents.get(parent).add(tile);
            }
        });

        candidateParents.forEach(function (tilesSet, gridParent) {
            if (tilesSet.size >= 2) {
                gridParent.classList.add('xr-call-grid-active');

                tilesSet.forEach(function (tile) {
                    tile.classList.add('xr-call-tile');

                    var bgUrl = extractImageUrl(tile);
                    var bgDiv = tile.querySelector(':scope > .xr-bg-wallpaper');
                    if (!bgDiv) {
                        bgDiv = document.createElement('div');
                        bgDiv.className = 'xr-bg-wallpaper';
                        tile.insertBefore(bgDiv, tile.firstChild);
                    }

                    if (bgUrl) {
                        var expectedBg = 'url("' + bgUrl + '")';
                        if (bgDiv.style.backgroundImage !== expectedBg) {
                            bgDiv.style.backgroundImage = expectedBg;
                        }
                    } else if (!bgDiv.style.background) {
                        bgDiv.style.background = 'linear-gradient(145deg, #162033 0%, #0d121d 100%)';
                    }

                    // Add glowing emerald ring to avatar images
                    var avatarImgs = tile.querySelectorAll('img');
                    avatarImgs.forEach(function (img) {
                        if (img.src && img.src.indexOf('fbcdn') !== -1) {
                            img.classList.add('xr-avatar-ring');
                        }
                    });
                });
            }
        });
    }

    var observerTimer = null;
    var observer = new MutationObserver(function () {
        if (observerTimer) return;
        observerTimer = setTimeout(function () {
            observerTimer = null;
            enhanceCallLayout();
        }, 250);
    });

    if (document.documentElement) {
        observer.observe(document.documentElement, { childList: true, subtree: true });
    }

    setInterval(enhanceCallLayout, 1000);
    enhanceCallLayout();
})();
