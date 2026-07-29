import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { OrdersService } from "./orders.service";
import { AdminGuard } from "../auth/admin.guard";

@Controller("orders")
export class OrdersController {
  constructor(private orders: OrdersService) {}

  // Guest-facing: no auth — bookingId in the body is the guest's "credential".
  @Post()
  create(@Body() body: { bookingId: string; items: { menuItemId: string; qty: number }[] }) {
    return this.orders.create(body.bookingId, body.items);
  }

  @Get("stay/:bookingId")
  findForStay(@Param("bookingId") bookingId: string) {
    return this.orders.findForStay(bookingId);
  }

  // Staff-only: the kitchen queue.
  @UseGuards(AdminGuard)
  @Get("kitchen")
  findAllForKitchen() {
    return this.orders.findAllForKitchen();
  }

  @UseGuards(AdminGuard)
  @Patch(":id/status")
  updateStatus(@Param("id") id: string, @Body() body: { status: string }) {
    return this.orders.updateStatus(id, body.status as any);
  }
}
