export default {
  type: 1,
  port: 4827,
  name: "Trains",
  trips: ["Mumbai → Pune", "New Delhi → Varanasi", "Chennai → Mysuru"],
  place: "Vande Bharat · AC Chair",
  schedule: ["06:00", "12:15", "17:30"],
  services: [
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
};
