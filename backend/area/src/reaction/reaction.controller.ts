import { Controller, Get } from '@nestjs/common';
import { SpotifyActionService } from 'src/action/spotify.action';
import { UserService } from 'src/user/user.service';
import { GoogleReactionService } from './google.reaction';

@Controller('reaction')
export class ReactionController {
    constructor(
        private readonly userService: UserService,
        private readonly spotifyActionService: SpotifyActionService,
        private readonly googleReactionService: GoogleReactionService,
    ) {}

    // @Get('google')
    async addSong(
        userId: number,
        spreadsheetId: string,
        // range: string,
        tracks: { name: string; artist: string; }
    ) {
        spreadsheetId = '1gNN9JXJoJ8A3BcUpoHrpAlpDt-ACw1aYToM5_qzETpo';
        const tokenGoogle = await this.userService.getToken(userId, "google");
        const tokenSpotify = await this.userService.getToken(userId, "spotify");

        console.log("token S =>", tokenSpotify?.accessToken);
        console.log("token G =>", tokenGoogle?.accessToken);
        // tracks = await this.spotifyActionService.getLikedTracks(tokenSpotify?.accessToken)

        // for (const track of tracks) {
        await this.googleReactionService.addLikedTrackToSheet(spreadsheetId, tracks, tokenGoogle?.accessToken);
        // }
        return tracks
    }
}
