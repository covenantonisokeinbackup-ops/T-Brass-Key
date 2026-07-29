import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const rooms = [
  {
    slug: "executive-suite",
    name: "Executive Suite",
    description:
      "A generous suite with a separate sitting area, tailored for guests who need room to work and unwind.",
    priceNaira: 65000,
    capacity: 2,
    amenities: ["King bed", "Work desk", "Rain shower", "Smart TV"],
    images: ["/images/rooms/room-4-executive.png", "/images/rooms/room-1.png"],
  },
  {
    slug: "brass-deluxe",
    name: "Brass Deluxe Room",
    description:
      "Warm, quiet and precisely finished — our signature room for guests staying a few nights in the city.",
    priceNaira: 45000,
    capacity: 2,
    amenities: ["Queen bed", "City view", "Mini bar", "Fast Wi-Fi"],
    images: ["/images/rooms/room-3-red.png", "/images/rooms/room-3-red-alt.png", "/images/rooms/room-3-hallway.png"],
  },
  {
    slug: "classic-room",
    name: "Classic Room",
    description:
      "Understated comfort for the guest who wants a well-kept room without the extras.",
    priceNaira: 32000,
    capacity: 2,
    amenities: ["Queen bed", "Air conditioning", "Wi-Fi", "Breakfast option"],
    images: ["/images/rooms/room-5-classic.png", "/images/rooms/room-2-suite.png"],
  },
];

const menuItems = [
  { name: "Jollof Rice & Grilled Chicken", description: "House jollof, grilled chicken thigh, fried plantain.", priceNaira: 6500, category: "food" },
  { name: "Club Sandwich", description: "Chicken, egg, lettuce, tomato, fries.", priceNaira: 5000, category: "food" },
  { name: "Pepper Soup", description: "Goat meat pepper soup, served hot.", priceNaira: 5500, category: "food" },
  { name: "Continental Breakfast", description: "Eggs, toast, sausage, fresh juice.", priceNaira: 4500, category: "food" },
  { name: "Chapman", priceNaira: 3000, category: "drink" },
  { name: "Bottled Water", priceNaira: 500, category: "drink" },
  { name: "Chilled Beer", priceNaira: 1500, category: "drink" },
  { name: "Fresh Orange Juice", priceNaira: 2000, category: "drink" },
];

async function main() {
  for (const room of rooms) {
    await prisma.room.upsert({
      where: { slug: room.slug },
      update: room,
      create: room,
    });
  }
  console.log(`Seeded ${rooms.length} rooms.`);

  // Menu items have no natural unique key to upsert on, so only seed them
  // the first time (skip if the menu already has anything in it) — running
  // this seed again later won't duplicate the menu.
  const existingMenuCount = await prisma.menuItem.count();
  if (existingMenuCount === 0) {
    await prisma.menuItem.createMany({ data: menuItems });
    console.log(`Seeded ${menuItems.length} menu items.`);
  } else {
    console.log("Menu already has items — skipped seeding menu.");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
