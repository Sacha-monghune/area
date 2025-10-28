import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Area } from '../entity/area.entity';
import { SpotifyActionService } from '../action/spotify.action';
import { GoogleReactionService } from '../reaction/google.reaction';
import { NotionReactionService } from '../reaction/notion.reaction';
import { GoogleActionService } from '../action/google.action';
import { DiscordReactionService } from '../reaction/discord.reaction';

@Injectable()
export class AreaRunner {
  private readonly logger = new Logger(AreaRunner.name);

  private lastSpotifyTracks: Record<number, string[]> = {};

  constructor(
    @InjectRepository(Area)
    private readonly areaRepo: Repository<Area>,
    private readonly spotifyAction: SpotifyActionService,
    private readonly googleReaction: GoogleReactionService,
    private readonly googleCalendarAction: GoogleActionService,
    private readonly discordReaction: DiscordReactionService,
    private readonly notionReaction: NotionReactionService,
  ) {}

  async runAllAreas() {
    const areas = await this.areaRepo.find({
      where: { isActive: true },
      relations: ['action', 'reactions', 'user'],
    });

    for (const area of areas) {
      try {
        await this.runArea(area);
      } catch (err) {
        this.logger.error(`Erreur AREA ${area.name}: ${err.message}`);
      }
    }
  }

  private async runArea(area: Area) {
    const { provider, type, params } = area.action;

    switch (`${provider}/${type}`) {
      case 'spotify/liked_tracks':
        await this.handleSpotifyLikedTracks(area);
        break;

      case 'google/new_event':
        await this.handleGoogleCalendarNewEvent(area);
        break;

      default:
        this.logger.warn(`Action non supportée: ${provider}/${type}`);
    }
  }

  private async handleGoogleCalendarNewEvent(area: Area) {
    const userId = area.user.id;
    const events = await this.googleCalendarAction.getUpcomingEvents(userId);


    for (const reaction of area.reactions) {
      if (reaction.provider === 'discord' && reaction.type === 'send_message') {
        for (const event of events) {
          const msg = `Nouvel événement : ${event.summary} le ${event.start.dateTime || event.start.date}`;
          await this.discordReaction.sendMessage(reaction.params.channelId, msg);
        }
      }
    }
  }

  private async handleSpotifyLikedTracks(area: Area) {
    const userId = area.user.id;
    const tracks = await this.spotifyAction.getLikedTracks(userId);

    const trackIds = tracks.map((t) => t.id);
    const prevTrackIds = this.lastSpotifyTracks[area.id] || [];

    const newTracks = tracks.filter((t) => !prevTrackIds.includes(t.id));
    if (newTracks.length === 0) {
      this.logger.log(`[AREA ${area.id}] Aucun nouveau morceau Spotify.`);
      return;
    }

    this.lastSpotifyTracks[area.id] = trackIds;

    for (const reaction of area.reactions) {
      if (reaction.provider === 'google' && reaction.type === 'add_to_sheet') {
        await this.googleReaction.addSong(
          userId,
          reaction.params.spreadsheetId,
          newTracks,
        );
        this.logger.log(`[AREA ${area.id}] ${newTracks.length} tracks ajoutés à Google Sheet.`);
      } else {
        this.logger.warn(`Réaction non supportée: ${reaction.provider}/${reaction.type}`);
      }
    }
  }

  async triggerNotionReaction(userId: number, content: string, databaseId: string, notionReactionService: any) {
    try {
      await notionReactionService.createTask(userId, content, databaseId);
      this.logger.log(`Tâche Notion créée depuis webhook : "${content}"`);
    } catch (err) {
      this.logger.error('Erreur lors du trigger webhook → Notion:', err.message);
    }
  }

  // @Cron(CronExpression.EVERY_30_SECONDS)
  // async handleCron() {
  //   this.logger.log('AREA Runner démarré');
  //   await this.runAllAreas();
  //   this.logger.log('AREA Runner terminé');
  // }

  @Cron(CronExpression.EVERY_DAY_AT_10AM)
  async handleCron() {
    this.logger.log('AREA Runner démarré');
    await this.runAllAreas();
    this.logger.log('AREA Runner terminé');
  }
}
