
export class Time {

    public start: number;
    public current: number;
    public rawDeltaTime: number;
    public deltaTime: number;
    public elapsedTime: number;

    constructor() {

        this.start = Date.now() / 1000;
        this.current = this.start;

        this.rawDeltaTime = 16 / 1000;
        this.deltaTime = 16 / 1000;
        this.elapsedTime = 0;
    }

    public update() {

        const current = Date.now() / 1000;

        this.rawDeltaTime = current - this.current;
        this.deltaTime = this.rawDeltaTime;
        this.current = current;
        this.elapsedTime += this.rawDeltaTime;

        // lock in 20 fps
        if (this.deltaTime > 1 / 80) {
            this.deltaTime = 1 / 80
        }

    }







}