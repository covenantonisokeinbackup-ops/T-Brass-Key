import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { RoomsService } from "./rooms.service";
import { AdminGuard } from "../auth/admin.guard";

@Controller("rooms")
export class RoomsController {
  constructor(private rooms: RoomsService) {}

  // NOTE: static "admin" routes are declared before the dynamic ":slug" route
  // below — Nest/Express matches routes in registration order, so if ":slug"
  // came first it would swallow "/rooms/admin" as slug="admin".

  @UseGuards(AdminGuard)
  @Get("admin/all")
  findAllAdmin() {
    return this.rooms.findAllAdmin();
  }

  @UseGuards(AdminGuard)
  @Get("admin/:id")
  findByIdAdmin(@Param("id") id: string) {
    return this.rooms.findById(id);
  }

  @UseGuards(AdminGuard)
  @Patch("admin/:id")
  update(@Param("id") id: string, @Body() body: any) {
    return this.rooms.update(id, body);
  }

  @Get()
  findAll() {
    return this.rooms.findAllActive();
  }

  @Get(":slug")
  findOne(@Param("slug") slug: string) {
    return this.rooms.findBySlug(slug);
  }

  @UseGuards(AdminGuard)
  @Post()
  create(@Body() body: any) {
    return this.rooms.create(body);
  }
}
