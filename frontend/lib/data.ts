export const hotel = {
  name: "T Brass Key Luxury Hotel & Suites",
  shortName: "T Brass Key",
  city: "Port Harcourt",
  address: "5/6 Tony Major Street, New Shell Location Road, Ada-George Road, Port Harcourt 500272, Rivers",
  phone: "0704 349 4331",
  rating: 4.4,
  reviewCount: 12,
};

export const rooms = [
  {
    id: "executive-suite",
    name: "Executive Suite",
    price: 65000,
    description:
      "A generous suite with a separate sitting area, tailored for guests who need room to work and unwind.",
    amenities: ["King bed", "Work desk", "Rain shower", "Smart TV"],
    image: "/rooms/executive-suite.jpg",
  },
  {
    id: "brass-deluxe",
    name: "Brass Deluxe Room",
    price: 45000,
    description:
      "Warm, quiet and precisely finished — our signature room for guests staying a few nights in the city.",
    amenities: ["Queen bed", "City view", "Mini bar", "Fast Wi-Fi"],
    image: "/rooms/brass-deluxe.jpg",
  },
  {
    id: "classic-room",
    name: "Classic Room",
    price: 32000,
    description:
      "Understated comfort for the guest who wants a well-kept room without the extras.",
    amenities: ["Queen bed", "Air conditioning", "Wi-Fi", "Breakfast option"],
    image: "/rooms/classic-room.jpg",
  },
];

export const amenities = [
  { name: "Restaurant", detail: "Continental and local dishes, 7am – 11pm" },
  { name: "Conference Hall", detail: "Seats up to 120, full AV support" },
  { name: "Swimming Pool", detail: "Open 6am – 9pm daily" },
  { name: "Spa", detail: "Massage and treatment packages by appointment" },
  { name: "Bar", detail: "Cocktails and light bites into the evening" },
];
