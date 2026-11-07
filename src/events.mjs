export class EventManager {
    #events = {};

    constructor(events) {
        //Make sure events are valid, then register them
        if (Array.isArray(events)) for (let i = 0; i < events.length; i++) {
            this.#events[`${events[i]}`] = [];
        }
    }

    validEvents() { return Object.keys(this.#events); }

    addEventListener(event, callback) {
        if (this.#events[event] && typeof callback == "function")
            this.#events[event].push(callback);
    }

    hasEventListener(event, callback) {
        if (this.#events[event] && typeof callback == "function") 
            return this.#events[event].indexOf(callback) > -1;

        return false;
    }

    removeEventListener(event, callback) {
        if (this.#events[event] && typeof callback == "function") {
            const callbackPosition = this.#events[event].indexOf(callback);
            if (callbackPosition > -1) this.#events[event].splice(callbackPosition, 1);
        }
    }

    //For sending events
    sendEvent(event, data) {
        if (this.#events[event]) {
            //Force data to be an object
            if (typeof data != "object") data = {};

            //Cycle through all callbacks related to the event
            let callbacks = this.#events[event];
            for (let i = 0; i < callbacks.length; i++) { callbacks[i](data); }
        }
    }
}