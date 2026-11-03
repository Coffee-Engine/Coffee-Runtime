import { Script } from "../../runtime/scripts.mjs";

export default class extends Script {
    initilize() {
        console.log("Hello spinny world");
    }

    update(target, args) {
        target.rotation += args.delta;
    }
}