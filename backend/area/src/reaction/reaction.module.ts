import { Module } from '@nestjs/common';
import { ReactionService } from './reaction.service';
import { ReactionController } from './reaction.controller';
import { UserModule } from 'src/user/user.module';
import { SpotifyActionService } from 'src/action/spotify.action';
import { GoogleReactionService } from './google.reaction';
import { NotionProvider } from 'src/auth/providers/notion.provider';
import { NotionReactionService } from './notion.reaction';
import { DiscordReactionService } from './discord.reaction';
import { GoogleActionService } from '../action/google.action'
// import { DiscordActionService } from 'src/action/discord.service';

@Module({
  imports: [UserModule],
  providers: [
    ReactionService,
    SpotifyActionService,
    GoogleReactionService,
    NotionProvider,
    NotionReactionService,
    DiscordReactionService,
    GoogleActionService
  ],
  controllers: [ReactionController],
  exports: [NotionReactionService]
})
export class ReactionModule {}
