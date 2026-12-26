import { AchievementPopup } from './achievementPopup';
import type { Achievement } from './types';

const ACHIEVEMENTS_STORAGE_KEY = 'tiny-island:achievements';

export class AchievementSystem {
    private readonly _unlocked = new Map<string, Achievement>();
    private readonly _queue: Achievement[] = [];
    private readonly _popup = new AchievementPopup();
    private _isShowing = false;

    constructor() {
        this.loadUnlocked();
    }

    public unlock(achievement: Achievement): boolean {
        this.validate(achievement);
        if (this._unlocked.has(achievement.id)) return false;

        this._unlocked.set(achievement.id, { ...achievement });
        this.saveUnlocked();
        this._queue.push({ ...achievement });
        this.showNext();
        return true;
    }

    public isUnlocked(id: string): boolean {
        return this._unlocked.has(id);
    }

    public get unlockedIds(): readonly string[] {
        return [...this._unlocked.keys()];
    }

    public get unlockedAchievements(): readonly Achievement[] {
        return [...this._unlocked.values()].map(achievement => ({ ...achievement }));
    }

    private loadUnlocked(): void {
        try {
            const stored = window.localStorage.getItem(ACHIEVEMENTS_STORAGE_KEY);
            if (stored === null) return;

            const saved: unknown = JSON.parse(stored);
            if (!Array.isArray(saved)) {
                throw new TypeError('Saved achievements must be an array.');
            }

            const achievements = saved.filter(
                (value: unknown): value is Achievement => this.isAchievement(value),
            );
            if (achievements.length !== saved.length) {
                throw new TypeError('Saved achievements contain invalid data.');
            }

            for (const achievement of achievements) {
                this.validate(achievement);
            }
            for (const achievement of achievements) {
                this._unlocked.set(achievement.id, achievement);
            }
        } catch (error) {
            console.error('Failed to load achievements from local storage:', error);
        }
    }

    private saveUnlocked(): void {
        try {
            window.localStorage.setItem(
                ACHIEVEMENTS_STORAGE_KEY,
                JSON.stringify(this.unlockedAchievements),
            );
        } catch (error) {
            console.error('Failed to save achievements to local storage:', error);
        }
    }

    private showNext(): void {
        if (this._isShowing) return;

        const achievement = this._queue.shift();
        if (!achievement) return;

        this._isShowing = true;
        this._popup.show(achievement, () => {
            this._isShowing = false;
            this.showNext();
        });
    }

    private validate(achievement: Achievement): void {
        if (!achievement.id.trim()) {
            throw new RangeError('Achievement id must not be empty.');
        }
        if (!achievement.title.trim()) {
            throw new RangeError('Achievement title must not be empty.');
        }
        if (!achievement.description.trim()) {
            throw new RangeError('Achievement description must not be empty.');
        }
        if (
            achievement.points !== undefined
            && (!Number.isFinite(achievement.points) || achievement.points < 0)
        ) {
            throw new RangeError('Achievement points must be a non-negative finite number.');
        }
    }

    private isAchievement(value: unknown): value is Achievement {
        if (
            typeof value !== 'object'
            || value === null
            || !('id' in value)
            || typeof value.id !== 'string'
            || !('title' in value)
            || typeof value.title !== 'string'
            || !('description' in value)
            || typeof value.description !== 'string'
        ) {
            return false;
        }

        if ('iconClassName' in value && typeof value.iconClassName !== 'string') {
            return false;
        }
        if ('points' in value && typeof value.points !== 'number') {
            return false;
        }
        return true;
    }
}
