import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { UserService } from 'src/user/user.service';
import { google } from 'googleapis';

@Injectable()
export class GoogleActionService {
    private readonly logger = new Logger(GoogleActionService.name);

    constructor(private readonly userService: UserService) {}

    async getUpcomingEvents(userId: number): Promise<any[]> {
        const token = await this.userService.getToken(userId, 'google');
        const accessToken = token?.accessToken;
        if (!accessToken) throw new Error('Token Google manquant');

const now = new Date();
const in7Days = new Date(now);
in7Days.setDate(now.getDate() + 7);

const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?` +
    `timeMin=${now.toISOString()}&` +
    `timeMax=${in7Days.toISOString()}&` +
    `singleEvents=true&orderBy=startTime`;


        const headers = { Authorization: `Bearer ${accessToken}` };
        const res = await axios.get(url, { headers });
        return res.data.items || [];
    }

    async getRecentEmails(userId: number): Promise<any[]> {
        const token = await this.userService.getToken(userId, 'google');
        const accessToken = token?.accessToken;
        if (!accessToken) throw new Error('Token Google manquant');

        const gmail = google.gmail({ version: 'v1', auth: accessToken });
        const res = await gmail.users.messages.list({
            userId: 'me',
            labelIds: ['INBOX'],
            maxResults: 10,
        });

        const messages = res.data.messages || [];
        const detailed: any[] = [];

        for (const msg of messages) {
            if (!msg.id) continue;
            const m = await gmail.users.messages.get({ userId: 'me', id: msg.id });
            const subjectHeader = m.data.payload?.headers?.find(h => h.name === 'Subject');
            detailed.push({
                id: msg.id,
                subject: subjectHeader?.value || '',
                snippet: m.data.snippet,
            });
        }

        return detailed;
    }
}



