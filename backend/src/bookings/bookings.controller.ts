import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { BookingsService } from "./bookings.service";
import { AdminGuard } from "../auth/admin.guard";

@Controller("bookings")
export class BookingsController {
  constructor(private bookings: BookingsService) {}

  @Post()
  create(@Body() body: any) {
    return this.bookings.create(body);
  }

  @Get("user/:userId")
  findForUser(@Param("userId") userId: string) {
    return this.bookings.findForUser(userId);
  }

  // Staff-only: dashboard numbers. Declared before ":id/status" for clarity,
  // though as a static GET route it can't collide with that dynamic PATCH anyway.
  @UseGuards(AdminGuard)
  @Get("analytics")
  getAnalytics() {
    return this.bookings.getAnalytics();
  }

  // Staff-only: every booking across every guest.
  @UseGuards(AdminGuard)
  @Get()
  findAll() {
    return this.bookings.findAll();
  }

  // Not guarded — the guest portal shows this too (their own running total),
  // keyed by the same unguessable bookingId used everywhere else guest-side.
  @Get(":id/bill")
  getBill(@Param("id") id: string) {
    return this.bookings.getBill(id);
  }

  // Staff-only: move a booking through its lifecycle
  // (PENDING -> CONFIRMED -> CHECKED_IN -> CHECKED_OUT, or CANCELLED).
  @UseGuards(AdminGuard)
  @Patch(":id/status")
  updateStatus(@Param("id") id: string, @Body() body: { status: string; physicalRoomId?: string }) {
    return this.bookings.updateStatus(id, body.status as any, body.physicalRoomId);
  }
}
