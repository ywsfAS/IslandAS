const ARROW_GLYPHS: Record<string, { hatching: string; outline: string }> = {
    '↑': {
        hatching: 'M18.2 21.3Q23.4 16.0 28.9 10.6M21.4 21.4Q26.5 16.8 30.7 12.2M23.2 23.7Q28.0 18.9 32.3 14.1M23.2 27.4Q28.9 21.9 34.4 15.8M23.1 30.7Q29.6 24.2 35.9 17.7M22.8 34.5Q28.2 29.8 33.0 24.5M35.9 21.5Q37.2 20.4 37.6 19.8M26.5 34.6Q29.4 31.6 33.1 28.1M30.2 34.6Q31.3 33.0 33.0 31.5',
        outline: 'M28.1 9.7Q34.0 15.8 39.5 21.5M39.3 21.3Q36.4 21.5 32.9 21.4M32.8 21.3Q32.7 28.2 32.7 34.6M32.8 34.2Q28.3 34.1 22.9 34.4M23.0 34.3Q23.4 28.3 23.1 21.3M23.1 21.5Q19.6 21.6 16.6 21.3M16.3 21.2Q22.4 15.3 28.1 9.6M28.1 9.4Q33.8 15.8 39.6 21.3M39.7 21.5Q36.4 21.7 33.0 21.7M33.2 21.6Q32.8 27.9 32.7 34.5M33.3 34.6Q27.8 35.0 22.8 34.6M23.1 34.2Q22.7 27.8 23.3 21.8M23.0 21.6Q20.0 21.7 16.7 21.5M16.5 21.6Q21.9 15.5 27.8 9.4',
    },
    '←': {
        hatching: 'M16.1 23.3Q21.5 17.8 26.9 12.6M17.8 25.5Q22.3 20.6 27.1 16.0M19.9 26.9Q24.7 22.6 29.3 17.3M21.7 28.9Q26.9 22.9 32.9 17.4M23.3 30.3Q29.6 24.2 36.5 17.4M25.1 32.3Q25.8 31.0 27.0 30.4M30.0 27.4Q34.9 22.4 39.8 17.7M33.8 27.5Q36.5 23.9 39.9 21.2M37.1 27.7Q38.4 25.8 40.2 24.6',
        outline: 'M15.1 22.4Q20.8 16.8 27.0 11.1M26.7 10.9Q27.3 14.7 27.3 17.8M27.3 17.5Q33.4 17.8 40.3 17.4M39.8 17.7Q39.9 22.8 40.1 27.4M40.2 27.6Q33.2 27.2 27.0 27.5M26.7 27.4Q26.5 31.1 27.1 33.9M27.0 34.2Q21.4 28.1 15.1 22.7M15.1 22.7Q21.2 16.9 26.7 10.8M27.0 11.0Q27.1 14.7 26.7 17.7M27.2 17.4Q33.3 17.3 40.2 17.4M39.9 17.6Q40.2 22.6 40.3 27.5M39.7 27.7Q33.2 27.1 27.0 27.5M27.1 27.7Q27.2 30.8 27.2 33.8M27.3 33.9Q20.7 28.2 14.9 22.3',
    },
    '↓': {
        hatching: 'M22.9 12.7Q24.3 11.2 24.9 10.4M22.8 16.0Q26.0 13.6 28.8 10.5M17.6 25.0Q18.4 24.4 19.0 23.5M23.1 19.8Q27.4 15.5 32.2 10.5M19.6 26.9Q21.4 24.8 22.9 23.4M23.1 23.4Q27.6 18.0 32.9 13.3M21.3 28.7Q26.8 22.8 33.0 16.8M23.3 30.6Q28.1 25.5 33.2 20.4M25.0 32.1Q29.3 27.7 33.7 23.7M26.5 34.3Q31.8 29.1 37.3 23.5',
        outline: 'M28.2 35.4Q22.2 29.7 16.7 23.8M16.5 23.7Q19.4 23.9 23.3 23.7M22.8 23.4Q23.0 17.5 23.1 10.8M23.2 10.6Q27.7 10.6 33.0 10.8M33.2 10.4Q33.4 17.2 32.9 23.2M33.1 23.6Q36.0 23.3 39.6 23.3M39.7 23.5Q33.3 29.1 28.1 35.8M28.0 35.2Q21.9 29.8 16.7 23.7M16.7 23.7Q19.6 23.9 22.9 23.7M23.2 23.4Q22.7 17.5 23.2 10.3M23.3 10.5Q27.9 10.7 32.7 10.3M32.9 10.3Q32.7 17.5 32.9 23.6M32.9 23.6Q35.8 23.2 39.7 23.7M39.4 23.2Q33.9 29.3 27.9 35.7',
    },
    '→': {
        hatching: 'M15.9 19.7Q17.4 18.6 17.8 17.5M16.0 23.0Q18.5 20.6 21.4 17.3M15.8 26.6Q20.3 22.0 25.1 17.3M29.1 13.6Q29.7 13.3 30.6 12.4M19.0 27.6Q23.5 22.4 29.0 17.6M29.1 17.4Q30.2 15.5 32.4 13.9M22.3 27.3Q27.9 21.9 33.9 16.0M26.0 27.6Q31.2 22.4 35.8 17.7M28.8 28.0Q33.3 23.5 37.9 19.1M28.8 31.6Q34.0 26.1 39.4 21.1',
        outline: 'M41.2 22.3Q34.9 27.8 28.9 34.3M29.3 33.8Q28.8 30.6 29.0 27.3M29.0 27.8Q22.6 27.7 15.9 27.6M16.1 27.6Q16.4 22.4 15.7 17.4M16.0 17.7Q22.4 17.9 28.8 17.3M29.2 17.7Q29.4 14.1 29.1 10.9M28.9 11.1Q35.3 17.0 41.3 22.3M40.8 22.8Q35.0 28.0 29.0 34.3M29.3 33.7Q29.5 30.9 29.2 27.7M29.1 27.7Q22.1 27.9 16.1 27.6M15.8 27.3Q16.1 22.4 16.1 17.4M15.9 17.4Q22.8 17.3 29.1 17.7M29.0 17.3Q29.4 14.2 29.1 10.8M29.1 10.8Q34.7 16.8 41.0 22.5',
    },
};

export function createCardOrnament(): SVGSVGElement {
    const ornament = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    ornament.classList.add('island-card__ornament');
    ornament.setAttribute('viewBox', '0 0 280 32');
    ornament.setAttribute('aria-hidden', 'true');
    ornament.innerHTML = `
        <g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <path d="M128 16C110 16 98 22 78 20C54 17 38 14 12 17"/>
            <path d="M122 16C118 5 100 3 97 12C95 19 105 21 107 15"/>
        </g>
        <path d="M86 20.5C81 10 72 7 63 8C68 16 76 20 86 20.5ZM63 18.5C59 11 51 9 44 10C49 16 55 18.5 63 18.5ZM42 16C39 10 33 9 27 10C31 15 35 16.5 42 16ZM77 20C72 28 64 29 57 28C62 22 69 20 77 20ZM53 17.5C49 24 43 25 37 24C41 19 46 17.5 53 17.5ZM15 16.8C10 12.5 5 13 1 15.5C5 19.5 10 19.5 15 16.8Z" fill="currentColor"/>
        <g transform="matrix(-1 0 0 1 280 0)">
            <g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
                <path d="M128 16C110 16 98 22 78 20C54 17 38 14 12 17"/>
                <path d="M122 16C118 5 100 3 97 12C95 19 105 21 107 15"/>
            </g>
            <path d="M86 20.5C81 10 72 7 63 8C68 16 76 20 86 20.5ZM63 18.5C59 11 51 9 44 10C49 16 55 18.5 63 18.5ZM42 16C39 10 33 9 27 10C31 15 35 16.5 42 16ZM77 20C72 28 64 29 57 28C62 22 69 20 77 20ZM53 17.5C49 24 43 25 37 24C41 19 46 17.5 53 17.5ZM15 16.8C10 12.5 5 13 1 15.5C5 19.5 10 19.5 15 16.8Z" fill="currentColor"/>
        </g>
        <path d="M140 5L151 16L140 27L129 16Z" fill="none" stroke="currentColor" stroke-width="1.8"/>
        <path d="M140 11L145 16L140 21L135 16Z" fill="currentColor"/>`;

    return ornament;
}

export function createCardFooter(): HTMLElement {
    const footer = document.createElement('footer');
    footer.className = 'island-card__footer';

    const brand = document.createElement('div');
    brand.className = 'island-card__brand';
    brand.textContent = 'AS';

    footer.append(createCardOrnament(), brand);
    return footer;
}

export function createCardHeader(titleText: string): HTMLElement {
    const header = document.createElement('header');
    header.className = 'island-card__header';

    const title = document.createElement('h1');
    title.className = 'island-card__title';
    title.textContent = titleText;

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.setAttribute('aria-label', 'Close');
    closeButton.dataset.cardClose = '';
    closeButton.className = 'island-card__close';

    const closeIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    closeIcon.setAttribute('width', '14');
    closeIcon.setAttribute('height', '14');
    closeIcon.setAttribute('viewBox', '0 0 14 14');
    closeIcon.setAttribute('aria-hidden', 'true');
    closeIcon.innerHTML = '<path d="M2 2L12 12M12 2L2 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>';
    closeButton.append(closeIcon);

    header.append(title, closeButton);
    return header;
}

export function createKeyIcon(label: string): SVGSVGElement {
    const svgNamespace = 'http://www.w3.org/2000/svg';
    const viewBoxWidth = label === 'Space' ? 162 : label === 'Shift' ? 104 : 56;
    const svg = document.createElementNS(svgNamespace, 'svg');
    svg.classList.add('island-card__keycap');
    svg.setAttribute('viewBox', `0 0 ${viewBoxWidth} 52`);
    svg.setAttribute('width', String(Math.round(viewBoxWidth * 38 / 52)));
    svg.setAttribute('height', '38');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', `${getAccessibleKeyName(label)} key`);

    const right = viewBoxWidth - 4;
    const innerRight = viewBoxWidth - 6;
    const face = document.createElementNS(svgNamespace, 'path');
    face.setAttribute('d', `M6 6H${viewBoxWidth - 6}V40H6Z`);
    face.setAttribute('fill', 'var(--color-surface)');
    svg.append(face);

    const outline = document.createElementNS(svgNamespace, 'path');
    outline.setAttribute(
        'd',
        `M3.5 5Q${viewBoxWidth / 2} 4 ${right} 5M${innerRight} 3Q${innerRight - 1} 22 ${innerRight} 40M${right} 40Q${viewBoxWidth / 2} 41 4 40M6 42Q5 24 6 4M4 5Q${viewBoxWidth / 2} 6 ${innerRight + 1} 5M${innerRight} 3Q${right} 22 ${innerRight - 1} 41M${right + 1} 40Q${viewBoxWidth / 2} 39 5 40M6 43Q7 24 6 4`,
    );
    outline.setAttribute('fill', 'none');
    outline.setAttribute('stroke', 'currentColor');
    outline.setAttribute('stroke-width', '1.6');
    outline.setAttribute('stroke-linecap', 'round');
    svg.append(outline);

    const base = document.createElementNS(svgNamespace, 'path');
    base.setAttribute(
        'd',
        `M6 40Q7 43 9 46H${viewBoxWidth - 9}Q${viewBoxWidth - 7} 43 ${viewBoxWidth - 6} 40M5 40Q8 44 8 46H${viewBoxWidth - 8}Q${viewBoxWidth - 6} 43 ${viewBoxWidth - 5} 40`,
    );
    base.setAttribute('fill', 'none');
    base.setAttribute('stroke', 'currentColor');
    base.setAttribute('stroke-width', '1.6');
    base.setAttribute('stroke-linecap', 'round');
    svg.append(base);

    const hatching = document.createElementNS(svgNamespace, 'path');
    const hatchLines: string[] = [];
    for (let x = 11; x < viewBoxWidth - 9; x += 6) {
        hatchLines.push(`M${x} 45Q${x + 1} 43 ${x + 3} 41`);
    }
    hatching.setAttribute('d', hatchLines.join(''));
    hatching.setAttribute('fill', 'none');
    hatching.setAttribute('stroke', 'currentColor');
    hatching.setAttribute('stroke-width', '0.9');
    hatching.setAttribute('stroke-linecap', 'round');
    svg.append(hatching);

    const arrowGlyph = ARROW_GLYPHS[label];
    if (arrowGlyph) {
        const hatching = document.createElementNS(svgNamespace, 'path');
        hatching.setAttribute('d', arrowGlyph.hatching);
        hatching.setAttribute('fill', 'none');
        hatching.setAttribute('stroke', 'currentColor');
        hatching.setAttribute('stroke-width', '0.9');
        hatching.setAttribute('stroke-linecap', 'round');
        svg.append(hatching);

        const outline = document.createElementNS(svgNamespace, 'path');
        outline.setAttribute('d', arrowGlyph.outline);
        outline.setAttribute('fill', 'none');
        outline.setAttribute('stroke', 'currentColor');
        outline.setAttribute('stroke-width', '1.5');
        outline.setAttribute('stroke-linecap', 'round');
        svg.append(outline);
    } else {
        const keyText = document.createElementNS(svgNamespace, 'text');
        keyText.setAttribute('x', String(viewBoxWidth / 2));
        keyText.setAttribute('y', '30');
        keyText.setAttribute('text-anchor', 'middle');
        keyText.setAttribute('fill', 'currentColor');
        keyText.setAttribute('font-family', 'Nunito, sans-serif');
        keyText.setAttribute('font-size', label === 'Space' ? '18' : label === 'Shift' ? '16' : '18');
        keyText.setAttribute('font-weight', '800');
        keyText.textContent = label;
        svg.append(keyText);
    }

    return svg;
}

function getAccessibleKeyName(label: string): string {
    const arrowNames: Record<string, string> = {
        '↑': 'Arrow Up',
        '↓': 'Arrow Down',
        '←': 'Arrow Left',
        '→': 'Arrow Right',
    };
    return arrowNames[label] ?? label;
}
