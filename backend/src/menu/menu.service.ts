import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class MenuService {
  constructor(private prisma: PrismaService) {}

  findActive() {
    return this.prisma.menuItem.findMany({ where: { active: true }, orderBy: { category: "asc" } });
  }

  findAllAdmin() {
    return this.prisma.menuItem.findMany({ orderBy: { createdAt: "desc" } });
  }

  create(data: { name: string; description?: string; priceNaira: number; category: string }) {
    return this.prisma.menuItem.create({ data });
  }

  update(id: string, data: Partial<{ name: string; description: string; priceNaira: number; category: string; active: boolean }>) {
    return this.prisma.menuItem.update({ where: { id }, data });
  }
}
