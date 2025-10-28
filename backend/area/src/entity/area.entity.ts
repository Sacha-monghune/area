import { Entity, PrimaryGeneratedColumn, ManyToOne, OneToMany, CreateDateColumn, Column } from 'typeorm';
import { User } from './user.entity';
import { Action } from './action.entity';
import { Reaction } from './reaction.entity';

@Entity()
export class Area {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => User, user => user.areas, { onDelete: 'CASCADE' })
    user: User;

    @ManyToOne(() => Action, action => action.areas, { eager: true, onDelete: 'CASCADE' })
    action: Action;

    @OneToMany(() => Reaction, reaction => reaction.area, { cascade: true })
    reactions: Reaction[];

    @Column()
    name: string;

    @Column({ default: true })
    isActive: boolean;

    @CreateDateColumn()
    createdAt: Date;
}
