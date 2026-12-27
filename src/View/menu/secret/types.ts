import type { CardAnimationOptions } from "../../cards/animations/types";

export type SecretAnswerMap = Readonly<Record<string, string>>;

export interface SecretMenuDefaults {
    iconLabel: string;
    iconTitle: string;
    iconClassName: string;
    contentTitle: string;
    contentMessage: string;
    inputLabel: string;
    inputPlaceholder: string;
    emptyAnswer: string;
    unknownAnswer: string;
    answers: SecretAnswerMap;
    animation: CardAnimationOptions;
}
