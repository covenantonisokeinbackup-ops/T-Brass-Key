import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

interface CreateBookingInput {
  roomId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  specialRequest?: string;
  guestName: string;
  guestEmail: string;
  guestPhone?: string;
}

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async isRoomAvailable(roomId: string, checkIn: Date, checkOut: Date) {
    // A room is unavailable if any non-cancelled booking overlaps the requested range.
    const overlapping = await this.prisma.booking.findFirst({
      where: {
        roomId,
        status: { notIn: ["CANCELLED"] },
        AND: [{ checkIn: { lt: checkOut } }, { checkOut: { gt: checkIn } }],
      },
    });
    return !overlapping;
  }

  async create(input: CreateBookingInput) {
    const checkIn = new Date(input.checkIn);
    const checkOut = new Date(input.checkOut);

    if (checkOut <= checkIn) {
      throw new BadRequestException("Check-out must be after check-in.");
    }

    const room = await this.prisma.room.findUnique({ where: { id: input.roomId } });
    if (!room || !room.active) {
      throw new BadRequestException("This room is not available.");
    }
    if (!room.available) {
      throw new BadRequestException("This room is currently marked unavailable (e.g. maintenance).");
    }

    const available = await this.isRoomAvailable(input.roomId, checkIn, checkOut);
    if (!available) {
      throw new BadRequestException("This room is already booked for those dates.");
    }

    // Guest checkout: find or create a User by email, no password required.
    // If they later register properly, this same row becomes their real account.
    const user = await this.prisma.user.upsert({
      where: { email: input.guestEmail },
      update: { fullName: input.guestName, phone: input.guestPhone },
      create: {
        email: input.guestEmail,
        fullName: input.guestName,
        phone: input.guestPhone,
      },
    });

    const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
    const totalNaira = nights * room.priceNaira;

    // Booking is created PENDING; it only moves to CONFIRMED once the Payment
    // webhook (Paystack/Stripe) reports success — see payments module.
    return this.prisma.booking.create({
      data: {
        userId: user.id,
        roomId: input.roomId,
        checkIn,
        checkOut,
        guests: input.guests,
        totalNaira,
        specialRequest: input.specialRequest,
      },
      include: { room: true },
    });
  }

  findForUser(userId: string) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { room: true, payment: true },
      orderBy: { createdAt: "desc" },
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: { room: true, user: true, payment: true },
      orderBy: { createdAt: "desc" },
    });
  }

  async updateStatus(
    id: string,
    status: "PENDING" | "CONFIRMED" | "CHECKED_IN" | "CHECKED_OUT" | "CANCELLED",
    physicalRoomId?: string
  ) {
    if (status === "CHECKED_IN") {
      const booking = await this.prisma.booking.findUnique({ where: { id } });
      if (!booking) throw new BadRequestException("Booking not found.");
      if (!physicalRoomId) {
        throw new BadRequestException("Assign a physical room (door) before checking the guest in.");
      }

      const physicalRoom = await this.prisma.physicalRoom.findUnique({ where: { id: physicalRoomId } });
      if (!physicalRoom || physicalRoom.roomId !== booking.roomId) {
        throw new BadRequestException("That door doesn't belong to this booking's room type.");
      }

      const alreadyOccupied = await this.prisma.booking.findFirst({
        where: { physicalRoomId, status: "CHECKED_IN", id: { not: id } },
      });
      if (alreadyOccupied) {
        throw new BadRequestException("That door is already occupied by another checked-in guest.");
      }

      return this.prisma.booking.update({ where: { id }, data: { status, physicalRoomId } });
    }

    return this.prisma.booking.update({ where: { id }, data: { status } });
  }

  // The guest's running total: room charge plus every DELIVERED order.
  // Orders still in the kitchen queue don't count yet — only delivered items
  // are actually owed.
  async getBill(id: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        room: true,
        user: true,
        orders: { where: { status: "DELIVERED" } },
      },
    });
    if (!booking) return null;

    const ordersTotal = booking.orders.reduce((sum, o) => sum + o.totalNaira, 0);

    return {
      bookingId: booking.id,
      guestName: booking.user.fullName,
      roomName: booking.room.name,
      roomChargeNaira: booking.totalNaira,
      deliveredOrdersNaira: ordersTotal,
      totalDueNaira: booking.totalNaira + ordersTotal,
      orders: booking.orders,
    };
  }

  // Staff-only dashboard numbers. Computed in JS rather than SQL date-grouping
  // since the dataset is small right now — revisit with proper groupBy queries
  // once booking volume grows enough for this to matter for performance.
  async getAnalytics() {
    const [revenueAgg, totalBookings, totalGuests, statusGroups, allBookings, totalRooms] = await Promise.all([
      this.prisma.booking.aggregate({
        _sum: { totalNaira: true },
        where: { status: { not: "CANCELLED" } },
      }),
      this.prisma.booking.count(),
      this.prisma.user.count(),
      this.prisma.booking.groupBy({ by: ["status"], _count: { _all: true } }),
      this.prisma.booking.findMany({ include: { room: true } }),
      this.prisma.room.count({ where: { active: true } }),
    ]);

    const now = new Date();
    const occupiedRoomIds = new Set(
      allBookings
        .filter((b) => b.status !== "CANCELLED" && new Date(b.checkIn) <= now && new Date(b.checkOut) > now)
        .map((b) => b.roomId)
    );

    const monthKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const monthly: Record<string, { revenueNaira: number; bookings: number }> = {};
    const roomCounts: Record<string, { name: string; bookings: number }> = {};

    for (const b of allBookings) {
      if (b.status === "CANCELLED") continue;

      const key = monthKey(new Date(b.createdAt));
      if (!monthly[key]) monthly[key] = { revenueNaira: 0, bookings: 0 };
      monthly[key].revenueNaira += b.totalNaira;
      monthly[key].bookings += 1;

      if (!roomCounts[b.roomId]) roomCounts[b.roomId] = { name: b.room.name, bookings: 0 };
      roomCounts[b.roomId].bookings += 1;
    }

    const revenueByMonth = Object.entries(monthly)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([month, v]) => ({ month, ...v }));

    const topRooms = Object.values(roomCounts)
      .sort((a, b) => b.bookings - a.bookings)
      .slice(0, 5);

    const statusBreakdown = Object.fromEntries(statusGroups.map((g) => [g.status, g._count._all]));

    return {
      totalRevenueNaira: revenueAgg._sum.totalNaira || 0,
      totalBookings,
      totalGuests,
      occupiedRooms: occupiedRoomIds.size,
      totalRooms,
      occupancyRate: totalRooms > 0 ? occupiedRoomIds.size / totalRooms : 0,
      statusBreakdown,
      revenueByMonth,
      topRooms,
    };
  }
}
