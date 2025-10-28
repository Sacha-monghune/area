import { Body, Controller, Get, Logger, Post } from '@nestjs/common';
import { UserService } from 'src/user/user.service';
import { SpotifyActionService } from './spotify.action';
import { GoogleActionService } from './google.action';
import { DiscordReactionService } from 'src/reaction/discord.reaction';

@Controller('action')
export class ActionController {
    private readonly logger = new Logger(ActionController.name);

    constructor(
        private readonly spotifyActionService: SpotifyActionService,
        private readonly userService: UserService,
        private readonly googleActionService: GoogleActionService,
        private readonly discordReaction: DiscordReactionService
    ) {}

    @Get('spotify/get_track')
    async getLikes(
        userId: number,
    ) {
        const tracks = await this.spotifyActionService.getLikedTracks(userId);

        console.log("tracks =>", tracks)
        return tracks
    }

    @Post('google/notifications')
    async handleNotification(@Body() body: any) {
        this.logger.log('Notification Pub/Sub Gmail reçue');

        const messageData = Buffer.from(body.message.data, 'base64').toString();
        const parsed = JSON.parse(messageData);
    
        // Ex : parsed.emailAddress
        const userId = await this.userService.findOneByEmail(parsed.emailAddress);

        if (!userId) return;

        const emails = await this.googleActionService.getRecentEmails(userId.id);
        for (const mail of emails) {
            if (mail.subject.includes('urgent')) {
                await this.discordReaction.sendMessage(
                'TON_WEBHOOK_DISCORD',
                `📧 Mail URGENT reçu : **${mail.subject}**\n${mail.snippet}`
            );
          }
        }
    }
}
