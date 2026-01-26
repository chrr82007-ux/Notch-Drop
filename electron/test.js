// WORKAROUND: Access Electron's built-in modules despite npm package shadowing
// The npm 'electron' package exports the exe path, but Electron's runtime
// should provide the actual module. We need to bypass the local resolution.

const Module = require('module');

// Store the original _load
const originalLoad = Module._load;

// Intercept module loading for 'electron' specifically
Module._load = function (request, parent, isMain) {
    if (request === 'electron') {
        // First try the original load to see what happens
        const result = originalLoad.call(this, request, parent, isMain);

        // If we got a string (the exe path from npm package), we need to find the real module
        if (typeof result === 'string') {
            // Electron's internal modules are compiled into the binary
            // They're accessible via native module loading
            // Let's try loading from the built-in module list
            try {
                // Access Electron's native module through process binding
                const electronBinding = process._linkedBinding('electron_common_electron_module');
                if (electronBinding && electronBinding.app) {
                    return electronBinding;
                }
            } catch (e) {
                // Fallback: try accessing through the node:electron pseudo-protocol (Electron 26+)
                try {
                    return require('node:electron');
                } catch (e2) {
                    console.error('Cannot access Electron built-in modules:', e2.message);
                }
            }
        }

        return result;
    }
    return originalLoad.call(this, request, parent, isMain);
};

// Now try requiring electron
const electron = require('electron');
console.log('After workaround, electron:', typeof electron);

// Check if we have the app object
if (electron && typeof electron === 'object' && electron.app) {
    console.log('SUCCESS! electron.app available:', typeof electron.app);
} else {
    console.log('Still getting:', electron);

    // Last resort: check if app is on process
    console.log('Trying process._linkedBinding...');
    try {
        const bindings = process.binding('electron');
        console.log('process.binding("electron"):', bindings);
    } catch (e) {
        console.log('process.binding failed:', e.message);
    }
}
