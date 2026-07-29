import { Module } from "@nestjs/common";
import { PhysicalRoomsController } from "./physical-rooms.controller";
import { PhysicalRoomsService } from "./physical-rooms.service";
import { PrismaService } from "../prisma/prisma.service";

@Module({
  controllers: [PhysicalRoomsController],
  providers: [PhysicalRoomsService, PrismaService],
})
export class PhysicalRoomsModule {}
