import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { UserService } from 'src/user/user.service';

@Injectable()
export class SpotifyActionService {
    private readonly logger = new Logger(SpotifyActionService.name);
    private lastLikedTrackDate: Record<number, string> = {};

    constructor(private readonly userService: UserService) {}

    async getLikedTracks(userId: number): Promise<any[]> {
        const token = await this.userService.getToken(userId, "spotify");
        const accessToken = token?.accessToken;
        const limit = 50;
        let offset = 0;
        let newTracks: any[] = [];
        const lastSeenDate = this.lastLikedTrackDate[userId];

        if (!accessToken) {
            throw new Error(`Token Spotify manquant pour l'utilisateur ${userId}`);
        }

        try {
            while (true) {
                const url = `https://api.spotify.com/v1/me/tracks?limit=${limit}&offset=${offset}`;
                const headers = { Authorization: `Bearer ${accessToken}` };
                const response = await axios.get(url, { headers });

                const items = response.data.items;
                if (!items.length) break;

                for (const item of items) {
                    const addedAt = item.added_at;
                    if (!lastSeenDate || new Date(addedAt) > new Date(lastSeenDate)) {
                        newTracks.push({
                            name: item.track.name,
                            artist: item.track.artists.map((a: any) => a.name).join(', '),
                            added_at: addedAt,
                        });
                    } else {
                        break;
                    }
                }

                if (lastSeenDate && newTracks.length < items.length) break;

                offset += limit;
                await new Promise((r) => setTimeout(r, 200));
            }

            if (newTracks.length > 0) {
                const newest = newTracks[0].added_at;
                this.lastLikedTrackDate[userId] = newest;
                this.logger.log(`Mis à jour du dernier like pour user ${userId} : ${newest}`);
            }

            this.logger.log(`${newTracks.length} nouveaux likes détectés`);
            return newTracks.reverse();
        } catch (err) {
            this.logger.error(`Erreur lors de la récupération des likes Spotify : ${err.message}`);
            throw err;
        }
    }
}
