import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { RoomsModule } from "./rooms/rooms.module";
import { BookingsModule } from "./bookings/bookings.module";
import { PaymentsModule } from "./payments/payments.module";
import { AuthModule } from "./auth/auth.module";
import { GuestModule } from "./guest/guest.module";
import { MenuModule } from "./menu/menu.module";
import { OrdersModule } from "./orders/orders.module";
import { ServiceRequestsModule } from "./service-requests/service-requests.module";
import { PhysicalRoomsModule } from "./physical-rooms/physical-rooms.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    RoomsModule,
    BookingsModule,
    PaymentsModule,
    GuestModule,
    MenuModule,
    OrdersModule,
    ServiceRequestsModule,
    PhysicalRoomsModule,
  ],
})
export class AppModule {}
