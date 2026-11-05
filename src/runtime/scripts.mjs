const scripts = {};

export class Script {
    constructor(target) {
        if (!target) delete this;
        else this.initilize(target);
    }

    initilize(target) {}
    update(target, args) {}
    draw(target, args) {}
    dispose(target) {}

    getProperties() { return {}; }
}

export function loadScript(url) {
    return new Promise(async (resolve, reject) => {
        if (!url.endsWith(".mjs")) return resolve(null);
        if (scripts[url]) return resolve(scripts[url]);

        const importedClass = await import(url);
        if (!(importedClass.default.prototype instanceof Script)) {
            return resolve(null);
        }

        scripts[url] = importedClass.default;
        resolve(scripts[url]);
    });
}

export function unloadScript(url) { if (scripts[url]) delete scripts[url]; }

export function getScript(url) {
    if (scripts[url]) return scripts[url];
    return null;
}

export function getScripts(url) { Object.keys(scripts); }
