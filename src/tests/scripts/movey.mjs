import { Script } from "../../runtime/scripts.mjs";

export default class extends Script {
    timer = 0;

    initilize() {
        console.log("Hello movey world");
    }

    update(target, args) {
        this.timer += args.delta;
        target.position.y = Math.sin(this.timer * -2) * 0.5;
    }
}