import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { Area } from '../entity/area.entity';
import { Action } from '../entity/action.entity';
import { Reaction } from '../entity/reaction.entity';
import { User } from '../entity/user.entity';

@Injectable()
export class AreaService {
    constructor(
        @InjectRepository(Area) private areaRepo: Repository<Area>,
        @InjectRepository(Action) private actionRepo: Repository<Action>,
        @InjectRepository(Reaction) private reactionRepo: Repository<Reaction>,
        @InjectRepository(User) private userRepo: Repository<User>,
    ) {}

    async createArea(body: any) {
        const { userId, action, reactions, name } = body;

        const user = await this.userRepo.findOne({ where: { id: userId } });
        if (!user) throw new Error('Utilisateur introuvable');

        const newAction = this.actionRepo.create({ ...action, user });
        await this.actionRepo.save(newAction);

        const newReaction = this.reactionRepo.create({ ...reactions, user });
        await this.reactionRepo.save(newReaction);

        const area = this.areaRepo.create({
            name,
            user: user as User,
            action: newAction,
            reactions: [newReaction],
            isActive: true,
        } as DeepPartial<Area>);
        await this.areaRepo.save(area);

        return { message: 'AREA créée avec succès', area };
    }
}

