export class timer {
    #start = Date.now();
    #end = Date.now();
    #length = 0;
    
    //Just makin a timer :)
    get start() { return this.#start; }
    get end() { return this.#end; }
    get length() { return this.#length; }

    calculateLength() {
        this.#length = (this.end - this.start) / 1000;
        return this.#length;
    }

    clockStart() {
        this.#start = Date.now();
        if (this.end < this.start) this.#end = this.start;
        this.calculateLength();
    }

    clockEnd() {
        this.#end = Date.now();
        if (this.end < this.start) this.#end = this.start;
        this.calculateLength();

        return this.length;
    }
}

//Now for code management
let timers = {};

//Simple functiosn for timer management
export function startTimer(id) {
    if (!timers[id]) timers[id] = new timer();
    timers[id].clockStart();
}

export function endTimer(id) {
    if (!timers[id]) timers[id] = new timer();
    return timers[id].clockEnd();
}

export function removeTimer(id) {
    if (!timers[id]) return;
    //Just get the length of the timer before removal.
    const length = timers[id].length;

    delete timers[id];
    return length;
}

export function timerLength(id) {
    if (!timers[id]) return 0;
    return timers[id].length;
}

export function getTimers() { return Object.keys(timers); }