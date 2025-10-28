import { Body, Controller, Logger, Post } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reaction } from 'src/entity/reaction.entity';
import { AreaRunner } from 'src/area/area.runner';
import { NotionReactionService } from 'src/reaction/notion.reaction';

@Controller('webhook/discord')
export class DiscordWebhookController {
    private readonly logger = new Logger(DiscordWebhookController.name);

    constructor(
        @InjectRepository(Reaction)
        private readonly reactionRepo: Repository<Reaction>,
        private readonly areaRunner: AreaRunner,
        private readonly notionReaction: NotionReactionService,
    ) {}

    @Post()
    async handleDiscordWebhook(@Body() body: any) {
        const { userId, content, channelId } = body;

        if (!content || !channelId) {
            this.logger.warn('Requête webhook incomplète');
            return { error: 'content et channelId requis' };
        }

        this.logger.log(`Webhook Discord reçu : ${content} (channel ${channelId})`);

        const reaction = await this.reactionRepo
        .createQueryBuilder('reaction')
        .leftJoinAndSelect('reaction.user', 'user')
        .where('user.id = :userId', { userId })
        .andWhere('reaction.provider = :provider', { provider: 'notion' })
        .andWhere(`reaction.params::jsonb @> :params`, {
            params: JSON.stringify({ channelId }),
        })
        .getOne();

        if (!reaction) {
            this.logger.warn(`Aucune réaction trouvée pour le channel ${channelId}`);
            return { error: 'Aucune réaction trouvée pour ce channel' };
        }

        const databaseId = reaction.params?.databaseId;

        if (!databaseId) {
            this.logger.error(`Aucun databaseId trouvé dans la réaction pour le channel ${channelId}`);
            return { error: 'databaseId manquant dans la réaction' };
        }

        await this.areaRunner.triggerNotionReaction(userId, content, databaseId, this.notionReaction);

        this.logger.log(`Réaction Notion déclenchée pour user ${userId}`);
        return { status: 'ok' };
    }
}
