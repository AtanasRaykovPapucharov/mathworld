// Round 52 texts. The characters { } @ $ | are special in vue-i18n.
export default {
  welcome: {
    title: 'A gift for the road!',
    msg: 'You get {n} 💎 diamonds to start your journey. In the Shop you can use them to unlock sensors, mini-games and new avatars. Would you like to visit the Shop now?',
    shop: 'Go to the Shop',
    later: 'Later'
  },
  friend: {
    share: 'Challenge a friend',
    title: 'Challenge a friend',
    intro: 'Your friend gets the same task from "{title}" with the same numbers. No sign-up needed, just the link or the QR code.',
    copy: 'Copy link', copied: 'Link copied.', send: 'Send',
    msg: 'Can you solve this task from "{title}" in the Atlas of Knowledge?',
    kicker: 'Challenge',
    from: '{name} challenges you!', anon: 'Someone challenges you!',
    sub: 'A task from "{title}". The dice are already rolled, same numbers as your friend got.',
    done: 'Accepted and solved!', perfect: 'Not a single mistake. Send your own challenge back!', ok: 'You did it. Send the same task back or try the whole chapter.',
    back: 'Challenge back', open: 'Open the chapter', bad: 'This link does not lead to a task. It may be incomplete.'
  },
  guard: {
    fx: { hint: 'shows a hint', formula: 'shows the formula', step: 'shows the first step' },
    usedToday: 'used today', oncePerDay: 'once a day',
    helped: '{name} helps you!'
  },
  quick: {
    name: 'Five minutes', desc: 'Three quick tasks for your grade and one to review, the dice already rolled. How many stars can you collect before the clock stops?',
    nav: 'Five minutes', kicker: 'Quick workout', title: 'Five minutes',
    intro: 'Three quick tasks for your grade and one topic to review. The clock runs but there is no penalty: every solved task gives diamonds, and solving all four in time gives a bonus.',
    go: 'Start', best: 'Best result: {n} stars', review: 'Review', skip: 'Next one',
    done: 'Done!', score: 'You solved {n} of {m} tasks and collected {s} stars in {t}.', again: 'Five more minutes'
  },
  sky: {
    aim: 'Point the phone', drag: 'Drag with a finger', locate: 'My location', cam: 'Back camera', full: 'Full screen', now: 'Now',
    lines: 'Constellations', names: 'Names', grid: 'Grid', below: 'below horizon', sofia: 'Sofia (default)',
    aria: 'Map of the sky above you',
    day: 'The Sun is up: the stars are not visible, but they are there',
    hint: 'On a phone press "Point the phone" and lift it to the sky: the map follows the direction. On a computer drag with the mouse and zoom with the wheel. The slider moves the clock up to 12 hours forward or back. Your location is used only here, on the device.',
    noSensor: 'This device gives no orientation. Drag the map with a finger or the mouse.',
    noCompass: 'No compass: the direction may be off. Turn until the North Star is in the north.',
    noGeo: 'No access to the location. Using Sofia.',
    dirs: 'N,NE,E,SE,S,SW,W,NW',
    altaz: 'Altitude {alt}° · azimuth {az}° ({d})', phase: 'Lit part: {p}%', km: 'Distance: about {d} km', au: 'Distance: {d} AU', mag: 'Magnitude: {m}',
    star: 'A star in {c}', inCons: 'Constellation: {c}', sunWarn: 'Never look straight at the Sun!',
    b: { Sun: 'Sun', Moon: 'Moon', Mercury: 'Mercury', Venus: 'Venus', Mars: 'Mars', Jupiter: 'Jupiter', Saturn: 'Saturn', Uranus: 'Uranus', Neptune: 'Neptune' }
  },
  pend: {
    clear: 'Clear', graph: 'angular velocity (or acceleration) over time', len: 'Length L', lenHint: 'From the hanging point to the middle of the phone.',
    swings: 'Swings counted: {n}', predict: 'Theory says:',
    src: { gyro: 'gyroscope', acc: 'accelerometer' },
    hint: 'The pendulum measures itself: the phone notices when it comes back, you only set the length. Swing at a small angle (under 15°), above something soft, and hold the string firmly.'
  },
  nb: {
    nav: 'Lab notebook', kicker: 'My measurements', title: 'Lab notebook',
    intro: 'Measurements from the sensors and the experiments you did at home are collected here. Add notes, compare, and download everything as a table. Every 5 entries bring a reward.',
    save: 'Save to notebook', saveBtn: 'Save', note: 'Note (optional)', notePh: 'Add a note…', noData: 'No measurement yet. You can save just a note.',
    saved: 'Saved to the notebook.', savedBonus: 'Saved! Reward for 5 entries: +{n} 💎', open: 'Open',
    did: 'I did it', didIt: 'You have done this one',
    count: 'Entries: {n}', nextReward: '{n} more until the next reward', csv: 'Table (CSV)', empty: 'The notebook is empty. Measure something in "Sensors" or try an experiment from "Home experiments" and press "Save to notebook".',
    del: 'Delete entry', delConfirm: 'The entry will be deleted.', colDate: 'Date', colSrc: 'Device or experiment',
    pendPlot: 'Pendulum: T² against L', pendFit: 'Slope of the line: {k} s²/m, so g = 4π² / slope ≈ {g} m/s²',
    f: { a: 'acceleration, m/s²', aMax: 'max, m/s²', aMin: 'min, m/s²', f: 'frequency, Hz', note: 'note', lvl: 'level, %', heading: 'heading, °', B: 'magnetic field, μT', tilt: 'tilt, °', fb: 'front–back, °', lr: 'left–right, °', w: 'turns/min', maxW: 'max, turns/min', turns: 'turns', bright: 'brightness, %', lux: 'illuminance, lx', rgb: 'colour (R, G, B)', g: 'g, m/s²', v: 'speed, m/s', alt: 'altitude', s: 'distance, m', t: 'time, s', wave: 'wave', L: 'L, m', T: 'T, s', T2: 'T², s²', az: 'azimuth, °', lat: 'latitude, °', lon: 'longitude, °', visible: 'above the horizon' }
  },
  xfer: {
    lite: 'The QR code carries your progress, profile and rewards. The notebook and remembered simulations move with a file.',
    title: 'Move your progress', intro: 'Everything is stored only on this device. To continue on another one, scan the QR code with the other phone, or save a file and open it there.',
    qr: 'QR code', save: 'Save file', load: 'Load from file', qrTitle: 'Scan with the other device',
    qrHint: 'Open the camera on the other device and scan. The link carries all your progress.', private: 'Do not share this code with others: it contains your profile.',
    tooBig: 'Your progress is too big for a QR code. Use "Save file".', noCompress: 'This browser cannot make a QR code. Use "Save file".', fail: 'Something went wrong. Try a file.',
    bad: 'This file or link holds no Atlas progress.', confirmTitle: 'Replace your progress?',
    confirm: 'Profile "{name}" with {n} crystals and {xp} XP will be loaded. The current progress on this device will be replaced.', apply: 'Load', importTitle: 'Moving progress'
  },
  lesson: {
    mode: 'Lesson mode', modeHint: 'Large text, no rewards or pop-ups, a timer for the class',
    bar: 'Lesson', timer: 'Time since the lesson started', resetTimer: 'Reset timer', next: 'Next step'
  },
  a11y: {
    skip: 'Skip to content', readable: 'Readable text', readableHint: 'More space between letters, words and lines',
    contrast: 'High contrast', contrastHint: 'Brighter text and clearer borders'
  },
  deriveUi: { btn: 'How do we get to the formula?', title: 'How we get to the formula', next: 'Next step ({n} of {m})', done: 'Done, here is the formula!', again: 'Start over', hide: 'Hide' },
  simState: { restored: 'You continue where you left off', reset: 'Start over' }
}
