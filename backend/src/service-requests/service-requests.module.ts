import { Module } from "@nestjs/common";
import { ServiceRequestsController } from "./service-requests.controller";
import { ServiceRequestsService } from "./service-requests.service";
import { PrismaService } from "../prisma/prisma.service";

@Module({
  controllers: [ServiceRequestsController],
  providers: [ServiceRequestsService, PrismaService],
})
export class ServiceRequestsModule {}
