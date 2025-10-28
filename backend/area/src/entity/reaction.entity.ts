import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { Action } from './action.entity';
import { Area } from './area.entity';

@Entity()
export class Reaction {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => User, user => user.reactions, { onDelete: 'CASCADE' })
    user: User;

    @ManyToOne(() => Action, action => action.reactions, { onDelete: 'CASCADE' })
    action: Action;

    @ManyToOne(() => Area, area => area.reactions, { onDelete: 'CASCADE' })
    area: Area;

    @Column()
    provider: string;

    @Column()
    type: string;

    @Column({ type: 'json', nullable: true })
    params: Record<string, any>;

    @CreateDateColumn()
    createdAt: Date;
}
