// area.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Area } from '../entity/area.entity';
import { Action } from '../entity/action.entity';
import { Reaction } from '../entity/reaction.entity';
import { AreaService } from './area.service';
import { AreaController } from './area.controller';
import { SpotifyActionService } from '../action/spotify.action';
import { GoogleReactionService } from '../reaction/google.reaction';
import { AreaRunner } from './area.runner';
import { ScheduleModule } from '@nestjs/schedule';
import { UserModule } from 'src/user/user.module';
import { User } from 'src/entity/user.entity';
import { NotionReactionService } from 'src/reaction/notion.reaction';
import { GoogleActionService } from 'src/action/google.action';
import { DiscordReactionService } from 'src/reaction/discord.reaction';

@Module({
  imports: [
    TypeOrmModule.forFeature([Area, Action, Reaction, User]),
    ScheduleModule.forRoot(),
    UserModule
  ],
  controllers: [AreaController],
  providers: [
    AreaService,
    AreaRunner,
    SpotifyActionService,
    GoogleReactionService,
    NotionReactionService,
    DiscordReactionService,
    GoogleActionService
  ],
  exports: [AreaService, AreaRunner],
})
export class AreaModule {}
