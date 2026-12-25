
let intervalMs = 5000;
let paused = false;
let timer = null;
let revealTimer = null;

/* ------------------ SELECTOR DATA ------------------ */

const ROOT_OPTIONS = [
    { label: "C", values: ["C"] },
    { label: "C# / Db", values: ["C#", "Db"], flatValue: "Db" },
    { label: "D", values: ["D"] },
    { label: "D# / Eb", values: ["D#", "Eb"], flatValue: "Eb" },
    { label: "E", values: ["E"] },
    { label: "F", values: ["F"] },
    { label: "F# / Gb", values: ["F#", "Gb"], flatValue: "Gb" },
    { label: "G", values: ["G"] },
    { label: "G# / Ab", values: ["G#", "Ab"], flatValue: "Ab" },
    { label: "A", values: ["A"] },
    { label: "A# / Bb", values: ["A#", "Bb"], flatValue: "Bb" },
    { label: "B", values: ["B"] }
];

const QUALITY_OPTIONS = ["maj7", "m7", "7", "m7(b5)", "dim7"];

const INVERSION_OPTIONS = [
    { label: "root position", suffix: "root" },
    { label: "1st inversion", suffix: "1st" },
    { label: "2nd inversion", suffix: "2nd" },
    { label: "3rd inversion", suffix: "3rd" },
    { label: "root position (9th)", suffix: "root-9th" },
    { label: "1st inversion (9th)", suffix: "1st-9th" },
    { label: "2nd inversion (9th)", suffix: "2nd-9th" },
    { label: "3rd inversion (9th)", suffix: "3rd-9th" }
];

const ARPEGGIO_TYPE_OPTIONS = [
    { label: "Normal", value: "normal" },
    { label: "With approach note", value: "approach" },
    { label: "With enclosure", value: "enclosure" }
];

const ARPEGGIO_DIRECTION_OPTIONS = [
    { label: "Up", value: "up" },
    { label: "Down", value: "down" }
];


/* ------------------ RENDER SELECTORS ------------------ */

function renderSelectors() {
    const rootContainer = document.getElementById("rootSelectors");
    const qualityContainer = document.getElementById("qualitySelectors");
    const inversionContainer = document.getElementById("inversionSelectors");
    const arpeggioTypeContainer = document.getElementById("arpeggioTypeSelectors");
    const arpeggioDirectionContainer = document.getElementById("arpeggioDirectionSelectors");

    const majorContainer = document.getElementById("majorProgressionSelectors");
    const minorContainer = document.getElementById("minorProgressionSelectors");

    // Individual chord roots
    ROOT_OPTIONS.forEach((group, i) => {
        rootContainer.innerHTML += `
            <label>
                <input type="checkbox" data-root-group="${i}" checked>
                ${group.label}
            </label><br>
        `;
    });

    // Major progression keys
    PROGRESSION_KEYS.forEach(key => {
        majorContainer.innerHTML += `
            <label>
                <input type="checkbox" data-major-key="${key}" checked>
                ${key}
            </label><br>
        `;
    });

    // Minor progression keys
    PROGRESSION_KEYS.forEach(key => {
        minorContainer.innerHTML += `
            <label>
                <input type="checkbox" data-minor-key="${key}" checked>
                ${key}
            </label><br>
        `;
    });

    // Individual chord qualities
    QUALITY_OPTIONS.forEach(q => {
        qualityContainer.innerHTML += `
            <label>
                <input type="checkbox" data-quality="${q}" checked>
                ${q}
            </label><br>
        `;
    });

    // Individual chord inversions
    INVERSION_OPTIONS.forEach(inv => {
        const isChecked = [
            "root", "2nd", "root-9th", "2nd-9th"
        ].includes(inv.suffix);

        inversionContainer.innerHTML += `
            <label>
                <input type="checkbox"
                    data-inversion="${inv.suffix}"
                    ${isChecked ? "checked" : ""}>
                ${inv.label}
            </label><br>
        `;
    });

    ARPEGGIO_TYPE_OPTIONS.forEach(type => {
        arpeggioTypeContainer.innerHTML += `
            <label>
                <input type="checkbox"
                    data-arpeggio-type="${type.value}" checked>
                ${type.label}
            </label><br>
        `;
    });

    ARPEGGIO_DIRECTION_OPTIONS.forEach(direction => {
        arpeggioDirectionContainer.innerHTML += `
            <label>
                <input type="checkbox"
                    data-arpeggio-direction="${direction.value}" checked>
                ${direction.label}
            </label><br>
        `;
    });
}

/* ------------------ READ SELECTIONS ------------------ */

function getSelectedRoots() {
    const checked = [
        ...document.querySelectorAll("[data-root-group]:checked")
    ];

    // Return selected root groups rather than individual spellings.
    // This keeps each pitch class equally likely.
    return checked.map(cb =>
        ROOT_OPTIONS[Number(cb.dataset.rootGroup)]
    );
}

function getSelectedQualities() {
    return [...document.querySelectorAll("[data-quality]:checked")]
        .map(cb => cb.dataset.quality);
}

function getSelectedInversions() {
    return [...document.querySelectorAll("[data-inversion]:checked")]
        .map(cb => cb.dataset.inversion);
}

function getSelectedProgressionKeys(type) {
    return [...document.querySelectorAll(`[data-${type}-key]:checked`)]
        .map(cb => cb.dataset[`${type}Key`]);
}

function getSelectedArpeggioTypes() {
    return [...document.querySelectorAll("[data-arpeggio-type]:checked")]
        .map(cb => cb.dataset.arpeggioType);
}

function getSelectedArpeggioDirections() {
    return [...document.querySelectorAll("[data-arpeggio-direction]:checked")]
        .map(cb => cb.dataset.arpeggioDirection);
}

/* ------------------ DATA ------------------ */

const ROOTS = [
    "C", "C#", "Db", "D", "D#", "Eb", "E",
    "F", "F#", "Gb", "G", "G#", "Ab",
    "A", "A#", "Bb", "B"
];

const QUALITIES = ["maj7", "m7", "7"];

const INVERSIONS = [
    { label: "root position", suffix: "root" },
    { label: "1st inversion", suffix: "1st" },
    { label: "2nd inversion", suffix: "2nd" },
    { label: "3rd inversion", suffix: "3rd" }
];

const CHORD_IMAGE_MAP = {
    "C#": "Csharp",
    "Db": "Csharp",
    "D#": "Eb",
    "F#": "Fsharp",
    "Gb": "Fsharp",
    "G#": "Ab",
    "A#": "Bb",
    "Cb": "B",
    "E#": "F",
    "Fb": "E",
    "B#": "C"
};

const ROOT_COLORS = {
    "C": "#C0392B",

    "C#": "#D35400",
    "Db": "#D35400",

    "D": "#E67E22",

    "D#": "#F39C12",
    "Eb": "#F39C12",

    "E": "#F1C40F",

    "F": "#9ACD32",

    "F#": "#27AE60",
    "Gb": "#27AE60",

    "G": "#16A085",

    "G#": "#1ABC9C",
    "Ab": "#1ABC9C",

    "A": "#2980B9",

    "A#": "#6C5CE7",
    "Bb": "#6C5CE7",

    "B": "#8E44AD"
};

/* ------------------ PROGRESSION DATA ------------------ */

const PROGRESSION_MAP = {
    "C": {
        major: ["Dm7", "G7", "Cmaj7"],
        minor: ["Dm7(b5)", "G7", "Cm7"]
    },
    "Db": {
        major: ["Ebm7", "Ab7", "Dbmaj7"],
        minor: ["Ebm7(b5)", "Ab7", "Dbm7"]
    },
    "D": {
        major: ["Em7", "A7", "Dmaj7"],
        minor: ["Em7(b5)", "A7", "Dm7"]
    },
    "Eb": {
        major: ["Fm7", "Bb7", "Ebmaj7"],
        minor: ["Fm7(b5)", "Bb7", "Ebm7"]
    },
    "E": {
        major: ["F#m7", "B7", "Emaj7"],
        minor: ["F#m7(b5)", "B7", "Em7"]
    },
    "F": {
        major: ["Gm7", "C7", "Fmaj7"],
        minor: ["Gm7(b5)", "C7", "Fm7"]
    },
    "Gb": {
        major: ["Abm7", "Db7", "Gbmaj7"],
        minor: ["Abm7(b5)", "Db7", "Gbm7"]
    },
    "G": {
        major: ["Am7", "D7", "Gmaj7"],
        minor: ["Am7(b5)", "D7", "Gm7"]
    },
    "Ab": {
        major: ["Bbm7", "Eb7", "Abmaj7"],
        minor: ["Bbm7(b5)", "Eb7", "Abm7"]
    },
    "A": {
        major: ["Bm7", "E7", "Amaj7"],
        minor: ["Bm7(b5)", "E7", "Am7"]
    },
    "Bb": {
        major: ["Cm7", "F7", "Bbmaj7"],
        minor: ["Cm7(b5)", "F7", "Bbm7"]
    },
    "B": {
        major: ["C#m7", "F#7", "Bmaj7"],
        minor: ["C#m7(b5)", "F#7", "Bm7"]
    }
};

const PROGRESSION_KEYS = Object.keys(PROGRESSION_MAP);

/* ------------------ HELPERS ------------------ */

function choice(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function normalizeRoot(root) {
    return CHORD_IMAGE_MAP[root] || root;
}

/* ------------------ IMAGE PRELOAD ------------------ */

function preloadImages() {
    const cache = [];

    ROOTS.forEach(root => {
        QUALITIES.forEach(quality => {
            INVERSIONS.forEach(inv => {
                const normalizedRoot = normalizeRoot(root);
                const img = new Image();
                img.src = `chords/${normalizedRoot}${quality}_${inv.suffix}.png`;
                cache.push(img);
            });
        });
    });

    const empty = new Image();
    empty.src = "chords/empty.png";
    cache.push(empty);

    window._imageCache = cache;
}

/* ------------------ CHORD GENERATION ------------------ */

function generateChord() {
    const roots = getSelectedRoots();
    const qualities = getSelectedQualities();
    const inversions = getSelectedInversions();

    if (!roots.length || !qualities.length || !inversions.length) {
        return null;
    }

    // Select a pitch class first.
    const rootGroup = choice(roots);

    // Then select its spelling based on the toggle.
    const mixEnharmonics =
        document.getElementById("mixEnharmonics").checked;

    const root = mixEnharmonics
        ? choice(rootGroup.values)
        : (rootGroup.flatValue || rootGroup.values[0]);

    const quality = choice(qualities);
    const inversionSuffix = choice(inversions);

    const inversionObj = INVERSION_OPTIONS.find(
        inv => inv.suffix === inversionSuffix
    );

    const normalizedRoot = normalizeRoot(root);

    const image =
        `${normalizedRoot}${quality}_${inversionSuffix}.png`;

    return {
        root,
        quality,
        inversionLabel: inversionObj.label,
        image
    };
}

function generateArpeggioExercise() {
    const roots = getSelectedRoots();
    const qualities = getSelectedQualities();
    const types = getSelectedArpeggioTypes();
    const directions = getSelectedArpeggioDirections();

    if (!roots.length || !qualities.length ||
        !types.length || !directions.length) {
        return null;
    }

    const rootGroup = choice(roots);

    const mixEnharmonics =
        document.getElementById("mixEnharmonics").checked;

    const root = mixEnharmonics
        ? choice(rootGroup.values)
        : (rootGroup.flatValue || rootGroup.values[0]);

    const quality = choice(qualities);
    const type = choice(types);
    const direction = choice(directions);

    const typeLabel = ARPEGGIO_TYPE_OPTIONS.find(
        option => option.value === type
    ).label;

    const directionLabel = ARPEGGIO_DIRECTION_OPTIONS.find(
        option => option.value === direction
    ).label;

    return {
        display: `${root}${quality}`,
        subtitle: `RH Arpeggio · ${typeLabel} · ${directionLabel}`,
        colorRoot: root
    };
}

/* ------------------ EXERCISE GENERATION ------------------ */

function generateExercise() {
    const roots = getSelectedRoots();
    const qualities = getSelectedQualities();
    const inversions = getSelectedInversions();

    const majorKeys = getSelectedProgressionKeys("major");
    const minorKeys = getSelectedProgressionKeys("minor");

    const arpeggioTypes = getSelectedArpeggioTypes();
    const arpeggioDirections = getSelectedArpeggioDirections();

    const availableModes = [];

    // Individual chord exercise
    if (roots.length && qualities.length && inversions.length) {
        availableModes.push("chord");
    }

    // Major progression exercise
    if (majorKeys.length) {
        availableModes.push("major");
    }

    // Minor progression exercise
    if (minorKeys.length) {
        availableModes.push("minor");
    }

    // Right-hand arpeggio exercise
    if (roots.length && qualities.length &&
        arpeggioTypes.length && arpeggioDirections.length) {
        availableModes.push("arpeggio");
    }

    if (!availableModes.length) {
        return null;
    }

    // Randomly select an exercise category.
    const mode = choice(availableModes);

    // Individual chord
    if (mode === "chord") {
        const data = generateChord();

        return {
            display: `${data.root}${data.quality}`,
            subtitle: data.inversionLabel,
            colorRoot: data.root
        };
    }

    // Right-hand arpeggio
    if (mode === "arpeggio") {
        return generateArpeggioExercise();
    }

    // Major or minor ii–V–I
    const selectedKeys = mode === "major"
        ? majorKeys
        : minorKeys;

    const key = choice(selectedKeys);
    const progression = PROGRESSION_MAP[key][mode];

    return {
        display: progression.join(" – "),
        subtitle: `${mode === "major" ? "Major" : "Minor"} ii–V–I · Key of ${key}`,
        colorRoot: key
    };
}

/* ------------------ MAIN LOGIC ------------------ */

function fetchChord() {
    const data = generateExercise();

    if (!data) {
        document.getElementById("chord").innerText =
            "No exercises selected";

        document.getElementById("inversion").innerText = "";

        return;
    }

    const chordEl = document.getElementById("chord");

    chordEl.innerText = data.display;
    chordEl.style.color = ROOT_COLORS[data.colorRoot] || "#000";

    document.getElementById("inversion").innerText =
        data.subtitle;
}

function scheduleNext() {
    clearInterval(timer);

    timer = setInterval(() => {
        fetchChord();
    }, intervalMs);
}

function getNextChord() {
    fetchChord();

    if (!paused) {
        scheduleNext();
    }
}

function togglePause() {
    paused = !paused;

    document.body.classList.toggle("paused", paused);

    document.getElementById("pauseBtn").innerText =
        paused ? "Resume timer" : "Pause timer";

    if (paused) {
        clearInterval(timer);
        clearTimeout(revealTimer);
    } else {
        scheduleNext();
    }
}

/* ------------------ SELECT ALL ------------------ */

function toggleAll(containerId, selectAllCheckbox) {
    const checkboxes = document.querySelectorAll(
        `#${containerId} input[type="checkbox"]`
    );

    checkboxes.forEach(cb => {
        cb.checked = selectAllCheckbox.checked;
    });
}

/* ------------------ UI EVENTS ------------------ */

const sidebar = document.getElementById("sidebar");
const toggleBtn = document.getElementById("sidebarToggle");

toggleBtn.onclick = () => {
    sidebar.classList.toggle("open");
};

document.getElementById("pauseBtn").onclick = togglePause;
document.getElementById("nextBtn").onclick = getNextChord;

document.getElementById("setIntervalBtn").onclick = () => {
    const seconds = Number(
        document.getElementById("intervalInput").value
    );

    if (!seconds || seconds <= 0) return;

    intervalMs = seconds * 1000;

    clearInterval(timer);
    clearTimeout(revealTimer);

    if (!paused) {
        scheduleNext();
    }
};

/* ------------------ START ------------------ */

// preloadImages();
renderSelectors();
fetchChord();
scheduleNext();
