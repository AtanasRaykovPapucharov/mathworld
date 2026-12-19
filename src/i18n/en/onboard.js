// Welcome on first launch and grade-based topic locking. Note: { } @ $ | are special.
export default {
  onboard: {
    hello: 'Welcome to the Atlas!',
    lead: 'I’m Nula, your guide. Before we set off, let’s get to know each other, it takes less than a minute.',
    stepOf: 'Step {n} of {total}',
    steps: { name: 'Name', grade: 'Grade', avatar: 'Avatar' },
    nameQ: 'What should I call you?',
    nameHint: 'Just your first name or a nickname. It stays on this device.',
    namePh: 'Your name…',
    gradeQ: 'Which grade are you in?',
    gradeHint: 'Topics up to one grade above yours will be open. Higher ones stay visible but locked.',
    gradeOpen: 'Open topics: grades 1 to {n}',
    gradeOpenAll: 'Open topics: all grades',
    avatarQ: 'Pick a face',
    avatarHint: 'Tap one of the faces. You can change it any time later.',
    custom: 'Make my own',
    surprise: 'Surprise me',
    next: 'Next',
    back: 'Back',
    skip: 'Skip',
    start: 'Let’s go!',
    greet: 'Hello, {name}! The Atlas is waiting.',
    greetAnon: 'The Atlas is waiting!',
    presetN: 'Face {n}'
  },
  glock: {
    badge: 'Grade {n}',
    title: 'Locked for your grade',
    msg: 'This topic is for grade {n}. Topics up to grade {lim} are open.',
    toProfile: 'Change grade',
    banner: 'Topics above grade {lim} are locked for your grade ({g}).',
    change: 'Change'
  },
  // simulation in full screen (SimFrame)
  simFull: { open: 'Full screen', close: 'Exit full screen', rotate: 'Turn your phone sideways for a bigger picture.' },
  loading: { default: 'Loading…', scene3d: 'Loading the 3D scene…' },
  // scroll buttons on phones (ScrollNudge)
  nudge: { up: 'Scroll up', down: 'Scroll down' },
  profileX: {
    gradeIntro: 'Choose your school grade. Topics up to one grade above yours are open, and daily missions come from your grade and below.',
    openUpTo: 'Open topics: grades 1 to {n}. Higher ones are visible but locked.',
    openAll: 'Open topics: all grades.',
    statsTitle: 'Game achievements',
    levelLine: '{t} · Level {n} · {xp} XP',
    toNext: '{n} XP to the next level',
    editName: 'Change name'
  }
}
