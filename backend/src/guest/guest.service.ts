import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class GuestService {
  constructor(private prisma: PrismaService) {}

  // Deliberately minimal — this is a public, unauthenticated lookup keyed by
  // the booking's cuid (unguessable), which acts as the guest's "no login"
  // credential for the duration of their stay. Never return payment/user
  // internals here beyond first name.
  async getStay(bookingId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { room: true, user: true },
    });
    if (!booking) throw new NotFoundException("Stay not found.");

    return {
      id: booking.id,
      status: booking.status,
      guestFirstName: booking.user.fullName.split(" ")[0],
      roomName: booking.room.name,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      canOrder: booking.status === "CHECKED_IN",
    };
  }

  // This is what the PERMANENT, printed door QR points to — a physical room
  // number rather than a specific booking. It resolves to whichever booking
  // (if any) is currently checked into that door right now.
  async getStayByDoor(physicalRoomId: string) {
    const physicalRoom = await this.prisma.physicalRoom.findUnique({ where: { id: physicalRoomId } });
    if (!physicalRoom) throw new NotFoundException("This QR code isn't recognized.");

    const booking = await this.prisma.booking.findFirst({
      where: { physicalRoomId, status: "CHECKED_IN" },
      include: { room: true, user: true },
    });

    if (!booking) {
      return { occupied: false, roomNumber: physicalRoom.number };
    }

    return {
      occupied: true,
      bookingId: booking.id,
      roomNumber: physicalRoom.number,
      guestFirstName: booking.user.fullName.split(" ")[0],
      roomName: booking.room.name,
      canOrder: true,
    };
  }
}
