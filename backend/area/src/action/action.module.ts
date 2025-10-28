import { Module } from '@nestjs/common';
import { SpotifyActionService } from './spotify.action';
import { ActionController } from './action.controller';
import { UserModule } from 'src/user/user.module';
import {GoogleActionService} from './google.action';
import { DiscordReactionService } from 'src/reaction/discord.reaction';

@Module({
  imports: [UserModule],
  providers: [SpotifyActionService, GoogleActionService, DiscordReactionService],
  controllers: [ActionController]
})
export class ActionModule {}
