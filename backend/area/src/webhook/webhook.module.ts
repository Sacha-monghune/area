import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DiscordWebhookController } from './discord.webhook.controller';
import { Area } from 'src/entity/area.entity';
import { AreaModule } from 'src/area/area.module';
import { ReactionModule } from 'src/reaction/reaction.module';
import { Reaction } from 'src/entity/reaction.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([Area, Reaction]),
        AreaModule,
        ReactionModule,
    ],
    controllers: [DiscordWebhookController],
})
export class WebhookModule {}
