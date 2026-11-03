CoffeeEngine.runtime.startVSyncLoop();
CoffeeEngine.renderer.resize(640, 480);

const sc = CoffeeEngine.runtime.spawnNode("scene");
const spr = CoffeeEngine.runtime.spawnNode("sprite2D");
const spr2 = CoffeeEngine.runtime.spawnNode("sprite2D");
spr.parent = sc;
spr2.parent = sc;

window.spr = spr;
window.spr2 = spr2;