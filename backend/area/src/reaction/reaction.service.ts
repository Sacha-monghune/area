import { Injectable } from '@nestjs/common';

@Injectable()
export class ReactionService {

    // GOOGLE //

    // async addTracksToGoogleSheet(googleAccessToken: string, spreadsheetId: string, tracks: any) {
    //     const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/A1:append?valueInputOption=USER_ENTERED`;
    //     const headers = {
    //         Authorization: `Bearer ${googleAccessToken}`,
    //         'Content-Type': 'application/json',
    //     };
    //     const data = { values: tracks.map(title => [title]) };
    //     await axios.post(url, data, { headers });
    // }

    // async getSheetTitles(googleAccessToken: string, spreadsheetId: string): Promise<string[]> {
    //     const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/A:A`;
    //     const headers = { Authorization: `Bearer ${googleAccessToken}` };
    //     const response = await axios.get(url, { headers });
    //     return (response.data.values || []).map((row: string[]) => row[0]);
    // }

    // GOOGLE //
}
