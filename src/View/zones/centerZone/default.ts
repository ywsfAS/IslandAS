import type { Achievement } from "../../achievements/types";

export const CENTER_ZONE_ACHIEVEMENT: Achievement = {
    id: 'zone-heart-of-the-island',
    title: 'The Heart of the Island',
    description: "You found the island's starting point.",
    iconClassName: 'fa-solid fa-compass',
    points: 10,
};

export const SIGNS = [
    { type: 'heart', x: -40, z: 10, yaw: 0 },
    { type: 'introduction', x: -50, z: 10, yaw: 0 },
    { type: 'contact', x: -50, z: 10, yaw: Math.PI / 2 },
    { type: 'playground', x: -60, z: 10, yaw: Math.PI },
    { type: 'workshop', x: -70, z: 10, yaw: -Math.PI / 2 },
] as const;