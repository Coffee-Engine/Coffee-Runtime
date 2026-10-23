const events = {
    preUpdate: [],
    update: [],
    postUpdate: [],

    preDraw: [],
    draw: [],
    postDraw: [],

    parentChanged: []
};

export function validEvents() { return Object.keys(events); }

export function addEventListener(event, callback) {
    if (events[event] && typeof callback == "function") events[event].push(callback);
}

export function hasEventListener(event, callback) {
    if (events[event] && typeof callback == "function") 
        return events[event].indexOf(callback) > -1;

    return false;
}

export function removeEventListener(event, callback) {
    if (events[event] && typeof callback == "function") {
        const callbackPosition = events[event].indexOf(callback);
        if (callbackPosition > -1) events.event.splice(callbackPosition, 1);
    }
}

//For sending events
export function sendEvent(event, data) {
    if (events[event]) {
        //Force data to be an object
        if (typeof data != "object") data = {};

        //Cycle through all callbacks related to the event
        let callbacks = events[event];
        for (let i = 0; i < callbacks.length; i++) { callbacks[i](data); }
    }
}