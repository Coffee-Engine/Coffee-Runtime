CoffeeEngine.runtime.startVSyncLoop();
CoffeeEngine.renderer.resize(640, 480);

const sc = CoffeeEngine.runtime.spawnNode("scene");
const spr = CoffeeEngine.runtime.spawnNode("sprite2D");
spr.parent = sc;