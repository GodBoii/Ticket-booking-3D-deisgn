export const types = [
  "Flights",
  "Trains",
  "Buses",
  "Ferries",
  "Football",
  "Basketball",
  "Concerts",
  "Cinema",
];
export const trips = [
  ["Bengaluru → Goa", "Delhi → Mumbai", "Mumbai → Bengaluru"],
  ["Mumbai → Pune", "New Delhi → Varanasi", "Chennai → Mysuru"],
  ["Bengaluru → Goa", "Hyderabad → Bengaluru", "Pune → Mumbai"],
  ["Mumbai → Mandwa", "Kochi → Vypin", "Port Blair → Havelock"],
  ["Mumbai vs Goa", "Bengaluru vs Chennai", "Kolkata vs Mumbai"],
  ["Falcons vs Ravens", "Tigers vs Royals", "Rockets vs Lions"],
  ["Neon Horizon", "Midnight Echoes", "The Satellites"],
  ["Beyond the Sky", "Alpine Rush", "Last Light"],
];
export const places = [
  "Vista Air · A320",
  "Vande Bharat · AC Chair",
  "Malabar Travels · AC Sleeper",
  "Marina Express · Main deck",
  "Crescent Stadium",
  "Harbour Arena",
  "Pulse Arena · Centre block",
  "Studio One · Dolby Atmos",
];
export const schedules = [
  ["07:15", "13:30", "19:45"],
  ["06:00", "12:15", "17:30"],
  ["18:10", "20:45", "22:30"],
  ["08:30", "11:45", "16:30"],
  ["18:00"],
  ["19:30"],
  ["20:00"],
  ["11:00", "15:30", "21:30"],
];
export function day(add = 0) {
  const d = new Date(Date.now() + 19800000 + 86400000 * add);
  return d.toISOString().slice(0, 10);
}
export const services = {
  1: [
    {
      name: "Express train",
      title: "Vande Bharat",
      description: "AC chair car · Executive class",
      image: 0,
      model: "vande",
      landscape: 0,
    },
    {
      name: "Local train",
      title: "Mumbai Local",
      description: "Suburban · Second class",
      image: 1,
      model: "suburban",
      landscape: 1,
      routes: ["Churchgate → Virar", "CSMT → Thane", "Dadar → Kalyan"],
      times: ["06:20", "08:42", "10:05", "12:38", "15:12", "18:05", "20:14"],
    },
  ],
  2: [
    {
      name: "Private bus",
      title: "Malabar Travels",
      description: "AC sleeper · Upper & lower berths",
      image: 3,
      model: "coach",
      landscape: 3,
    },
    {
      name: "Government bus",
      title: "Karnataka Sarige",
      description: "State transport · Non-AC seater",
      image: 2,
      model: "sarige",
      landscape: 2,
      routes: ["Bengaluru → Mysuru", "Mysuru → Hassan", "Bengaluru → Tumakuru"],
      times: ["06:30", "09:15", "12:30", "16:45", "19:20"],
    },
  ],
};
export const serviceFor = ({ type, section = 0 }) => services[type]?.[section];
export const routesFor = (slot) => serviceFor(slot)?.routes || trips[slot.type];
export const timesFor = (slot) =>
  serviceFor(slot)?.times || schedules[slot.type];
export const stands = ["South", "East", "North", "West"];
export const isArena = (t) => t === 4 || t === 5;
export function venueLabel({ type, section = 0 }) {
  return (
    (section === 1 && services[type] ? services[type][1].title : places[type]) +
    (isArena(type) ? " · " + stands[section] + " stand" : "")
  );
}
export const slotKey = ({ type, trip, date, time, section = 0 }) =>
  [type, trip, date, time].join("/") + (section ? "/" + section : "");
export function valid({ type, trip, date, time, section = 0 }) {
  return (
    (section === 0 ||
      (section === 1 && !!services[type]) ||
      (isArena(type) &&
        Number.isInteger(section) &&
        section >= 1 &&
        section < 4)) &&
    Number.isInteger(type) &&
    Number.isInteger(trip) &&
    typeof date === "string" &&
    routesFor({ type, section })?.[trip] &&
    timesFor({ type, section }).includes(time) &&
    date >= day() &&
    date <= day(90) &&
    new Date(date + "T" + time + ":00+05:30").getTime() > Date.now() &&
    new Date(date + "T12:00Z").toISOString().startsWith(date)
  );
}
export function layout(t, trip = 0, section = 0) {
  const local = t === 1 && section === 1,
    publicBus = t === 2 && section === 1;
  const cols = local ? 6 : publicBus ? 5 : [6, 4, 3, 6, 16, 14, 14, 10][t],
    rows = local ? 10 : publicBus ? 11 : [14, 12, 6, 10, 10, 9, 10, 8][t];
  const sports = t >= 4,
    bed = t === 2 && !publicBus,
    split = publicBus ? 2 : bed ? 1 : cols / 2;
  const seats = [];
  for (let deck = 0; deck <= (bed ? 1 : 0); deck++)
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const letter = String.fromCharCode(65 + (sports ? r : c));
        const id =
          (bed ? (deck ? "U" : "L") : "") +
          (sports ? letter + (c + 1) : r + 1 + letter);
        const premium =
          local || publicBus
            ? false
            : sports
              ? r >= 3 && r <= 5
              : bed
                ? !deck
                : r < 2;
        const tier = local
          ? "Second class"
          : publicBus
            ? "Ordinary"
            : bed
              ? deck
                ? "Upper berth"
                : "Lower berth"
              : premium
                ? [
                    "Business",
                    "Executive",
                    "",
                    "Club",
                    "Club",
                    "Courtside view",
                    "Gold",
                    "Recliner",
                  ][t]
                : [
                    "Economy",
                    "Chair car",
                    "",
                    "Standard",
                    "General",
                    "Lower bowl",
                    "Silver",
                    "Classic",
                  ][t];
        const price = local
          ? [20, 15, 15][trip]
          : publicBus
            ? [190, 160, 105][trip]
            : Math.round(
                ([4250, 650, 950, 390, 1200, 900, 1800, 280][t] *
                  (premium ? 1.55 : 1) *
                  (1 + trip * 0.12) *
                  (section % 2 ? 0.8 : 1)) /
                  10,
              ) * 10;
        const gap =
          (c < split ? -1 : 1) *
          (sports
            ? 0.46
            : t === 0
              ? 0.26
              : local
                ? 0.246
                : t === 1
                  ? 0.28
                  : 0.35);
        const dx = publicBus
            ? 0.49
            : local
              ? 0.447
              : [0.513, 0.62, 0.76, 0.67, 0.72, 0.72, 0.74, 0.96][t],
          dz = publicBus
            ? 0.934
            : [0.87, 1.22, 1.98, 1.12, 1, 1, 1.06, 1.42][t];
        const x = bed
          ? [-0.908, 0.286, 0.893][c]
          : (c - (cols - 1) / 2) * dx + gap;
        const y = sports ? r * (t === 7 ? 0.29 : 0.42) : deck * 1.15;
        const z = local
          ? [-6.23, -3.5, 0, 3.5, 6.23][Math.floor(r / 2)] +
            (r % 2 ? 0.657 : -0.657)
          : (r - (rows - 1) / 2) * dz;
        seats.push({
          id,
          r,
          c,
          x,
          y,
          z,
          price,
          tier,
          deck,
          premium,
          side: sports
            ? "Row " + letter
            : c === 0 || c === cols - 1
              ? "Window"
              : c === split - 1 || c === split
                ? "Aisle"
                : "Middle",
          blocked:
            (r * 31 + c * 7 + deck * 31 + t + trip + section * 5) % 13 === 3,
        });
      }
  const distance =
    t === 4
      ? section % 2
        ? 63
        : 43
      : t === 5
        ? section % 2
          ? 25
          : 17
        : t === 6
          ? 16
          : 0;
  return {
    seats,
    rows,
    cols,
    split,
    section,
    distance,
    local,
    publicBus,
    bed,
    trip,
    service: serviceFor({ type: t, section }),
  };
}
export const money = (n) => "₹" + n.toLocaleString("en-IN");
export const extras = [
  { name: "Salted popcorn", price: 180 },
  { name: "Cold drink", price: 110 },
];
export function extrasTotal(items) {
  return extras.reduce((n, item, i) => n + items[i] * item.price, 0);
}
export function adjacent(seats, split, count, busy, deck) {
  const options = [];
  for (let i = 0; i <= seats.length - count; i++) {
    const group = seats.slice(i, i + count);
    const start = group[0];
    if (
      group.every(
        (s) =>
          s.r === start.r &&
          s.deck === deck &&
          !busy(s) &&
          s.c < split === start.c < split,
      )
    ) {
      const score =
        Math.abs(group.reduce((sum, s) => sum + s.x, 0) / count) +
        Math.abs(start.z) * 0.43;
      options.push({ group, score });
    }
  }
  return options.sort((a, b) => a.score - b.score)[0]?.group || [];
}
