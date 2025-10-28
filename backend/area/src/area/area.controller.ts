import {
  Controller,
  Post,
  Body,
  BadRequestException,
  Redirect,
  Res,
} from '@nestjs/common';
import { AreaService } from './area.service';
import { UserService } from 'src/user/user.service';
import type { Response } from 'express';

@Controller('area')
export class AreaController {
  constructor(
    private readonly areaService: AreaService,
    private readonly userService: UserService,
  ) {}

    @Post('create')
    async createArea(@Body() body: any, @Res() res: Response) {
      const { userId, action, reactions } = body;

      if (!userId || !action || !reactions) {
        return res.status(400).json({ error: 'Champs manquants' });
      }

      // Vérifie l’action
      const actionToken = await this.userService.getToken(userId, action.provider);
      if (!actionToken) {
        return res.status(302).json({ redirect: `/auth/${action.provider}/login/${userId}` });
        // return res.redirect(`/auth/${action.provider}/login/${userId}`);
      }

      const reactionList = Array.isArray(reactions) ? reactions : [reactions];
      for (const reaction of reactionList) {
        const reactionToken = await this.userService.getToken(userId, reaction.provider);
        if (!reactionToken) {
            return res.status(302).json({ redirect: `/auth/${reaction.provider}/login/${userId}` });
        //   return `/auth/${reaction.provider}/login/${userId}`;
        }
      }

      const area = await this.areaService.createArea(body);
      return res.json(area);
    }
}
