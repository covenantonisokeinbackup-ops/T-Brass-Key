import { Body, Controller, Post } from "@nestjs/common";
import { PaymentsService } from "./payments.service";

@Controller("payments")
export class PaymentsController {
  constructor(private payments: PaymentsService) {}

  @Post("paystack/init")
  init(@Body() body: { bookingId: string; reference: string }) {
    return this.payments.recordPaystackInit(body.bookingId, body.reference);
  }

  // Point Paystack's dashboard webhook URL here. In production: verify the
  // signature header and re-verify the transaction via Paystack's API before
  // trusting this payload — do not confirm bookings from the raw webhook body alone.
  @Post("paystack/webhook")
  webhook(@Body() body: { event: string; data: { reference: string } }) {
    if (body.event === "charge.success") {
      return this.payments.confirmPayment(body.data.reference);
    }
    return { received: true };
  }
}
