CoffeeEngine.runtime.startVSyncLoop();
CoffeeEngine.renderer.resize(640, 480);
CoffeeEngine.runtime.addEventListener("draw", () => {
	const t = Date.now() / 1000;
	
	CoffeeEngine.renderer.draw("shape", {
		startPosition: new CoffeeEngine.Vector3(0, 0, 0),
		startColor: Color.red,
		startWidth: 0.0,

		endPosition: new CoffeeEngine.Vector3(Math.sin(t), Math.cos(t), 0),
		endColor: Color.green,
		endWidth: 0.2,

		isLine: true
	});
	
	CoffeeEngine.renderer.draw("shape", {
		startPosition: new CoffeeEngine.Vector3(0, 0, 0),
		startColor: Color.red,
		startWidth: 0.0,

		endPosition: new CoffeeEngine.Vector3(-Math.sin(t), -Math.cos(t), 0),
		endColor: Color.blue,
		endWidth: 0.1,

		isLine: true
	});
	
	CoffeeEngine.renderer.draw("shape", {
		startPosition: new CoffeeEngine.Vector3(0, 0, 0),
		startColor: Color.red,
		startWidth: 0.05,

		endPosition: new CoffeeEngine.Vector3(-Math.cos(t), Math.sin(t), 0),
		endColor: Color.yellow,
		endWidth: 0.05,

		isLine: true,
		isSquare: true
	});
	
	CoffeeEngine.renderer.draw("shape", {
		startPosition: new CoffeeEngine.Vector3(0, 0, 0),
		startColor: Color.red,
		startWidth: 0.0,

		endPosition: new CoffeeEngine.Vector3(Math.cos(t), -Math.sin(t), 0),
		endColor: Color.purple,
		endWidth: 0.3,

		isLine: true,
		isSquare: true
	});
})