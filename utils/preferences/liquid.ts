/** Step of the simulation, in seconds; longer frames are split into such steps. */
const STEP = 1 / 120;
const LONGEST_FRAME = 1 / 20;
const IS_STILL = 0.05;

/** Value that is pulled to its target and keeps its speed when the target changes. */
export class Spring {
  value: number;
  speed = 0;
  target: number;

  constructor(
    private readonly pull: number,
    private readonly brake: number,
    value = 0
  ) {
    this.value = value;
    this.target = value;
  }

  jump(value: number) {
    this.value = value;
    this.target = value;
    this.speed = 0;
  }

  /** Moves on and says if it is still moving. */
  move(seconds: number): boolean {
    for (let left = Math.min(seconds, LONGEST_FRAME); left > 0; left -= STEP) {
      const time = Math.min(left, STEP);
      const force =
        (this.target - this.value) * this.pull - this.speed * this.brake;
      this.speed += force * time;
      this.value += this.speed * time;
    }
    const isMoving =
      Math.abs(this.target - this.value) > IS_STILL ||
      Math.abs(this.speed) > IS_STILL * 10;
    if (!isMoving) this.jump(this.target);
    return isMoving;
  }
}

/** Distance at which a stretched drop is as thin as it gets. */
const LONGEST_NECK = 240;
const NECK_WIDTH = { thick: 0.95, thin: 0.12 };
/** Height of the neck in motion.css. */
const NECK_HEIGHT = 100;
/** Pixels a second that stretch a drop by its whole height. */
const FULL_STRETCH_SPEED = 9000;
const MAX_STRETCH = 0.16;

export interface DropShape {
  head: string;
  tail: string;
  neck: string;
}

interface DropState {
  /** Tops of the front and of the back. */
  head: number;
  tail: number;
  /** Height of the place it covers. */
  height: number;
  /** From 0, gone, to 1. */
  size: number;
  speed: number;
}

/**
 * Transforms of the three parts of a drop. The front runs ahead, the back gets
 * smaller while it catches up, and the neck between them thins out with the
 * distance. A filter melts the three into one shape, see Liquid.tsx.
 */
export const getDropShape = ({
  head,
  tail,
  height,
  size,
  speed,
}: DropState): DropShape => {
  const distance = Math.abs(head - tail);
  const pulled = Math.min(1, distance / LONGEST_NECK);
  const stretch = Math.min(MAX_STRETCH, Math.abs(speed) / FULL_STRETCH_SPEED);
  const neckWidth =
    NECK_WIDTH.thick + (NECK_WIDTH.thin - NECK_WIDTH.thick) * pulled ** 0.8;
  const neckTop = Math.min(head, tail) + height / 2;

  const place = (top: number, scaleX: number, scaleY: number) =>
    `translateY(${top.toFixed(2)}px) scale(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)})`;
  return {
    head: place(head, size * (1 - stretch), size * (1 + stretch)),
    tail: place(tail, size * (1 - 0.6 * pulled), size * (1 - 0.4 * pulled)),
    neck: place(neckTop, size * neckWidth, distance / NECK_HEIGHT),
  };
};
