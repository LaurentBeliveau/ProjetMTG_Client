const listeners = new Set();

export function subscribeToUnauthorized(callback) {
    listeners.add(callback);
    return () => listeners.delete(callback);
}

export function notifyUnauthorized() {
    listeners.forEach((callback) => {
        try {
            callback();
        } catch (error) {
            console.error("Failed to run unauthorized callback:", error);
        }
    });
}
