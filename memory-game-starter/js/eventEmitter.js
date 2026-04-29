// ============================================================================
// eventEmitter.js — Pub/Sub factory (Observer Pattern core)
// ============================================================================
//
// WHAT THIS IS
//   A reusable event bus. The game service uses this to notify the UI layer
//   about state changes without ever touching the DOM. The UI layer uses
//   this to subscribe to events it cares about.
//
// OBSERVER PATTERN — why this matters
//   The service (subject) does not know who is listening. The UI (observer)
//   does not know how the service computes state. They communicate only
//   through named events and payloads. This is the contract you must respect.
//
// REQUIREMENTS
//   - No classes. Factory function + closure only.
//   - No `this`.
//   - Multiple listeners per event name must be supported.
//   - `off` must remove only the specific listener passed in, not all
//     listeners for that event.
//   - `emit` must call every listener for the event with the given payload.
//   - If `emit` is called for an event that has no listeners, it should
//     silently do nothing (no errors).
//   - Listener errors must not prevent other listeners from running.
//
// PUBLIC API (do not change these signatures)
//   const bus = createEventEmitter();
//   bus.on(eventName, listenerFn);     // subscribe
//   bus.off(eventName, listenerFn);    // unsubscribe
//   bus.emit(eventName, payload);      // notify all subscribers
//
// HINT
//   The internal store is a plain object whose keys are event names and
//   whose values are arrays of listener functions. The object lives in
//   closure — never expose it.
// ============================================================================

export function createEventEmitter() {
  // Private listeners store: maps event name → array of listeners
  const listeners = Object.create(null);

  function on(eventName, listener) {
    // Validate that listener is a function
    if (typeof listener !== 'function') {
      throw new TypeError('Listener must be a function');
    }

    // If no array exists yet for eventName, create one
    if (!listeners[eventName]) {
      listeners[eventName] = [];
    }

    // Push listener into the array
    listeners[eventName].push(listener);
  }

  function off(eventName, listener) {
    // If there is no array for eventName, return quietly
    if (!listeners[eventName]) {
      return;
    }

    // Filter out only the matching listener reference
    // Create a new array to avoid mutating during concurrent emit iteration
    listeners[eventName] = listeners[eventName].filter(
      fn => fn !== listener
    );
  }

  function emit(eventName, payload) {
    // If no listeners are registered for eventName, return
    if (!listeners[eventName]) {
      return;
    }

    // Call every listener with payload
    // Wrap each call in try/catch so one bad listener doesn't break others
    for (const listener of listeners[eventName]) {
      try {
        listener(payload);
      } catch (error) {
        console.error(`Error in listener for event "${eventName}":`, error);
      }
    }
  }

  // Public interface — factory return value. Notice how the internal
  // store is not exposed; it is sealed inside this closure.
  return Object.freeze({ on, off, emit });
}
