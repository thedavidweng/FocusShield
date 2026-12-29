// Fullscreen Detection Blocker
// Hides fullscreen state and events from the page without disabling fullscreen itself.

(function () {
    'use strict';

    const fullscreenProps = {
        fullscreenElement: null,
        webkitFullscreenElement: null,
        webkitCurrentFullScreenElement: null,
        mozFullScreenElement: null,
        msFullscreenElement: null,
        fullscreen: false,
        webkitIsFullScreen: false,
        webkitFullScreen: false,
        mozFullScreen: false,
        msFullscreen: false,
        fullscreenEnabled: true,
        webkitFullscreenEnabled: true,
        mozFullScreenEnabled: true,
        msFullscreenEnabled: true
    };

    Object.entries(fullscreenProps).forEach(([prop, value]) => {
        try {
            Object.defineProperty(Document.prototype, prop, {
                get: () => value,
                configurable: true
            });
        } catch (e) {
            console.error(`Failed to intercept document.${prop}:`, e);
        }
    });

    const handlerProps = [
        'onfullscreenchange',
        'onwebkitfullscreenchange',
        'onmozfullscreenchange',
        'onMSFullscreenChange',
        'onfullscreenerror',
        'onwebkitfullscreenerror',
        'onmozfullscreenerror',
        'onMSFullscreenError'
    ];

    handlerProps.forEach(prop => {
        try {
            Object.defineProperty(Document.prototype, prop, {
                get: () => null,
                set: () => {},
                configurable: true
            });
        } catch (e) {
            console.error(`Failed to intercept document.${prop}:`, e);
        }
    });

    const blockedEvents = new Set([
        'fullscreenchange',
        'webkitfullscreenchange',
        'mozfullscreenchange',
        'MSFullscreenChange',
        'fullscreenerror',
        'webkitfullscreenerror',
        'mozfullscreenerror',
        'MSFullscreenError'
    ]);

    const originalAddEventListener = EventTarget.prototype.addEventListener;

    EventTarget.prototype.addEventListener = function (type, listener, options) {
        if (blockedEvents.has(type)) {
            return;
        }
        return originalAddEventListener.call(this, type, listener, options);
    };
})();
