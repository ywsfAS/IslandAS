import type { SecretMenuDefaults } from "./types";

export const DEFAULT_SECRET_MENU: SecretMenuDefaults = {
    iconLabel: "Ask the island",
    iconTitle: "Ask",
    iconClassName: "fa-solid fa-circle-question",
    contentTitle: "A question for the island",
    contentMessage: "Type a keyword and see what the cove has to say.",
    animation: { type: "rise" },
    inputLabel: "Your question",
    inputPlaceholder: "Try: secret, island, treasure",
    emptyAnswer: "The cove is listening...",
    unknownAnswer: "The cove has no answer for that yet. Try another keyword.",
    answers: {
        secret: "You found the Secret Cove. Some things are more fun when discovered.",
        island: "This island is a small place to explore, relax, and find surprises.",
        treasure: "The best treasure here is the curiosity that brought you this far.",
    },
};
