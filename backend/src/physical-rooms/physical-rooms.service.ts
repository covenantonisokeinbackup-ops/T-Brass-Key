import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class PhysicalRoomsService {
  constructor(private prisma: PrismaService) {}

  findForRoomType(roomId: string) {
    return this.prisma.physicalRoom.findMany({
      where: { roomId },
      orderBy: { number: "asc" },
    });
  }

  // Staff-only: every door across every room type, with whichever booking
  // currently occupies it (if any) — this is what the check-in picker uses
  // to only offer doors that are actually free right now.
  async findAllWithOccupancy() {
    const physicalRooms = await this.prisma.physicalRoom.findMany({
      include: { room: true },
      orderBy: [{ room: { name: "asc" } }, { number: "asc" }],
    });

    const occupied = await this.prisma.booking.findMany({
      where: { status: "CHECKED_IN", physicalRoomId: { not: null } },
      select: { physicalRoomId: true },
    });
    const occupiedIds = new Set(occupied.map((b) => b.physicalRoomId));

    return physicalRooms.map((pr) => ({ ...pr, occupied: occupiedIds.has(pr.id) }));
  }

  create(data: { roomId: string; number: string; floor?: string }) {
    return this.prisma.physicalRoom.create({ data });
  }

  update(id: string, data: Partial<{ number: string; floor: string; active: boolean }>) {
    return this.prisma.physicalRoom.update({ where: { id }, data });
  }
}
