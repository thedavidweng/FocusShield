// Focus Detection Blocker
// Hides blur, focus, visibility, mouse-leave and hasFocus state from the page.

(function () {
    'use strict';

    const eventProps = [
        { obj: window, props: ['onblur', 'onfocus', 'onmouseleave', 'onmouseout'] },
        { obj: document, props: ['onvisibilitychange', 'onwebkitvisibilitychange', 'onmouseleave', 'onmouseout'] }
    ];

    eventProps.forEach(({ obj, props }) => {
        props.forEach(prop => {
            try {
                Object.defineProperty(obj, prop, {
                    get: () => null,
                    set: () => {},
                    configurable: true,
                    enumerable: true
                });
            } catch (e) {
                console.error(`Failed to intercept ${prop}:`, e);
            }
        });
    });

    const originalAddEventListener = EventTarget.prototype.addEventListener;

    EventTarget.prototype.addEventListener = function (type, listener, options) {
        if (this === window && (type === 'blur' || type === 'focus')) {
            return;
        }

        if (this === document && (type === 'visibilitychange' || type === 'webkitvisibilitychange')) {
            return;
        }

        if ((this === window || this === document || this === document.body || this === document.documentElement) &&
            (type === 'mouseleave' || type === 'mouseout')) {
            return;
        }

        return originalAddEventListener.call(this, type, listener, options);
    };

    try {
        Object.defineProperties(Document.prototype, {
            hidden: { get: () => false, configurable: true },
            visibilityState: { get: () => 'visible', configurable: true },
            webkitHidden: { get: () => false, configurable: true },
            webkitVisibilityState: { get: () => 'visible', configurable: true }
        });
    } catch (e) {
        console.error('Failed to fake document visibility state:', e);
    }

    try {
        document.hasFocus = () => true;
        Document.prototype.hasFocus = () => true;
    } catch (e) {
        console.error('Failed to fake hasFocus:', e);
    }
})();
