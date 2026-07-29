import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { PhysicalRoomsService } from "./physical-rooms.service";
import { AdminGuard } from "../auth/admin.guard";

@Controller("physical-rooms")
@UseGuards(AdminGuard)
export class PhysicalRoomsController {
  constructor(private physicalRooms: PhysicalRoomsService) {}

  @Get()
  findAllWithOccupancy() {
    return this.physicalRooms.findAllWithOccupancy();
  }

  @Get("by-room")
  findForRoomType(@Query("roomId") roomId: string) {
    return this.physicalRooms.findForRoomType(roomId);
  }

  @Post()
  create(@Body() body: { roomId: string; number: string; floor?: string }) {
    return this.physicalRooms.create(body);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() body: any) {
    return this.physicalRooms.update(id, body);
  }
}
