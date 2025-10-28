import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { UserService } from 'src/user/user.service';

@Injectable()
export class GoogleReactionService {
    constructor(
            private readonly userService: UserService,
    ) {}

    private readonly logger = new Logger(GoogleReactionService.name);

    async addRowToSheet(
        spreadsheetId: string,
        values: any[],
        accessToken?: string,
    ): Promise<void> {
        const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/A1:append?valueInputOption=USER_ENTERED`;

        const body = {
            values: [values],
        };

        const headers = {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
        };

        try {
            await axios.post(url, body, { headers });
            this.logger.log(`Ligne ajoutée à Google Sheet ${spreadsheetId}`);
        } catch (err) {
            this.logger.error('Erreur lors de l\'ajout dans Google Sheets');
            this.logger.error(err.response?.data || err.message);
            throw err;
        }
    }

    async addLikedTrackToSheet(
        spreadsheetId: string,
        track: { name: string; artist: string;},
        accessToken?: string,
    ): Promise<void> {
        const values = [track.name, track.artist, new Date().toISOString()];
        await this.addRowToSheet(spreadsheetId, values, accessToken);
    }

    async addSong(
        userId: number,
        spreadsheetId: string,
        tracks: { name: string; artist: string }[],
    ): Promise<void> {
        if (!tracks || tracks.length === 0) {
            this.logger.warn('⚠️ Aucun élément à ajouter.');
            return;
        }

        const tokenGoogle = await this.userService.getToken(userId, 'google');
        if (!tokenGoogle?.accessToken) {
            throw new Error('Token Google manquant');
        }

        const values: any[][] = tracks.map(track => [
            track.name,
            track.artist,
            new Date().toISOString(),
        ]);

        const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/A1:append?valueInputOption=USER_ENTERED`;

        try {
            await axios.post(url, { values }, {
                headers: {
                    Authorization: `Bearer ${tokenGoogle.accessToken}`,
                    'Content-Type': 'application/json',
                },
            });

        this.logger.log(`${tracks.length} lignes ajoutées dans Google Sheet ${spreadsheetId}`);
        } catch (err) {
            this.logger.error('🚨 Erreur lors de l’ajout dans Google Sheets');
            this.logger.error(err.response?.data || err.message);
            throw err;
        }
}

}
