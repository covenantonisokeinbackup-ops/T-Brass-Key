import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

const VALID_TYPES = [
  "housekeeping",
  "laundry",
  "taxi",
  "airport_pickup",
  "maintenance",
  "extra_towels",
  "wake_up_call",
];

@Injectable()
export class ServiceRequestsService {
  constructor(private prisma: PrismaService) {}

  async create(bookingId: string, type: string, note?: string) {
    if (!VALID_TYPES.includes(type)) {
      throw new BadRequestException("Unrecognized request type.");
    }
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundException("Stay not found.");
    if (booking.status !== "CHECKED_IN") {
      throw new BadRequestException("Requests are only available during an active, checked-in stay.");
    }

    return this.prisma.serviceRequest.create({ data: { bookingId, type, note } });
  }

  // Staff-only: the ops queue (housekeeping/reception), open requests first.
  findAllForOps() {
    return this.prisma.serviceRequest.findMany({
      where: { status: { not: "DONE" } },
      include: { booking: { include: { room: true, user: true } } },
      orderBy: { createdAt: "asc" },
    });
  }

  updateStatus(id: string, status: "PENDING" | "ACKNOWLEDGED" | "DONE") {
    return this.prisma.serviceRequest.update({ where: { id }, data: { status } });
  }
}
