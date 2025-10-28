import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class DiscordReactionService {
  private readonly logger = new Logger(DiscordReactionService.name);
  private readonly botToken = "MTQyMDI3NjE2NjMzMzMwNDg0Mw.GuCzi3.nI_lDo7R3aD2VJbTikEUYozXthdDC3h2BF6djI";

  async sendMessage(channelId: string, content: string) {
    if (!this.botToken) {
      this.logger.error('Aucun token bot Discord trouvé');
      return;
    }

    const url = `https://discord.com/api/v10/channels/${channelId}/messages`;

    try {
      await axios.post(
        url,
        { content },
        {
          headers: {
            Authorization: `Bot ${this.botToken}`,
            'Content-Type': 'application/json',
          },
        }
      );
      this.logger.log(`Message envoyé dans le salon ${channelId} : ${content}`);
    } catch (err) {
      this.logger.error('Erreur envoi Discord:', err.response?.data || err.message);
    }
  }
}
