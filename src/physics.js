// The scale is a damped spring pushed by the difference in cost.
// Equal costs give zero push, so it can only rest level when the two sides tie.

export const targetAngle = difference => 0.2 * Math.tanh(difference / 14);

export function stepBeam(beam, difference, dt) {
  beam.speed += ((targetAngle(difference) - beam.angle) * 46 - beam.speed * 5.2) * dt;
  beam.angle += beam.speed * dt;
}

// A block falls under gravity, bounces on what is below it and settles.
export function stepFall(block, floor, dt) {
  block.speed -= 24 * dt;
  block.y += block.speed * dt;
  if (block.y <= floor) {
    block.y = floor;
    block.landed = true;
    block.speed = block.speed < -1.2 ? -block.speed * 0.27 : 0;
  }
}
