// Purchases with diamonds. The characters { } @ $ | are special.
export default {
  cat: 'Collections',
  buyFor: 'Buy',
  unlockFor: 'Unlock',
  need: 'You need {n} more 💎. Solve challenges and missions!',
  confirmTitle: 'Confirm the purchase',
  confirmEl: 'Buy the “{name}” card for {n} 💎?',
  confirmSci: 'Unlock {name} for {n} 💎?',
  confirmPack: 'Buy a pack of {k} random cards for {n} 💎?',
  orBuy: 'or buy it now',
  priceList: 'Prices: common {c} · rare {r} · epic {e} · legendary {l} 💎',
  pick: {
    el: { name: 'An element of your choice', desc: 'Pick exactly the element you are missing. The price depends on its rarity.', go: 'To the Album' },
    sci: { name: 'A scientist of your choice', desc: 'Unlock a scientist’s card without waiting for the reward.', go: 'To the Gallery' },
    pack: { name: 'A pack of {k} cards', desc: 'Three random elements. Duplicates turn into 2 💎.' }
  },
  progress: '{n} of {m}'
}
