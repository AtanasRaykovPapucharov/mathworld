// More 3D simulations: projectile, spherical pendulum, sine as a helix. Note: { } @ $ | are special.
export default {
  proj: {
    title: 'Projectile motion in 3D',
    hint: 'Aim the cannon up and sideways and hit the target. Turn the scene to see the path from the side and from above.',
    angle: 'Angle α', speed: 'Launch speed', az: 'Sideways direction', fire: 'Fire!', target: 'New target', shadow: 'Shadow on the ground',
    hit: 'Hit! Off by {d} m', missed: 'Off by {d} m',
    note: 'The shadow on the ground moves evenly (horizontal speed never changes), while the ball slows down going up and falls back because of g.'
  },
  pend: {
    title: 'The pendulum in 3D',
    hint: 'Release the pendulum and give it a sideways push. Its shadow on the floor draws the path.',
    length: 'Length L', amp: 'Start angle', side: 'Sideways push', release: 'Release again', measured: 'measured period',
    note: 'Without a push the pendulum swings in one plane. With a push the path becomes an ellipse, and at 100 % almost a circle (a conical pendulum). The period depends only on the length.'
  },
  helix: {
    title: 'Sine and cosine as a helix',
    hint: 'The point goes round the circle and the angle is the third axis. Pick a view from the side, from above or along the axis.',
    angle: 'Angle',
    note: 'From the side the helix looks like a sine wave, from above like a cosine wave, and along the axis like a circle. Sine and cosine are the same helix seen from two sides.'
  }
}
