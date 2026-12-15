// The three levels: painter, time limit and the difference list.
// Coordinates are in picture space (600x500, see draw-common.js); `r` is how
// close a click must land, `label` is the toast shown when it is found, and
// `hint` is the vague clue a hint button press reveals.
import { drawMarket } from './draw-market.js';
import { drawHarbor } from './draw-harbor.js';
import { drawCabin } from './draw-cabin.js';

export const LEVELS = [
  {
    id: 'lantern-market',
    name: 'Lantern Market',
    tagline: 'Dusk at the night market — 7 things changed.',
    seconds: 150,
    paint: drawMarket,
    differences: [
      { id: 'moon', x: 502, y: 66, r: 44, label: 'The moon filled in!', hint: 'Look up, top right…' },
      { id: 'lantern', x: 126, y: 148, r: 38, label: 'A lantern changed colour!', hint: 'Follow the top string of lanterns…' },
      { id: 'window', x: 130, y: 198, r: 36, label: 'That window went dark!', hint: 'Someone switched a light off…' },
      { id: 'sign', x: 330, y: 279, r: 42, label: 'The shop sign changed its symbol!', hint: 'Check the hanging sign…' },
      { id: 'awning', x: 124, y: 314, r: 48, label: 'The awning changed colour!', hint: 'One stall dressed differently…' },
      { id: 'cat-scarf', x: 272, y: 412, r: 38, label: "The cat swapped its scarf!", hint: 'The market cat knows something…' },
      { id: 'pumpkin', x: 532, y: 432, r: 38, label: 'A pumpkin went missing!', hint: 'Count the pumpkins…' },
    ],
  },
  {
    id: 'harbor-light',
    name: 'Harbor Light',
    tagline: 'Golden hour at the harbor — 8 things changed.',
    seconds: 180,
    paint: drawHarbor,
    differences: [
      { id: 'cloud', x: 178, y: 118, r: 44, label: 'A little cloud drifted away!', hint: 'Near the sun…' },
      { id: 'lighthouse-bands', x: 492, y: 322, r: 52, label: 'The lighthouse was repainted!', hint: 'The tallest thing on the rocks…' },
      { id: 'pennant', x: 508, y: 146, r: 36, label: 'The pennant changed colour!', hint: 'Right at the very top…' },
      { id: 'sail', x: 240, y: 312, r: 50, label: 'The sail gained stripes!', hint: 'The big boat is showing off…' },
      { id: 'gull', x: 352, y: 104, r: 36, label: 'A seagull flew off!', hint: 'Count the gulls…' },
      { id: 'buoy', x: 398, y: 434, r: 40, label: 'The buoy lost its stripes!', hint: 'Bobbing near the rocks…' },
      { id: 'door', x: 107, y: 292, r: 36, label: 'A front door was repainted!', hint: 'The harbor houses…' },
      { id: 'starfish', x: 408, y: 484, r: 34, label: 'A starfish slipped away!', hint: 'Down on the pier boards…' },
    ],
  },
  {
    id: 'snowy-cabin',
    name: 'Snowy Cabin',
    tagline: 'Aurora over the cabin — 10 things changed. Good luck!',
    seconds: 240,
    paint: drawCabin,
    differences: [
      { id: 'aurora', x: 300, y: 92, r: 58, label: 'The aurora changed colour!', hint: 'The whole sky is different…' },
      { id: 'smoke', x: 404, y: 134, r: 44, label: 'A smoke puff vanished!', hint: 'Follow the chimney smoke…' },
      { id: 'window-cat', x: 358, y: 380, r: 40, label: 'A cat appeared in the window!', hint: 'Someone is watching from inside…' },
      { id: 'icicles', x: 408, y: 316, r: 46, label: 'Icicles melted off the eave!', hint: 'Along the roof edge…' },
      { id: 'snowman-scarf', x: 452, y: 346, r: 40, label: 'The snowman swapped scarves!', hint: 'He is dressed for the cold…' },
      { id: 'baubles', x: 36, y: 310, r: 52, label: 'The pine lost its baubles!', hint: 'One tree was decorated…' },
      { id: 'sled', x: 330, y: 458, r: 46, label: 'The sled changed colour!', hint: 'Ready for a downhill run…' },
      { id: 'lamp', x: 132, y: 322, r: 42, label: 'The lamp glows a different colour!', hint: 'By the frozen pond…' },
      { id: 'rabbit', x: 168, y: 442, r: 42, label: 'The rabbit hopped away!', hint: 'Something white on white snow…' },
      { id: 'wreath-bow', x: 296, y: 403, r: 38, label: 'The wreath bow changed colour!', hint: 'On the cabin door…' },
    ],
  },
];
