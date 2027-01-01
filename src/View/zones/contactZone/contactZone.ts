import type { ContactZoneState } from "../../../state/zones/contactZone/contactZone";
import { Github } from "../../logos/github/github";
import { Linkedin } from "../../logos/linkedin/linkedin";
import type { Logo } from "../../logos/logo";
import { TypeScriptLogo } from "../../logos/typescript/typescript";
import type { ZoneParams } from "../types";
import { setPosition } from "../utilities";
import { Zone } from "../zone";
import type { Model } from "../../models/model";
import { IntroMenu } from "../../menu/intro/introMenu";
import { createIntroMenuOptions } from "../../menu/intro/default";
import type { InteractiveCard } from "../../cards/interactiveCard";
import { StallBench } from "../../models/contact/stallBench/stallBench";
import { Stall } from "../../models/contact/stall/stall";
import { Bench } from "../../models/contact/bench/bench";
import { Lantern } from "../../models/contact/lantern/lantern";
import { PresentCube } from "../../models/contact/presentCube/presentCube";
import { PresentRectangle } from "../../models/contact/presentRectangle/presentRectangle";
import { Wreath } from "../../models/contact/wreath/wreath";
import { Mailbox } from "../../models/contact/mailbox/mailbox";
import { EMAIL_OPTIONS } from './default';
import * as THREE from 'three';
import { View } from "../../view";
import type { Achievement } from "../../achievements/types";

const CONTACT_ZONE_ACHIEVEMENT: Achievement = {
    id: 'zone-make-a-connection',
    title: 'Make a Connection',
    description: "You reached the island's meeting place.",
    iconClassName: 'fa-solid fa-envelope',
    points: 10,
};

export class ContactZone extends Zone {
    private readonly _logos: Logo[];
    private readonly _models: Model[];
    private readonly _menus: InteractiveCard[];
    constructor(state: ContactZoneState, options?: Partial<ZoneParams>) {
        super(state, options);

        const sendEmail = () => {
            const { email, subject, body } = EMAIL_OPTIONS;
            const sub = encodeURIComponent(subject);
            const content = encodeURIComponent(body);

            window.location.href = `mailto:${email}?subject=${sub}&body=${content}`;
        };
        this._menus = [
            new IntroMenu(createIntroMenuOptions(
                setPosition(state.center, 5, 0, 7),
                'Take a seat',
                'Rest',
                'fa-solid fa-chair',
                'A moment to pause',
                "Take a seat, enjoy the island, and stay awhile. Or, you know... get out of my island. I'm coming for you!"
            )),
            new IntroMenu(createIntroMenuOptions(
                setPosition(state.center, 5, 7.5, 10),
                'Check the mailbox',
                'Send',
                'fa-solid fa-envelope',
                'Have something in mind?',
                "Got an idea, a question, or just feel like saying hello? Drop me a message! Life gets busy and I might take a little while to reply, but don't worry, your message won't be piped to /dev/null. Just kidding... probably. Send it anyway!"
            ), sendEmail),
        ];

        this._models = [
            new Bench({ position: setPosition(state.center, 5, 0), rotation: new THREE.Euler(0, 3 * Math.PI / 2, 0) }),
            new Lantern({ position: setPosition(state.center, 5, -8) }),
            new PresentCube({ position: setPosition(state.center, 0, 4) }),
            new PresentRectangle({ position: setPosition(state.center, 0, -4) }),
            new Wreath({ position: setPosition(state.center, -1, 0), rotation: new THREE.Euler(0, Math.PI / 2, 0) }),
            new Mailbox({ position: setPosition(state.center, 5, 8), rotation: new THREE.Euler(0, 3 * Math.PI / 2, 0) }),
        ];

        this._logos = [
            new Github({ position: setPosition(state.center, -8, 0) }),
            new Linkedin({ position: setPosition(state.center, -8, -8) }),
            new TypeScriptLogo({ position: setPosition(state.center, -8, 8) }),
        ];
    }

    public override onEnter() {
        super.onEnter();
        View.getInstance().achievements.unlock(CONTACT_ZONE_ACHIEVEMENT);
    }
    public override onExit() {
        super.onExit();
    }
    public override update() {
        super.update();
        this._logos.forEach(logo => logo.update());
        this._models.forEach(model => model.update());
    }
}