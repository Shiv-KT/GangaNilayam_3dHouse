// All plan data, in feet. x runs left to right on the drawing (left = south, right = north),
// z runs top to bottom (bottom = the east road). Origin is the top-left property corner.
const FF = 10.5, TF = 21;          // first floor and terrace levels: 21 risers of 6 inches each
const LEVEL = [0, FF, TF, TF + FF]; // parking, first floor, second floor (same layout), terrace
// The building runs on past the drawing: one more bay beyond the utility and balcony, measured from the site photo
// against the plan's own column spacing (columns at about 46 and 56 ft; end of the slab about 57.5 ft).
const END = 57.5;
const GATE = 12; // the low boundary wall turns the south-east corner and runs this far along the front; the rest is the gateway
const HEAD = 7;                    // door and window head height above the floor
// opening along a wall: [from, to, sill, head, kind]
const D = (a, b) => [a, b, 0, HEAD, 'door'], W = (a, b) => [a, b, 3, HEAD, 'win'], V = (a, b) => [a, b, 5, HEAD, 'win'];
// wall: [x0, z0, x1, z1, openings along its long side]
const WALLS = [
  [1, 1, 1.75, 42, [W(11.8, 14.8), V(19.25, 21.25), W(25.25, 31.25), W(36.25, 39.25)]],
  [1.75, 1, 19.1, 1.75, [W(9.25, 12.25), V(15.75, 17.75)]],
  [22, 1, 23.5, 1.75, []],
  [12.25, 1.75, 12.6, 18.1, [D(15, 17.6)]],
  [9.25, 14.4, 12.25, 14.75, [D(9.35, 12.15)]],
  [8.87, 14.4, 9.25, 23.25, []],
  [1.75, 17.75, 8.87, 18.1, [D(6.5, 8.75)]],
  [1.75, 22.9, 8.87, 23.25, []],
  [12.6, 5.8, 23.1, 6.1, [D(16.4, 18.65), [19.1, 20.6, 1, HEAD, 'win'], D(20.75, 23.05)]],
  [18.75, 1.75, 19.1, 5.8, []],
  [23.1, 1.75, 23.5, 17.75, []],
  [12.6, 17.75, 17.6, 18.1, []],
  [13.25, 18.1, 13.6, 23.25, [D(20.4, 22.8)]],
  [13.6, 22.9, 17.6, 23.25, []],
  [23.4, 23.25, 24.1, 42.65, [W(24.3, 27.3), D(36, 39)]],
  [9.97, 32.25, 10.4, 46, []],
  [1.75, 41.26, 9.97, 42, [D(7.1, 9.55)]],
  [10.4, 42.24, 23.4, 42.65, [[13.85, 19.9, 0, HEAD, 'slide']]],
];
// watchman's room on the ground floor: at the back, against the staircase; drawn from x = 1 and moved WX feet north
const WX = 12.85;
const WATCH = [[1, 1, 1.75, 13, [[7.6, 11, 4.9, 7.5, 'win']]], [1.75, 1, 10.5, 1.75, []], [10, 1.75, 10.5, 13, []], [1.75, 12.5, 10, 13, [D(7, 9.7)]]];
// his toilet: against the west wall, on the south side of the room, with its own door from the parking (already in place)
const WTOI = [[8.35, 1, 8.85, 6.5, [[2.6, 4, 6.4, 7.8, 'win']]], [8.85, 1, 13.85, 1.75, []], [8.85, 6, 13.85, 6.5, [D(10.6, 13)]]];
const WATCH_AT = WATCH.map(([a, b, c, d, o]) => [a + WX, b, c + WX, d, d - b > c - a ? o : o.map(q => [q[0] + WX, q[1] + WX, ...q.slice(2)])]).concat(WTOI); // in place, for the mini plan
// extra room in the front bay of the second floor: south, west, north (entrance) and east walls, then the three round
// its balcony: the wall with the balcony door, the balcony's south side, and the one closing it off from the corridor
const ROOM2 = [[.93, 47.5, 1.75, 57.5, [[49.6, 52.3, 2.4, 7.5, 'win']]], [1.75, 47.1, 23.8, 47.5, []], [23.4, 47.5, 23.8, 53, [D(48.2, 50.9)]], [1.75, 57.05, 20, 57.53, [[14, 18.2, 2.4, 7.2, 'win']]],
  [20.4, 52.6, 23.4, 53, [D(20.6, 23.2)]], [20, 52.6, 20.4, 57.53, []], [23.8, 52.6, 28.15, 53, []]];
// lift shaft, on every level; the door side faces the lobby
const SHAFT = [[17.6, 17.75, 24.1, 18.5, []], [17.6, 22.5, 24.1, 23.25, []], [17.6, 18.5, 18.35, 22.5, []], [23.4, 18.5, 24.1, 22.5, [D(18.9, 22.1)]]];
const COLUMNS = [[1, 1, 1.75, 2.5], [1, 17, 1.75, 18.5], [1, 22.5, 1.75, 24], [1, 40.5, 1.75, 42], [12.25, 1, 13.75, 1.75], [22, 1, 23.5, 1.75], [9.62, 40.5, 10.4, 42], [27.72, 40.5, 28.5, 42],
  [1, 46, 1.75, 47.5], [27.72, 46, 28.5, 47.5], [1, 56, 1.75, END], [27.72, 56, 28.5, END]];
// hinged doors: [hinge x, hinge z, width, closed direction, open direction]
const DOORS = [
  [12.15, 14.57, 2.8, [-1, 0], [0, -1]], [12.43, 17.6, 2.6, [0, -1], [1, 0]], [8.75, 17.93, 2.25, [-1, 0], [0, 1]],
  [16.4, 5.95, 2.25, [1, 0], [0, -1]], [20.75, 5.95, 2.3, [1, 0], [0, -1]], [13.43, 22.8, 2.4, [0, -1], [1, 0]],
  [9.55, 41.6, 2.45, [-1, 0], [0, -1]],
  [23.55, 36, 1.5, [0, 1], [-1, 0], 'main'], [23.55, 39, 1.5, [0, -1], [-1, 0], 'main'],
];
// rooms: name, size as printed on the plan, level, rectangle, where to stand, where to look
const ROOMS = [
  { id: 'living', n: 'Living room', s: "13'-0\" × 19'-0\", 9'-9\" wide at the back", l: 1, r: [10.4, 28.65, 23.4, 42.24], back: [13.25, 23.25, 23.4, 28.65], at: [12.6, 41.2], to: [18.6, 26] },
  { id: 'dining', n: 'Dining', s: "8'-3\" × 9'-0\"", l: 1, r: [1.75, 23.25, 13.25, 32.25], at: [11.4, 31], to: [4, 26] },
  { id: 'kitchen', n: 'Kitchen', s: "8'-3\" × 9'-0\"", l: 1, r: [1.75, 32.25, 9.97, 41.26], at: [6.3, 32.7], to: [4.4, 41] },
  { id: 'bed1', n: 'Bedroom 1', s: "10'-6\" × 16'-0\"", l: 1, r: [1.75, 1.75, 12.25, 17.75], at: [8.3, 15.6], to: [5.6, 4] },
  { id: 'toi1', n: 'Bedroom 1 toilet', s: "4'-9\" × 7'-1½\"", l: 1, r: [1.75, 18.1, 8.87, 22.9], at: [7.9, 19.2], to: [3, 21] },
  { id: 'bed2', n: 'Bedroom 2', s: "10'-6\" × 11'-7½\"", l: 1, r: [12.6, 6.1, 23.1, 17.75], at: [21.9, 14.8], to: [14.5, 8] },
  { id: 'toi2', n: 'Bedroom 2 toilet', s: "4'-0\" × 6'-1½\"", l: 1, r: [12.6, 1.75, 18.75, 5.8], at: [15.7, 5.2], to: [13.4, 2.6] },
  { id: 'bal2', n: 'Bedroom 2 balcony', s: "4'-0\" × 4'-9\"", l: 1, r: [19.1, 1, 23.1, 5.8], at: [22, 4.4], to: [20.4, 0] },
  { id: 'ctoi', n: 'Common toilet', s: "4'-0\" × 4'-9\"", l: 1, r: [13.6, 18.1, 17.6, 22.9], at: [15.6, 21.9], to: [14.3, 18.4] },
  { id: 'lift', n: 'Lift cabin', s: "4'-0\" × 5'-0\", behind the common toilet", l: 1, r: [17.6, 17.75, 24.1, 23.25], at: [21, 20.5], to: [30, 20.5] },
  { id: 'foyer', n: 'Foyer', s: "4'-0\" wide", l: 1, r: [9.25, 14.75, 13.25, 23.25], at: [11.25, 22.6], to: [11, 12] },
  { id: 'util', n: 'Utility', s: "4'-0\" wide", l: 1, r: [1, 42, 9.97, 46], at: [8.6, 44], to: [2, 43.6] },
  { id: 'balc', n: 'Front balcony', s: "3'-0\" wide", l: 1, r: [10.4, 42.65, 23.7, 45.7], at: [11.6, 44.2], to: [22, 45.6] },
  { id: 'open', n: 'Porch area', s: "about 27' × 11', beyond the utility and balcony", l: 1, only: 1, r: [1, 46, 28.5, END], at: [25.6, 54.5], to: [3, 50] },
  { id: 'ebal', n: 'East balcony', s: 'opens from the front room', l: 1, only: 2, r: [20.4, 52.9, 28.2, 57.2], at: [22, 54.6], to: [26.5, 59.5] },
  { id: 'room2', n: 'Second floor room', s: "about 21½' × 9½', with its own balcony", l: 1, only: 2, r: [1.75, 47.5, 23.5, 57.05], at: [10, 51.4], to: [21.6, 52.4] },
  { id: 'pass', n: 'Corridor', s: 'to the front room', l: 1, only: 2, quiet: true, r: [23.8, 46, 28.4, 52.6], at: [26, 47.5], to: [23.6, 49.6] },
  { id: 'corr', n: 'Corridor', s: "4'-0\" wide", l: 1, r: [24.1, 23.25, 28.4, 46], at: [26.2, 44.6], to: [25.6, 24] },
  { id: 'lobby', n: 'Lift lobby and stairs', s: "4'-0\" wide", l: 1, r: [23.5, 1, 28.4, 23.25], at: [26.6, 22.8], to: [25, 8] },
  { id: 'watch', n: 'Watchman room', s: "about 8' × 11', beside the staircase", l: 0, r: [1.75 + WX, 1.75, 10 + WX, 12.5], at: [8.8 + WX, 3.2], to: [4 + WX, 12] },
  { id: 'wtoi', n: 'Watchman toilet', s: "about 5' × 4', entered from outside", l: 0, r: [8.85, 1.75, 13.85, 6.6], at: [12.2, 6.1], to: [9.8, 2.9] },
  { id: 'park', n: 'Ground floor parking', s: 'Gateway on the road side', l: 0, r: [0, 0, 30, END], at: [24, 52], to: [9, 18] },
  { id: 'road', n: 'Dead end road', s: 'Runs along the front, ends at the villas\' wall', l: 0, r: [-75, 51, 30, 65], at: [-46, 59], to: [12, 45] },
  { id: 'plot', n: 'Empty plot', s: 'Next door, on the south side', l: 0, r: [-42, 0, -1.2, 50], at: [-36, 42], to: [8, 20] },
  { id: 'sit', n: 'Terrace sit-out', s: "L-shaped tin shed with solar panels, about 10' × 12'", l: 3, r: [12.8, 1.35, 23.4, 13.2], at: [15.6, 13], to: [21.6, 4.6] },
  { id: 'wash', n: 'Terrace wash basin', s: 'Basin and tap, beside the sit-out', l: 3, r: [8.6, 1.35, 12.6, 7.6], at: [10.8, 6.6], to: [10.8, 1.6] },
  { id: 'washf', n: 'Terrace wash area', s: "Floor level, tap and drain, about 4½' × 5'", l: 3, r: [22.8, 48, 28.15, 57.15], at: [24.4, 49.4], to: [26.5, 55.6] },
  { id: 'terr', n: 'Terrace', s: 'Not on the plan, shown for the stairs', l: 3, r: [1, 1, 28.5, END], at: [14, 50], to: [10, 6] },
];
