import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { UserService } from 'src/user/user.service';

@Injectable()
export class NotionReactionService {
  private readonly logger = new Logger(NotionReactionService.name);

  constructor(private readonly userService: UserService) {}

  async createTask(userId: number, content: string, databaseId: string) {
    const token = await this.userService.getToken(userId, 'notion');
    const accessToken = token?.accessToken;

    if (!accessToken) {
      this.logger.error(`Aucun token trouvé pour l'utilisateur ${userId}`);
      return;
    }

    // databaseId = '2db78c15596947d487fa0a455ef0ed41'
    if (!databaseId) {
      this.logger.error(`Aucun databaseId fourni pour Notion`);
      return;
    }

    const url = 'https://api.notion.com/v1/pages';
    const body = {
        parent: { database_id: databaseId },
        properties: {
            "Nom de la tâche": {
                title: [
                    {
                        text: { content },
                    },
                ],
            },
            "État": {
                status: { name: "Pas commencé" },
            },
        },
    };

    try {
      const response = await axios.post(url, body, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Notion-Version': '2022-06-28',
          'Content-Type': 'application/json',
        },
      });

      this.logger.log(`✅ Tâche ajoutée dans Notion : ${content}`);
      return response.data;
    } catch (err) {
      this.logger.error(
        'Erreur lors de la création Notion:',
        err.response?.data || err.message,
      );
    }
  }
}
