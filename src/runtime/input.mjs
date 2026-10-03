export class InputManager {
    //Initilize input holders
    keyboard = { clicked: {}, held: {} };
    mouse = { clicked: {}, held: {}, x: 0, y: 0, deltaX: 0, deltaY:0, wheelX: 0, wheelY: 0};

    //Interaces
    keyPressed(key) { return (this.keyboard.clicked[key || ""] || false); }
    keyDown(key) { return (this.keyboard.held[key || ""] || false); }
    mouseClicked(button) { return (this.mouse.clicked[button | 0] || false); }
    mouseDown(button) { return (this.mouse.held[button | 0] || false); }

    constructor(active) {
        //Get active state
        active = active != false;
        this.active = active;

        //Get key input
        document.body.addEventListener("keydown", event => {
            //Stop if we aren't active
            if (this.shouldBeInactive(event)) return;
            let key = (event.key == " ") ? "space" : event.key.toLowerCase();

            this.keyboard.clicked[key] = true;
            this.keyboard.held[key] = true;
        }, { passive: false });
        document.body.addEventListener("keyup", event => {
            if (this.shouldBeInactive(event)) return;
            let key = (event.key == " ") ? "space" : event.key.toLowerCase();

            this.keyboard.held[key] = false;
        }, { passive: false });

        //Get mouse movement
        document.body.addEventListener("mousemove", event => {
            if (this.shouldBeInactive(event)) return;
            this.mouse.x = event.clientX;
            this.mouse.y = event.clientY;

            this.mouse.deltaX = event.movementX;
            this.mouse.deltaY = event.movementY;
        }, { passive: false });

        //Get mouse buttons
        document.body.addEventListener("mousedown", event => { 
            if (this.shouldBeInactive(event)) return;
            this.mouse.clicked[event.button] = true;
            this.mouse.held[event.button] = true;
        }, { passive: false });

        document.body.addEventListener("mouseup", event => {
            if (this.shouldBeInactive(event)) return;
            this.mouse.held[event.button] = false;
        }, { passive: false });

        document.body.addEventListener("wheel", event => {
            if (this.shouldBeInactive(event)) return;
            this.mouse.wheelX = event.deltaX;
            this.mouse.wheelY = event.deltaY;
        }, { passive: false });

        //Just, stuff stuff from happening
        document.body.addEventListener("contextmenu", event => { this.shouldBeInactive(event); }, { passive: false });
    }

    //Stop if we are active
    shouldBeInactive(event) {
        if (!this.active) return true;
        event.preventDefault();
        event.stopImmediatePropagation();
        return false;
    }

    update() {
        for (let keyID in this.keyboard.held) { this.keyboard.clicked[keyID] = false; }
        for (let keyID in this.mouse.held) { this.mouse.clicked[keyID] = false; }

        //Reset mouse deltas
        this.mouse.deltaX = 0;
        this.mouse.deltaY = 0;
        
        this.mouse.wheelX = 0;
        this.mouse.wheelY = 0;
    }
}