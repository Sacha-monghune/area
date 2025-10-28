import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entity/user.entity';

@Injectable()
export class UserService {
    constructor(
        @InjectRepository(User)
        private readonly usersRepository: Repository<User>,
    ) {}

    // -------------------
    // CREATE
    // -------------------
    async create(data: Partial<User>): Promise<User> {
        const user = this.usersRepository.create(data);
        return await this.usersRepository.save(user);
    }

    // -------------------
    // READ
    // -------------------
    async findAll(): Promise<User[]> {
        return await this.usersRepository.find({ relations: ['oauthTokens'] });
    }

    async findOneById(id: number): Promise<User> {
        const user = await this.usersRepository.findOne({
            where: { id },
            relations: ['oauthTokens'],
        });
        if (!user) throw new NotFoundException(`User with id ${id} not found`);
        return user;
    }

    async findOneByEmail(email: string): Promise<User | null> {
        return await this.usersRepository.findOne({
            where: { email },
            relations: ['oauthTokens'],
        });
    }

    // -------------------
    // UPDATE
    // -------------------
    async update(id: number, data: Partial<User>): Promise<User> {
        const user = await this.findOneById(id);
        Object.assign(user, data);
        return await this.usersRepository.save(user);
    }

    // -------------------
    // DELETE
    // -------------------
    async remove(id: number): Promise<void> {
        const user = await this.findOneById(id);
        await this.usersRepository.remove(user);
    }

    // -------------------
    // OAUTH TOKEN
    // -------------------
    async getToken(userId: number, service: string) {
        const user = await this.usersRepository.findOne({
            where: { id: userId },
            relations: ['oauthTokens'],
        });

        if (!user) return null;

        return user.oauthTokens.find(token => token.provider === service) ?? null;
    }
}
