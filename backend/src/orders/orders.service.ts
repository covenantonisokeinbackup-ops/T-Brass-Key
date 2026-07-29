import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

interface OrderItemInput {
  menuItemId: string;
  qty: number;
}

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async create(bookingId: string, itemInputs: OrderItemInput[]) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundException("Stay not found.");
    if (booking.status !== "CHECKED_IN") {
      throw new BadRequestException("Ordering is only available during an active, checked-in stay.");
    }
    if (!itemInputs?.length) {
      throw new BadRequestException("Add at least one item.");
    }

    const menuItemIds = itemInputs.map((i) => i.menuItemId);
    const menuItems = await this.prisma.menuItem.findMany({ where: { id: { in: menuItemIds }, active: true } });

    // Snapshot name/price at order time — never trust a price the client sent.
    const items = itemInputs.map((input) => {
      const menuItem = menuItems.find((m) => m.id === input.menuItemId);
      if (!menuItem) throw new BadRequestException("One of the selected items is no longer available.");
      return {
        menuItemId: menuItem.id,
        name: menuItem.name,
        priceNaira: menuItem.priceNaira,
        qty: input.qty,
      };
    });

    const totalNaira = items.reduce((sum, i) => sum + i.priceNaira * i.qty, 0);

    return this.prisma.order.create({
      data: { bookingId, items, totalNaira },
    });
  }

  findForStay(bookingId: string) {
    return this.prisma.order.findMany({ where: { bookingId }, orderBy: { createdAt: "desc" } });
  }

  // Staff-only: every active order across every guest currently staying,
  // newest first — this is the kitchen queue.
  findAllForKitchen() {
    return this.prisma.order.findMany({
      where: { status: { not: "DELIVERED" } },
      include: { booking: { include: { room: true, user: true } } },
      orderBy: { createdAt: "asc" },
    });
  }

  updateStatus(id: string, status: "PENDING" | "ACCEPTED" | "PREPARING" | "READY" | "DELIVERED") {
    return this.prisma.order.update({ where: { id }, data: { status } });
  }
}
