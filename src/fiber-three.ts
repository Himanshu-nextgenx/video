// Fiber 9 reads the Clock interface, including direct elapsedTime writes in
// its manual frameloop. Keep that interface local to Fiber's import of Three.
import { Timer, type Clock as ClockInterface } from "three";
export * from "three";

export class Clock implements ClockInterface {
  private readonly timer = new Timer();
  autoStart: boolean;
  running = false;
  startTime = 0;
  oldTime = 0;
  elapsedTime = 0;

  constructor(autoStart = true) {
    this.autoStart = autoStart;
  }

  start() {
    this.oldTime = this.startTime = performance.now();
    this.timer.update(this.startTime);
    this.elapsedTime = 0;
    this.running = true;
  }

  stop() {
    this.getDelta();
    this.running = this.autoStart = false;
  }

  getDelta() {
    if (!this.running) {
      if (this.autoStart) this.start();
      return 0;
    }
    this.oldTime = performance.now();
    this.timer.update(this.oldTime);
    const delta = this.timer.getDelta();
    this.elapsedTime += delta;
    return delta;
  }

  getElapsedTime() {
    this.getDelta();
    return this.elapsedTime;
  }
}
