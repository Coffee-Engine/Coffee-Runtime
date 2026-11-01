import { DS, canvas } from "./main.mjs";

export class Projection {
    //Scaling, either FOV or Orthographic scale
    #scale = 1;
    set scale(v) { this.#scale = DS.cleanNumber(v); this.updateMatrix(this.#width, this.#height); } 
    get scale() { return this.#scale; }

    //Near, for projection or other potential projector types
    #near = 0.05;
    set near(v) { this.#near = DS.cleanNumber(v); this.updateMatrix(this.#width, this.#height); } 
    get near() { return this.#near; }

    //Othrographacy
    #orthographic = false;
    set orthographic(v) { this.#orthographic = (v == true); this.updateMatrix(this.#width, this.#height); }
    get orthographic() { return this.#orthographic; }

    //The actual matrix, make sure this is type checked
    #matrix = DS.Matrix4.identity();
    set matrix(v) {
        if (DS.existsAndIs(v, DS.Matrix4)) this.#matrix = v;
        else this.#matrix = DS.Matrix4.identity();
    }
    get matrix() { return this.#matrix; }

    #width = 0;
    #height = 0;

    constructor(scale, orthographic) {
        this.scale = scale;
        this.orthographic = orthographic;

        this.updateMatrix(canvas.width, canvas.height);
    }

    updateMatrix(width, height) {
        this.#width = width;
        this.#height = height;

        const aspect = width/height;
        if (this.#orthographic) this.matrix = DS.Matrix4.orthographic(this.scale, aspect);
        else this.matrix = DS.Matrix4.projection(this.scale, aspect, this.near);
    }
}

const projections = {};

//Just standard get/set projections
export function registerProjection(id, projection) {
    if (
        DS.existsAndIs(projection, Projection) &&
        !projections[id]
    ) projections[id] = projection;
}

export function getProjection(id) {
    if (projections[id]) return projections[id];
    return null;
}

export function getProjectionMatrix(id) {
    if (projections[id]) return projections[id].matrix;
    return DS.Matrix4.identity();
}

export function getProjections() { return Object.keys(projections); }