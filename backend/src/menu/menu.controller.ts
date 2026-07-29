import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { MenuService } from "./menu.service";
import { AdminGuard } from "../auth/admin.guard";

@Controller("menu")
export class MenuController {
  constructor(private menu: MenuService) {}

  // Guest-facing: only what's currently orderable.
  @Get()
  findActive() {
    return this.menu.findActive();
  }

  @UseGuards(AdminGuard)
  @Get("admin/all")
  findAllAdmin() {
    return this.menu.findAllAdmin();
  }

  @UseGuards(AdminGuard)
  @Post()
  create(@Body() body: any) {
    return this.menu.create(body);
  }

  @UseGuards(AdminGuard)
  @Patch(":id")
  update(@Param("id") id: string, @Body() body: any) {
    return this.menu.update(id, body);
  }
}
