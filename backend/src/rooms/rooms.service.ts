import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

interface RoomInput {
  name: string;
  slug: string;
  description: string;
  priceNaira: number;
  capacity?: number;
  amenities?: string[];
  images?: string[];
  videoUrl?: string;
  active?: boolean;
  available?: boolean;
}

@Injectable()
export class RoomsService {
  constructor(private prisma: PrismaService) {}

  findAllActive() {
    return this.prisma.room.findMany({ where: { active: true } });
  }

  findBySlug(slug: string) {
    return this.prisma.room.findUnique({ where: { slug } });
  }

  // Staff-only: every room regardless of active/inactive, newest first.
  findAllAdmin() {
    return this.prisma.room.findMany({ orderBy: { createdAt: "desc" } });
  }

  findById(id: string) {
    return this.prisma.room.findUnique({ where: { id } });
  }

  create(data: RoomInput) {
    return this.prisma.room.create({ data });
  }

  update(id: string, data: Partial<RoomInput>) {
    return this.prisma.room.update({ where: { id }, data });
  }
}
