import { DS } from "../main.mjs";

export class projector {
    #matrix
    get matrix() { return this.#matrix; }
    
    constructor(scale, isOrthographic) {
        this.scale = scale;
        this.isOrthographic = isOrthographic
    }
}