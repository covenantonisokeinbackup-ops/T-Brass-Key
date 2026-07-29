import { Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";

@Injectable()
export class AuthService {
  constructor(private jwt: JwtService) {}

  login(password: string) {
    // Simple shared-password admin auth for now — one login shared by hotel
    // staff. Fine for a single small team; move to per-user accounts with
    // hashed passwords before onboarding multiple staff with different
    // permission levels.
    if (!process.env.ADMIN_PASSWORD) {
      throw new UnauthorizedException("Admin login is not configured on the server yet.");
    }
    if (password !== process.env.ADMIN_PASSWORD) {
      throw new UnauthorizedException("Incorrect password.");
    }

    const token = this.jwt.sign({ role: "admin" });
    return { token };
  }
}
