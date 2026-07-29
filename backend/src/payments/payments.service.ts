import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class PaymentsService {
  constructor(private prisma: PrismaService) {}

  async recordPaystackInit(bookingId: string, reference: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundException("Booking not found.");

    return this.prisma.payment.create({
      data: {
        bookingId,
        provider: "PAYSTACK",
        reference,
        amountNaira: booking.totalNaira,
      },
    });
  }

  // Call this from the Paystack webhook controller once `charge.success` is verified
  // against Paystack's own verify-transaction endpoint (never trust the webhook body alone).
  async confirmPayment(reference: string) {
    const payment = await this.prisma.payment.update({
      where: { reference },
      data: { status: "SUCCESSFUL" },
    });

    await this.prisma.booking.update({
      where: { id: payment.bookingId },
      data: { status: "CONFIRMED" },
    });

    // TODO Phase 2: trigger WhatsApp + email confirmation, generate invoice PDF.
    return payment;
  }
}
