import { Controller, Get, Param } from "@nestjs/common";
import { GuestService } from "./guest.service";

@Controller("guest")
export class GuestController {
  constructor(private guest: GuestService) {}

  // The permanent door QR points here.
  @Get("door/:physicalRoomId")
  getStayByDoor(@Param("physicalRoomId") physicalRoomId: string) {
    return this.guest.getStayByDoor(physicalRoomId);
  }

  @Get(":bookingId")
  getStay(@Param("bookingId") bookingId: string) {
    return this.guest.getStay(bookingId);
  }
}
