import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { Reaction } from './reaction.entity';
import { Area } from './area.entity';

@Entity()
export class Action {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => User, user => user.actions, { onDelete: 'CASCADE' })
    user: User;

    @OneToMany(() => Reaction, reaction => reaction.action)
    reactions: Reaction[];

    @OneToMany(() => Area, area => area.action)
    areas: Area[];

    @Column()
    provider: string; // spotify, google, youtube...

    @Column()
    type: string; // exemple: liked_tracks, new_video, new_email...

    @Column({ type: 'json', nullable: true })
    params: Record<string, any>;

    @CreateDateColumn()
    createdAt: Date;
}
