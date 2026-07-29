import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { ServiceRequestsService } from "./service-requests.service";
import { AdminGuard } from "../auth/admin.guard";

@Controller("service-requests")
export class ServiceRequestsController {
  constructor(private requests: ServiceRequestsService) {}

  // Guest-facing.
  @Post()
  create(@Body() body: { bookingId: string; type: string; note?: string }) {
    return this.requests.create(body.bookingId, body.type, body.note);
  }

  // Staff-only: the ops queue.
  @UseGuards(AdminGuard)
  @Get("ops")
  findAllForOps() {
    return this.requests.findAllForOps();
  }

  @UseGuards(AdminGuard)
  @Patch(":id/status")
  updateStatus(@Param("id") id: string, @Body() body: { status: string }) {
    return this.requests.updateStatus(id, body.status as any);
  }
}
