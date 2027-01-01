export default {
  type: 3,
  port: 4829,
  name: "Ferries",
  trips: ["Mumbai → Mandwa", "Kochi → Vypin", "Port Blair → Havelock"],
  place: "Marina Express · Main deck",
  schedule: ["08:30", "11:45", "16:30"],
  services: [
    {
      name: "Passenger ferry",
      title: "Marina Express",
      description: "Main deck · 60 seats",
      rows: 10,
      cols: 6,
      fare: 390,
    },
    {
      name: "Twin-hull catamaran",
      title: "Coral Swift",
      description: "Panoramic cabin · 48 seats",
      rows: 8,
      cols: 6,
      fare: 540,
    },
    {
      name: "Motor launch",
      title: "Konkan Pearl",
      description: "Open sides · 32 seats",
      rows: 8,
      cols: 4,
      fare: 450,
    },
  ],
};
