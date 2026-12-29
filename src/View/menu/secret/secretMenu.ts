import type { Vector3 } from "three";
import { createIntroMenuOptions } from "../intro/default";
import { IntroMenu } from "../intro/introMenu";
import { DEFAULT_SECRET_MENU } from "./default";
import type { SecretMenuDefaults } from "./types";

export class SecretMenu extends IntroMenu {
    constructor(position: Vector3) {
        const menu = DEFAULT_SECRET_MENU;
        super(createIntroMenuOptions(
            position,
            menu.iconLabel,
            menu.iconTitle,
            menu.iconClassName,
            menu.contentTitle,
            menu.contentMessage,
            SecretMenu.createQuestionInput(menu),
            menu.animation,
        ));
    }

    private static createQuestionInput(menu: SecretMenuDefaults): HTMLElement {
        const container = document.createElement("div");
        Object.assign(container.style, {
            display: "grid",
            gap: "8px",
            marginTop: "12px",
            fontSize: "var(--font-size-small)",
        });

        const label = document.createElement("label");
        Object.assign(label.style, {
            display: "grid",
            gap: "5px",
        });

        const labelText = document.createElement("span");
        labelText.textContent = menu.inputLabel;

        const input = document.createElement("input");
        input.type = "text";
        input.placeholder = menu.inputPlaceholder;
        input.setAttribute("aria-label", menu.inputLabel);
        Object.assign(input.style, {
            width: "100%",
            minWidth: "0",
            boxSizing: "border-box",
            padding: "7px 9px",
            border: "1px solid #cbd5dc",
            borderRadius: "4px",
            background: "white",
            color: "#263238",
            font: "inherit",
        });
        label.append(labelText, input);

        const answer = document.createElement("p");
        answer.textContent = menu.emptyAnswer;
        answer.setAttribute("role", "status");
        answer.setAttribute("aria-live", "polite");
        Object.assign(answer.style, {
            margin: "0",
            color: "#60717d",
            lineHeight: "1.5",
        });

        input.addEventListener("input", () => {
            const value = input.value.trim().toLowerCase();
            answer.textContent = value
                ? menu.answers[value] ?? menu.unknownAnswer
                : menu.emptyAnswer;
        });

        container.append(label, answer);
        return container;
    }
}
