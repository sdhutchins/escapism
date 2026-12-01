let ripples = [];
let particles = [];
let isDragging = false;
let lastMouseX = 0;
let lastMouseY = 0;
const rainByCloud = new Map();
const RAIN_DURATION = 5000;
const MAX_RAIN_DROPLETS_PER_CLOUD = 450;
const rainAppearance = {
    spawnInterval: 1 / 30,
    minimumSpeed: 110,
    maximumSpeed: 210,
    driftSpeed: 8,
    driftVariation: 3
};
const rainDropletSprite = createRainDropletSprite();
let sandGrains = [];
let sandMarks = [];
let sharkFins = [];
let finRipples = [];
let nightStars = [];
let shootingStars = [];
const MAX_SAND_MARKS = 280;
const TIDE_CYCLE_DURATION = 60000;
const TIDE_ADVANCE_PORTION = 0.42;
const TIDE_PEAK_PORTION = 0.18;
const MAX_SHOOTING_STARS = 6;
const shootingStarAppearance = {
    core: [255, 247, 219],
    maximumTailLength: 240,
    glowRadiusScale: 2.5
};
const sharkFinConfig = {
    size: 26,
    minimumSize: 4,
    speed: 36,
    maximumFins: 6,
    lifetimeSeconds: 45,
    emergeSeconds: 0.75,
    fadeSeconds: 1,
    bobAmplitude: 0.4,
    bobFrequency: 0.65,
    waterlineOffset: 8,
    shorelineMargin: 26,
    shorelineMarginRatio: 0.25,
    maximumMarginRatio: 0.45,
    minimumWaterDepth: 8,
    offscreenMargin: 64,
    rimWidth: 0.7,
    rimOpacity: 0.24,
    reflectionScale: 0.45,
    reflectionBands: 5,
    reflectionOpacity: 0.15,
    maximumWakeRipples: 60,
    wakeIntervalSeconds: 0.25,
    wakeLifetimeSeconds: 1.8,
    wakeDrift: 6,
    wakeSpread: 12,
    wakeFade: 44,
    palette: {
        day: { body: [46, 53, 60], highlight: [69, 78, 85], trailing: [35, 42, 49] },
        night: { body: [30, 39, 52], highlight: [55, 68, 83], trailing: [25, 33, 46] }
    }
};
const sharkFinPaths = createSharkFinPaths();
const sceneModes = ['day', 'sunset', 'night'];
const timeDialStops = [
    { value: 0, mode: 'day', label: 'Day' },
    { value: 0.5, mode: 'goldenHour', label: 'Golden hour' },
    { value: 1, mode: 'sunset', label: 'Orange-pink sunset' },
    { value: 1.5, mode: 'afterglow', label: 'Afterglow' },
    { value: 2, mode: 'night', label: 'Night' }
];
let sceneModeIndex = 0;
const timeDialConfig = {
    pixelsPerMood: 64,
    ticksPerMood: 2,
    settlingSeconds: 0.16,
    colorTransitionSeconds: 2.6,
    minimumTickInterval: 0.025,
    tickDuration: 0.006,
    tickDecay: 0.2,
    tickLowpassFrequency: 6500,
    tickHighpassFrequency: 1100,
    tickGain: 0.6
};
const sunsetConfig = {
    sunXRatio: 0.52,
    sunSize: 28,
    horizonOffset: 30,
    sunHeightAboveHorizon: 8,
    sunSinkDistance: 88,
    glowRadiusRatio: 0.38,
    reflectionBands: 24,
    reflectionReachRatio: 0.14,
    reflectionWidthRatio: 0.08,
    reflectionOpacity: 65,
    skyMidpointRatio: 0.4
};
const sailboatAppearance = {
    width: 94,
    height: 51,
    horizonInset: 10
};
const waterAtmosphereConfig = {
    waveSpeed: 0.55,
    secondaryWaveStrength: 0.22,
    ribbonCount: 5,
    ribbonOpacity: 0.18,
    ribbonSpacing: 12,
    ribbonFeather: [1.7, 1.1, 0.55],
    highlightCount: 24,
    highlightOpacity: 38,
    highlightDrift: 7,
    hazeHeightRatio: 0.055,
    hazeOpacity: 0.14
};
const tideAppearance = {
    shorelineFeather: 4,
    foamHalfWidth: 6,
    foamOpacity: 0.32,
    trailingFoamOpacity: 0.12,
    foamSpeed: 0.7
};
const moonConfig = {
    x: 120,
    y: 120,
    radius: 26.5,
    innerArcRadius: 25,
    innerArcOffset: 14,
    glowBlur: 12,
    glowOpacity: 0.28
};
const moonCrescentPath = createMoonCrescentPath();
const cloudAppearance = {
    color: [232, 233, 232],
    highlight: [246, 247, 246],
    underside: [211, 214, 215],
    opacity: 255 * 0.75,
    edgeSoftness: 3,
    edgeOpacity: 0.24,
    padding: 8,
    count: 4,
    baseSize: 80,
    sizeStep: 15
};
const cloudStyles = [
    {
        label: 'Soft',
        lobes: [[0, 0, 0.5, 0.3], [0.4, 0, 0.35, 0.25], [-0.3, 0, 0.3, 0.25],
            [0.2, -0.15, 0.25, 0.2], [-0.2, -0.1, 0.25, 0.2]],
        shadows: []
    },
    {
        label: 'Natural',
        lobes: [[-0.22, 0.02, 0.36, 0.26], [0.14, 0.02, 0.41, 0.25],
            [0.47, 0.02, 0.27, 0.21], [-0.4, 0.02, 0.2, 0.18],
            [-0.3, -0.16, 0.21, 0.22], [-0.05, -0.2, 0.23, 0.25],
            [0.2, -0.18, 0.19, 0.22], [0.43, -0.12, 0.17, 0.18],
            [-0.48, -0.1, 0.13, 0.15], [0.62, 0.04, 0.13, 0.13]],
        shadows: [[-0.3, 0.1, 0.25, 0.12], [0.18, 0.12, 0.3, 0.1],
            [0.45, 0.07, 0.2, 0.07]]
    }
];
const cloudPaths = cloudStyles.map((style) => createCloudSilhouettePath(style.lobes));
const cloudHitContext = document.createElement('canvas').getContext('2d');
const cloudSprites = [];
const cloudBlendSprites = [];
const cloudControlConfig = {
    holdMilliseconds: 650,
    dragTolerance: 10,
    transitionSeconds: 0.16,
    focusOpacity: 0.8
};
const cloudStyleState = { target: 0, blend: 0 };
const cloudFocusState = {
    focusedIndex: null,
    styleFocused: false
};
const cloudGesture = {
    pointerId: null,
    cloud: null,
    startX: 0,
    startY: 0,
    cancelled: false,
    holdTimer: null,
    held: false,
    ignoreTouchEnd: false
};
let cloudStyleControl = null;
const curiosityCursorConfig = {
    radius: 7.5,
    pulseRadius: 0.9,
    pulseMilliseconds: 2000,
    feather: 2.6,
    dotRadius: 2.5,
    minimumOpacity: 0.76,
    maximumOpacity: 0.88,
    palette: {
        day: { shade: [64, 118, 118], light: [224, 249, 230] },
        sunset: { shade: [130, 101, 88], light: [255, 232, 193] },
        night: { shade: [88, 141, 156], light: [225, 240, 246] }
    }
};
const curiosityCursorState = {
    canvas: null,
    position: null,
    active: false,
    startedAt: 0
};
// State: the requested mood, its visible position, and one captured gesture.
const timeDialState = {
    target: 0,
    position: 0,
    scenePosition: 0,
    transitionFrom: 0,
    transitionTarget: 0,
    transitionElapsed: 0,
    pointerId: null,
    dragStartX: 0,
    dragStartValue: 0,
    lastTick: 0,
    audioContext: null,
    tickBuffer: null,
    isResumingAudio: false,
    hasPendingTick: false,
    lastTickTime: -Infinity
};
const reducedMotionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
let timeDialElements = null;
const dayAudioPlaylist = [
    {
        title: 'Daydreaming',
        artist: 'NxWorries, Anderson .Paak, Knxwledge',
        filePath: 'assets/audio/NxWorries, Anderson .Paak, Knxwledge - Daydreaming.mp3'
    },
    {
        title: 'Put My Hands On You',
        artist: 'DEAN, Anderson .Paak',
        filePath: 'assets/audio/DEAN, Anderson .Paak - Put My Hands On You.mp3'
    },
    {
        title: 'Drowning In You',
        artist: 'Pascäal',
        filePath: 'assets/audio/Pascäal - Drowning In You.mp3'
    },
    {
        title: 'Why Don\'t We Fall in Love',
        artist: 'Amerie',
        filePath: 'assets/audio/Amerie - Why Don\'t We Fall in Love.mp3'
    },
    {
        title: 'Summer Girl',
        artist: 'Hush Forte, Q',
        filePath: 'assets/audio/Hush Forte, Q - Summer Girl.mp3'
    },
    {
        title: 'Precis Two',
        artist: 'Vansire, Ivy Sole',
        filePath: 'assets/audio/Vansire, Ivy Sole - Précis Two.mp3'
    },
    {
        title: 'Breathe Deeper',
        artist: 'Tame Impala',
        filePath: 'assets/audio/Tame Impala - Breathe Deeper.mp3'
    }
];
const nightAudioPlaylist = [
    {
        title: 'Midnight - Solo',
        artist: 'Lianne La Havas',
        filePath: 'assets/audio/Lianne La Havas - Midnight - Solo.mp3'
    },
    {
        title: 'Under The Moon',
        artist: 'Alex Isley, Jack Dine',
        filePath: 'assets/audio/Alex Isley, Jack Dine - Under The Moon.mp3'
    },
    {
        title: 'Crashing Down',
        artist: 'SiR',
        filePath: 'assets/audio/SiR - Crashing Down.mp3'
    }
];
const audioState = {
    activePlaylist: dayAudioPlaylist,
    currentTrackIndex: 0,
    currentAudio: null,
    isMuted: false,
    isPlaying: false,
    volume: 0.1,
    hasUnlockedAudio: false
};
let audioElements = null;

const colorPalette = {
    skyTop: [39, 169, 223],
    skyMid: [100, 195, 236],
    horizon: [164, 221, 249],
    sandTop: [240, 230, 213],
    sandBottom: [235, 228, 215],
    waterLight: [145, 215, 225],
    waterMid: [121, 195, 208],
    waterDark: [97, 175, 191],
    sun: [255, 200, 100],
    sunRays: [255, 180, 80],
    particle: [255, 255, 255],
    sunsetTop: [219, 172, 150],
    sunsetBottom: [249, 157, 130],
    sunsetHorizon: [255, 139, 66],
    sunsetSun: [255, 234, 166],
    sunsetSunRays: [233, 96, 52],
    sunsetCloud: [223, 187, 163],
    sunsetWaterLight: [153, 163, 166],
    sunsetWaterMid: [129, 145, 153],
    sunsetWaterDark: [106, 126, 140],
    sunsetSandTop: [202, 181, 158],
    sunsetSandBottom: [189, 170, 151],
    sunsetWetSand: [196, 165, 139],
    sunsetFoam: [200, 206, 205],
    nightTop: [17, 34, 74],
    nightMid: [35, 57, 103],
    nightHorizon: [84, 110, 153],
    nightCloud: [138, 155, 190],
    nightWaterLight: [72, 115, 155],
    nightWaterMid: [51, 87, 127],
    nightWaterDark: [31, 56, 92],
    nightSandTop: [180, 179, 191],
    nightSandBottom: [150, 152, 170],
    moon: [248, 243, 223],
    moonGlow: [198, 219, 255],
    star: [244, 247, 255],
    foam: [210, 231, 238],
    nightFoam: [181, 205, 226],
    wetSand: [214, 201, 183],
    nightWetSand: [122, 127, 146],
    boatHull: [122, 98, 83],
    boatMast: [153, 140, 126],
    nightBoatHull: [79, 79, 101],
    nightBoatMast: [122, 126, 155]
};

// Extra dial stops keep warm light and afterglow distinct during the gradual transition.
const twilightPalettes = {
    goldenHour: {
        skyTop: [221, 197, 161],
        skyMid: [250, 187, 132],
        horizon: [255, 178, 99],
        cloud: [244, 218, 183],
        waterLight: [157, 177, 182],
        waterMid: [130, 154, 164],
        waterDark: [110, 137, 153],
        sunBody: [255, 225, 163]
    },
    afterglow: {
        skyTop: [154, 157, 165],
        skyMid: [228, 166, 159],
        horizon: [251, 166, 125],
        cloud: [179, 158, 154],
        waterLight: [124, 144, 153],
        waterMid: [105, 126, 141],
        waterDark: [86, 108, 128],
        sandTop: [175, 164, 157],
        sandBottom: [165, 155, 150]
    }
};

const sailColors = [
    [224, 104, 92],
    [240, 177, 88],
    [124, 171, 197],
    [166, 192, 139],
    [206, 160, 120]
];

let sailColorIndex = 0;

const scenePalettes = timeDialStops.map((stop) => getSceneColors(stop.mode));
// Reuse the blended palette across all renderers instead of allocating it per draw call.
const blendedSceneColors = Object.fromEntries(
    Object.entries(scenePalettes[0]).map(([name, channels]) => [name, [...channels]])
);

initializeAudioPlayer();
initializeTimeDial();

function initializeTimeDial() {
    timeDialElements = {
        container: document.getElementById('time-dial'),
        input: document.getElementById('time-control')
    };
    const input = timeDialElements.input;
    const container = timeDialElements.container;
    if (!input || !container) return;

    // Unlock before target handlers run: the existing player unlocks sound on the first gesture.
    container.addEventListener('pointerdown', prepareDialSound, { capture: true });
    // Some mobile browsers grant audio permission only when the first touch ends.
    container.addEventListener('pointerup', prepareDialSound, { capture: true });
    container.addEventListener('touchend', prepareDialSound, { capture: true, passive: true });
    input.addEventListener('keydown', prepareDialSound, { capture: true });
    // Input: pointer capture keeps mouse and touch on the same bounded drag path.
    container.addEventListener('pointerdown', (event) => {
        if (!event.isPrimary || event.button !== 0 || timeDialState.pointerId !== null) return;
        event.preventDefault();
        input.focus({ preventScroll: true });
        container.setPointerCapture(event.pointerId);
        timeDialState.pointerId = event.pointerId;
        timeDialState.dragStartX = event.clientX;
        timeDialState.dragStartValue = timeDialState.target;
        unlockDialSound();
    });
    container.addEventListener('pointermove', (event) => {
        if (event.pointerId !== timeDialState.pointerId) return;
        const distance = timeDialState.dragStartX - event.clientX;
        setTimeDialValue(timeDialState.dragStartValue + distance / timeDialConfig.pixelsPerMood);
    });
    container.addEventListener('pointerup', finishTimeDialDrag);
    container.addEventListener('pointercancel', finishTimeDialDrag);
    container.addEventListener('lostpointercapture', finishTimeDialDrag);
    input.addEventListener('keydown', (event) => {
        const direction = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
        if (direction === undefined && event.key !== 'Home' && event.key !== 'End') return;
        event.preventDefault();
        unlockDialSound();
        const nextValue = event.key === 'Home' ? 0 : event.key === 'End' ? 2
            : timeDialState.target + direction / timeDialConfig.ticksPerMood;
        setTimeDialValue(nextValue);
        commitTimeDialMood();
    });
    // Native range input remains usable by assistive technology without pointer gestures.
    input.addEventListener('input', () => {
        unlockDialSound();
        setTimeDialValue(Number(input.value));
        commitTimeDialMood();
    });
}

function prepareDialSound() {
    if (!audioState.hasUnlockedAudio) unlockAudioOnInteraction();
    unlockDialSound();
}

function setTimeDialValue(value) {
    const tick = Math.max(0, Math.min(timeDialStops.length - 1,
        Math.round(value * timeDialConfig.ticksPerMood)));
    timeDialState.target = timeDialStops[tick].value;
    if (tick !== timeDialState.lastTick) playDialTick();
    timeDialState.lastTick = tick;
    timeDialElements.input.value = String(timeDialState.target);
    timeDialElements.input.setAttribute('aria-valuetext', timeDialStops[tick].label);
}

function finishTimeDialDrag(event) {
    if (event.pointerId !== timeDialState.pointerId) return;
    timeDialState.pointerId = null;
    commitTimeDialMood();
}

function commitTimeDialMood() {
    sceneModeIndex = Math.round(timeDialState.target);
    syncPlaylistToSceneMode();
}

// Update: smooth settling is time-based, so it feels consistent across frame rates.
function updateTimeDial() {
    const elapsedSeconds = Math.min(deltaTime / 1000, 0.05);
    const isDraggingDial = timeDialState.pointerId !== null;
    const dialBlend = reducedMotionPreference.matches || isDraggingDial ? 1
        : 1 - Math.exp(-elapsedSeconds / timeDialConfig.settlingSeconds);
    timeDialState.position += (timeDialState.target - timeDialState.position) * dialBlend;
    updateSceneTransition(deltaTime / 1000);
    if (timeDialElements.container) {
        timeDialElements.container.style.setProperty('--dial-offset',
            `${-timeDialState.position * timeDialConfig.pixelsPerMood}px`);
    }
    const palettePosition = timeDialState.scenePosition * timeDialConfig.ticksPerMood;
    const earlierMood = Math.min(Math.floor(palettePosition), scenePalettes.length - 2);
    const blend = palettePosition - earlierMood;
    for (const name of Object.keys(blendedSceneColors)) {
        for (let channel = 0; channel < 3; channel++) {
            const start = scenePalettes[earlierMood][name][channel];
            blendedSceneColors[name][channel] = start + (scenePalettes[earlierMood + 1][name][channel] - start) * blend;
        }
    }
}

function updateSceneTransition(elapsedSeconds) {
    if (timeDialState.transitionTarget !== timeDialState.target) {
        // Retarget from the currently visible light so rapid turns never jump in color.
        timeDialState.transitionFrom = timeDialState.scenePosition;
        timeDialState.transitionTarget = timeDialState.target;
        timeDialState.transitionElapsed = 0;
    }
    timeDialState.transitionElapsed += Math.max(0, elapsedSeconds);
    const progress = reducedMotionPreference.matches ? 1
        : Math.min(1, timeDialState.transitionElapsed / timeDialConfig.colorTransitionSeconds);
    const blend = progress * progress * (3 - 2 * progress);
    timeDialState.scenePosition = timeDialState.transitionFrom
        + (timeDialState.transitionTarget - timeDialState.transitionFrom) * blend;
}

function getNightBlend() {
    return Math.max(0, timeDialState.scenePosition - 1);
}

function unlockDialSound() {
    if (audioState.isMuted || audioState.volume === 0) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    try {
        if (!timeDialState.audioContext) {
            const context = new AudioContextClass();
            timeDialState.audioContext = context;
            const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * timeDialConfig.tickDuration), context.sampleRate);
            const samples = buffer.getChannelData(0);
            for (let index = 0; index < samples.length; index++) {
                samples[index] = (Math.random() * 2 - 1)
                    * Math.exp(-index / (samples.length * timeDialConfig.tickDecay));
            }
            timeDialState.tickBuffer = buffer;
        }
        const hasUserActivation = !navigator.userActivation || navigator.userActivation.isActive;
        if (timeDialState.audioContext.state === 'suspended' && hasUserActivation
            && !timeDialState.isResumingAudio) {
            timeDialState.isResumingAudio = true;
            timeDialState.audioContext.resume().then(() => {
                if (timeDialState.hasPendingTick) {
                    timeDialState.hasPendingTick = false;
                    playDialTick();
                }
            }).catch(() => {}).finally(() => {
                timeDialState.isResumingAudio = false;
            });
        }
    } catch {
        // The visual dial still works when browser audio is unavailable.
    }
}

function playDialTick() {
    const context = timeDialState.audioContext;
    if (!context || !timeDialState.tickBuffer
        || audioState.isMuted || audioState.volume === 0) return;
    if (context.state === 'suspended') {
        timeDialState.hasPendingTick = true;
        return;
    }
    if (context.state !== 'running') return;
    const now = context.currentTime;
    if (now - timeDialState.lastTickTime < timeDialConfig.minimumTickInterval) return;
    timeDialState.lastTickTime = now;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const highpass = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = timeDialState.tickBuffer;
    filter.type = 'lowpass';
    filter.frequency.value = timeDialConfig.tickLowpassFrequency;
    highpass.type = 'highpass';
    highpass.frequency.value = timeDialConfig.tickHighpassFrequency;
    gain.gain.value = audioState.volume * timeDialConfig.tickGain;
    // p5.sound wraps connect(), so connect nodes separately instead of chaining return values.
    source.connect(highpass);
    highpass.connect(filter);
    filter.connect(gain);
    gain.connect(context.destination);
    source.onended = () => {
        source.disconnect();
        highpass.disconnect();
        filter.disconnect();
        gain.disconnect();
    };
    source.start(now);
    source.stop(now + timeDialConfig.tickDuration);
}

function setup() {
    const canvas = createCanvas(windowWidth, windowHeight);
    canvas.parent('canvas-container');
    canvas.attribute('aria-label', 'Interactive beach.');
    initializeCloudControls(canvas.elt);
    initializeCuriosityCursor(canvas.elt);
    
    colorMode(RGB, 255);
    initializeCloudSprites();
    initializeNightStars();
    
    for (let i = 0; i < 15; i++) {
        particles.push({
            x: random(width),
            y: random(height * 0.5),
            size: random(2, 4),
            speed: random(0.1, 0.3),
            opacity: random(30, 60)
        });
    }
    
    const horizonY = height * 0.65;
    const sandStartY = horizonY + 30;
    
    for (let i = 0; i < 200; i++) {
        sandGrains.push({
            x: random(width),
            y: random(sandStartY, height),
            size: random(1, 3),
            brightness: random(-15, 15),
            opacity: random(100, 200)
        });
    }
}

function initializeAudioPlayer() {
    audioElements = {
        currentSong: document.getElementById('current-song'),
        currentArtist: document.getElementById('current-artist'),
        previousButton: document.getElementById('previous-track'),
        playButton: document.getElementById('play-track'),
        nextButton: document.getElementById('next-track'),
        muteButton: document.getElementById('mute-track'),
        playIcon: document.getElementById('play-icon'),
        muteIcon: document.getElementById('mute-icon'),
        volumeControl: document.getElementById('volume-control')
    };

    if (!audioElements.currentSong || !audioElements.currentArtist) {
        return;
    }

    audioElements.previousButton.addEventListener('click', () => {
        stepTrack(-1);
    });

    audioElements.playButton.addEventListener('click', () => {
        togglePlayback();
    });

    audioElements.nextButton.addEventListener('click', () => {
        stepTrack(1);
    });

    audioElements.muteButton.addEventListener('click', () => {
        toggleMute();
    });

    audioElements.volumeControl.addEventListener('input', (event) => {
        setVolume(Number(event.target.value));
    });

    updateAudioInterface();
    window.addEventListener('load', attemptAutoplay, { once: true });
    window.addEventListener('pointerdown', unlockAudioOnInteraction, { once: true });
    window.addEventListener('keydown', unlockAudioOnInteraction, { once: true });
}

function buildAudioElement(trackIndex) {
    const audio = new Audio(encodeURI(audioState.activePlaylist[trackIndex].filePath));
    audio.autoplay = false;
    audio.preload = 'metadata';
    audio.muted = audioState.isMuted;
    audio.volume = audioState.volume;
    audio.addEventListener('ended', handleTrackEnded);
    return audio;
}

function attemptAutoplay() {
    setCurrentTrack(audioState.currentTrackIndex, false);
    tryAutoplayWithFallback();
}

function tryAutoplayWithFallback() {
    if (!audioState.currentAudio) {
        audioState.currentAudio = buildAudioElement(audioState.currentTrackIndex);
    }

    audioState.isMuted = false;
    audioState.currentAudio.muted = false;
    audioState.currentAudio.volume = audioState.volume;

    const playPromise = audioState.currentAudio.play();

    if (playPromise && typeof playPromise.then === 'function') {
        playPromise
            .then(() => {
                audioState.isPlaying = true;
                updateAudioInterface();
            })
            .catch(() => {
                audioState.isMuted = true;
                audioState.currentAudio.muted = true;
                playMutedFallback();
            });
        return;
    }

    audioState.isPlaying = true;
    updateAudioInterface();
}

function playMutedFallback() {
    if (!audioState.currentAudio) {
        return;
    }

    const fallbackPromise = audioState.currentAudio.play();

    if (fallbackPromise && typeof fallbackPromise.then === 'function') {
        fallbackPromise
            .then(() => {
                audioState.isPlaying = true;
                updateAudioInterface();
            })
            .catch(() => {
                audioState.isPlaying = false;
                updateAudioInterface();
            });
        return;
    }

    audioState.isPlaying = true;
    updateAudioInterface();
}

function unlockAudioOnInteraction() {
    audioState.hasUnlockedAudio = true;

    if (audioState.currentAudio) {
        audioState.isMuted = false;
        audioState.currentAudio.muted = false;
        audioState.currentAudio.volume = audioState.volume;
    } else {
        setCurrentTrack(audioState.currentTrackIndex, true);
        audioState.isMuted = false;

        if (audioState.currentAudio) {
            audioState.currentAudio.muted = false;
        }
    }

    updateAudioInterface();
}

function handleTrackEnded() {
    audioState.isPlaying = false;
    stepTrack(1, { shouldPlay: true });
}

function setCurrentTrack(trackIndex, shouldPlay) {
    if (audioState.currentAudio) {
        audioState.currentAudio.pause();
        audioState.currentAudio.removeEventListener('ended', handleTrackEnded);
    }

    audioState.currentTrackIndex = trackIndex;
    audioState.currentAudio = buildAudioElement(trackIndex);
    audioState.isPlaying = false;

    if (shouldPlay) {
        playCurrentTrack();
    } else {
        updateAudioInterface();
    }
}

function playCurrentTrack() {
    if (!audioState.currentAudio) {
        audioState.currentAudio = buildAudioElement(audioState.currentTrackIndex);
    }

    audioState.currentAudio.muted = audioState.isMuted;
    audioState.currentAudio.volume = audioState.volume;
    const playPromise = audioState.currentAudio.play();

    if (playPromise && typeof playPromise.then === 'function') {
        playPromise
            .then(() => {
                audioState.isPlaying = true;
                updateAudioInterface();
            })
            .catch(() => {
                audioState.isPlaying = false;
                updateAudioInterface();
            });
        return;
    }

    audioState.isPlaying = true;
    updateAudioInterface();
}

function togglePlayback() {
    if (!audioState.currentAudio) {
        setCurrentTrack(audioState.currentTrackIndex, true);
        return;
    }

    if (audioState.isPlaying) {
        audioState.currentAudio.pause();
        audioState.isPlaying = false;
        updateAudioInterface();
        return;
    }

    playCurrentTrack();
}

function stepTrack(direction, options = {}) {
    const shouldPlay = options.shouldPlay ?? audioState.isPlaying;
    const nextTrackIndex = (
        audioState.currentTrackIndex + direction + audioState.activePlaylist.length
    ) % audioState.activePlaylist.length;
    setCurrentTrack(nextTrackIndex, shouldPlay);
}

function toggleMute() {
    audioState.isMuted = !audioState.isMuted;

    if (audioState.currentAudio) {
        audioState.currentAudio.muted = audioState.isMuted;
    }

    updateAudioInterface();
}

function setVolume(nextVolume) {
    audioState.volume = constrain(nextVolume, 0, 1);

    if (audioState.currentAudio) {
        audioState.currentAudio.volume = audioState.volume;
    }

    if (audioState.volume > 0 && audioState.isMuted) {
        audioState.isMuted = false;

        if (audioState.currentAudio) {
            audioState.currentAudio.muted = false;
        }
    }

    updateAudioInterface();
}

function updateAudioInterface() {
    if (!audioElements) {
        return;
    }

    const activeTrack = audioState.activePlaylist[audioState.currentTrackIndex];
    audioElements.currentSong.textContent = activeTrack.title;
    audioElements.currentArtist.textContent = activeTrack.artist;
    audioElements.playButton.setAttribute(
        'aria-label',
        audioState.isPlaying ? 'Pause current song' : 'Play current song'
    );
    audioElements.playIcon.textContent = audioState.isPlaying ? '⏸' : '▶';
    audioElements.muteButton.setAttribute(
        'aria-label',
        audioState.isMuted ? 'Unmute audio' : 'Mute audio'
    );
    audioElements.muteIcon.textContent = audioState.isMuted || audioState.volume === 0 ? '🔇' : '🔊';
    audioElements.volumeControl.value = String(audioState.volume);
}

function draw() {
    updateTimeDial();
    updateCloudStyle();
    drawBeachScene();
    drawNightStars();
    updateAndDrawShootingStars();
    drawSun();
    drawClouds();
    drawWaves();
    drawHorizonHaze();
    drawWaterHighlights();
    drawSunsetReflection();
    drawSailboat();
    updateAndDrawSharkFins();
    drawSand();
    updateAndDrawTideWash();
    updateAndDrawSandMarks();
    updateAndDrawRain();
    updateAndDrawParticles();
    updateAndDrawRipples();
    drawSandTexture();
    updateAndDrawCuriosityCursor();
}

function getSceneMode() {
    return sceneModes[sceneModeIndex];
}

function isSunsetMode() {
    return getSceneMode() === 'sunset';
}

function isNightMode() {
    return getSceneMode() === 'night';
}

function cycleSceneMode() {
    const currentStop = Math.round(timeDialState.target * timeDialConfig.ticksPerMood);
    setTimeDialValue(timeDialStops[(currentStop + 1) % timeDialStops.length].value);
    commitTimeDialMood();
}

function getActivePlaylist() {
    return isNightMode() ? nightAudioPlaylist : dayAudioPlaylist;
}

function syncPlaylistToSceneMode() {
    const nextPlaylist = getActivePlaylist();

    if (audioState.activePlaylist === nextPlaylist) {
        return;
    }

    const previousTrack = audioState.activePlaylist[audioState.currentTrackIndex];
    const nextTrackIndex = nextPlaylist.findIndex((track) => (
        previousTrack && track.filePath === previousTrack.filePath
    ));

    audioState.activePlaylist = nextPlaylist;

    if (nextTrackIndex >= 0) {
        audioState.currentTrackIndex = nextTrackIndex;
        updateAudioInterface();
        return;
    }

    setCurrentTrack(0, audioState.isPlaying);
}

function getActiveSceneColors() {
    return blendedSceneColors;
}

function getSceneColors(mode) {
    if (twilightPalettes[mode]) {
        return { ...getSceneColors('sunset'), ...twilightPalettes[mode] };
    }

    if (mode === 'night') {
        return {
            skyTop: colorPalette.nightTop,
            skyMid: colorPalette.nightMid,
            horizon: colorPalette.nightHorizon,
            cloud: colorPalette.nightCloud,
            waterLight: colorPalette.nightWaterLight,
            waterMid: colorPalette.nightWaterMid,
            waterDark: colorPalette.nightWaterDark,
            sandTop: colorPalette.nightSandTop,
            sandBottom: colorPalette.nightSandBottom,
            wetSand: colorPalette.nightWetSand,
            foam: colorPalette.nightFoam,
            sunBody: colorPalette.moon,
            sunRays: colorPalette.moonGlow,
            boatHull: colorPalette.nightBoatHull,
            boatMast: colorPalette.nightBoatMast
        };
    }

    if (mode === 'sunset') {
        return {
            skyTop: colorPalette.sunsetTop,
            skyMid: colorPalette.sunsetBottom,
            horizon: colorPalette.sunsetHorizon,
            cloud: colorPalette.sunsetCloud,
            waterLight: colorPalette.sunsetWaterLight,
            waterMid: colorPalette.sunsetWaterMid,
            waterDark: colorPalette.sunsetWaterDark,
            sandTop: colorPalette.sunsetSandTop,
            sandBottom: colorPalette.sunsetSandBottom,
            wetSand: colorPalette.sunsetWetSand,
            foam: colorPalette.sunsetFoam,
            sunBody: colorPalette.sunsetSun,
            sunRays: colorPalette.sunsetSunRays,
            boatHull: colorPalette.boatHull,
            boatMast: colorPalette.boatMast
        };
    }

    return {
        skyTop: colorPalette.skyTop,
        skyMid: colorPalette.skyMid,
        horizon: colorPalette.horizon,
        cloud: colorPalette.particle,
        waterLight: colorPalette.waterLight,
        waterMid: colorPalette.waterMid,
        waterDark: colorPalette.waterDark,
        sandTop: colorPalette.sandTop,
        sandBottom: colorPalette.sandBottom,
        wetSand: colorPalette.wetSand,
        foam: colorPalette.foam,
        sunBody: colorPalette.sun,
        sunRays: colorPalette.sunRays,
        boatHull: colorPalette.boatHull,
        boatMast: colorPalette.boatMast
    };
}

function initializeNightStars() {
    nightStars = [];

    for (let i = 0; i < 55; i++) {
        nightStars.push(createNightStar());
    }
}

function createNightStar() {
    return {
        x: random(width),
        y: random(height * 0.08, height * 0.52),
        size: random(1.8, 4.6),
        twinkleOffset: random(TWO_PI),
        twinkleSpeed: random(0.01, 0.03),
        opacity: random(80, 170),
        isVisible: true,
        reappearAt: 0
    };
}

function drawBeachScene() {
    const skyHeight = height * lerp(0.6, sunsetConfig.skyMidpointRatio, getSunsetBlend());
    const horizonY = height * 0.65;
    const activeColors = getActiveSceneColors();
    noStroke();

    // A continuous gradient avoids seams showing through the translucent clouds.
    const skyGradient = drawingContext.createLinearGradient(0, 0, 0, horizonY);
    skyGradient.addColorStop(0, `rgb(${activeColors.skyTop.join(',')})`);
    skyGradient.addColorStop(skyHeight / horizonY, `rgb(${activeColors.skyMid.join(',')})`);
    skyGradient.addColorStop(1, `rgb(${activeColors.horizon.join(',')})`);
    drawingContext.save();
    drawingContext.fillStyle = skyGradient;
    drawingContext.fillRect(0, 0, width, horizonY);
    drawingContext.restore();

    if (getNightBlend() > 0) {
        fill(colorPalette.moonGlow[0], colorPalette.moonGlow[1], colorPalette.moonGlow[2], 35 * getNightBlend());
        ellipse(width * 0.5, horizonY + 12, width * 0.58, 54);
    }
}

function drawNightStars() {
    const nightBlend = getNightBlend();
    if (nightBlend <= 0) {
        return;
    }

    noStroke();

    for (const star of nightStars) {
        if (!star.isVisible) {
            if (millis() >= star.reappearAt) {
                Object.assign(star, createNightStar());
            } else {
                continue;
            }
        }

        const twinkle = (sin(frameCount * star.twinkleSpeed + star.twinkleOffset) + 1) * 0.5;
        const starOpacity = (star.opacity + twinkle * 70) * nightBlend;
        fill(colorPalette.star[0], colorPalette.star[1], colorPalette.star[2], starOpacity);
        circle(star.x, star.y, star.size + twinkle * 0.8);
    }
}

function updateAndDrawShootingStars() {
    if (!isNightMode()) {
        shootingStars = [];
        return;
    }

    for (let i = shootingStars.length - 1; i >= 0; i--) {
        const shootingStar = shootingStars[i];
        shootingStar.x += shootingStar.velocityX;
        shootingStar.y += shootingStar.velocityY;
        shootingStar.opacity -= shootingStar.fadeSpeed;
        shootingStar.tailLength += 0.8;

        if (
            shootingStar.opacity <= 0 ||
            shootingStar.x > width + 120 ||
            shootingStar.y > height + 120 ||
            shootingStar.x < -120
        ) {
            shootingStars.splice(i, 1);
            continue;
        }

        drawShootingStarTail(shootingStar);

        noStroke();
        const { core } = shootingStarAppearance;
        fill(core[0], core[1], core[2], shootingStar.opacity);
        circle(shootingStar.x, shootingStar.y, shootingStar.size);
    }
}

function drawShootingStarTail(shootingStar) {
    const context = drawingContext;
    const speed = Math.hypot(shootingStar.velocityX, shootingStar.velocityY);
    const length = Math.min(speed * shootingStar.tailLength, shootingStarAppearance.maximumTailLength, width * 0.45);
    const tailWidth = shootingStar.size * 1.6;
    const glowRadius = shootingStar.size * shootingStarAppearance.glowRadiusScale;
    const drift = reducedMotionPreference.matches ? 0 : sin(shootingStar.tailLength * 0.06) * tailWidth * 0.35;

    context.save();
    context.translate(shootingStar.x, shootingStar.y);
    context.rotate(Math.atan2(shootingStar.velocityY, shootingStar.velocityX));
    context.globalAlpha *= shootingStar.opacity / 255;

    // A cool, feathered outer plume gradually warms toward the glowing head.
    const plume = context.createLinearGradient(-length, 0, 0, 0);
    plume.addColorStop(0, 'rgba(157, 199, 255, 0)');
    plume.addColorStop(0.3, 'rgba(157, 199, 255, 0.12)');
    plume.addColorStop(0.75, 'rgba(192, 224, 255, 0.32)');
    plume.addColorStop(1, 'rgba(255, 229, 182, 0.56)');
    context.fillStyle = plume;
    context.beginPath();
    context.moveTo(0, -tailWidth * 0.35);
    context.bezierCurveTo(-length * 0.2, -tailWidth, -length * 0.66, -tailWidth * 0.4, -length, drift);
    context.bezierCurveTo(-length * 0.66, tailWidth * 0.6, -length * 0.2, tailWidth, 0, tailWidth * 0.35);
    context.closePath();
    context.fill();

    // Narrow wisps suggest flowing starlight without a separate particle system.
    context.strokeStyle = plume;
    context.lineCap = 'round';
    context.lineWidth = shootingStar.size * 0.3;
    for (const side of [-1, 1]) {
        context.beginPath();
        context.moveTo(0, side * tailWidth * 0.35);
        context.bezierCurveTo(-length * 0.3, side * tailWidth * 1.15,
            -length * 0.55, side * tailWidth * 0.3 + drift, -length * 0.92, drift);
        context.stroke();
    }

    const core = context.createLinearGradient(-length, 0, 0, 0);
    core.addColorStop(0, 'rgba(206, 232, 255, 0)');
    core.addColorStop(0.55, 'rgba(206, 232, 255, 0.22)');
    core.addColorStop(0.85, 'rgba(255, 237, 201, 0.72)');
    core.addColorStop(1, 'rgba(255, 247, 219, 0.95)');
    context.fillStyle = core;
    context.beginPath();
    context.moveTo(0, -tailWidth * 0.27);
    context.quadraticCurveTo(-length * 0.42, -tailWidth * 0.3, -length, drift);
    context.quadraticCurveTo(-length * 0.42, tailWidth * 0.3, 0, tailWidth * 0.27);
    context.closePath();
    context.fill();

    const glow = context.createRadialGradient(0, 0, shootingStar.size * 0.35, 0, 0, glowRadius);
    glow.addColorStop(0, 'rgba(255, 239, 196, 0.8)');
    glow.addColorStop(0.4, 'rgba(207, 226, 255, 0.28)');
    glow.addColorStop(1, 'rgba(207, 226, 255, 0)');
    context.fillStyle = glow;
    context.fillRect(-glowRadius, -glowRadius, glowRadius * 2, glowRadius * 2);
    context.restore();
}

function checkNightStarClick(mx, my) {
    if (!isNightMode()) {
        return null;
    }

    for (const star of nightStars) {
        if (!star.isVisible) {
            continue;
        }

        if (dist(mx, my, star.x, star.y) <= star.size + 5) {
            return star;
        }
    }

    return null;
}

function createShootingStar(star) {
    if (shootingStars.length >= MAX_SHOOTING_STARS) {
        shootingStars.shift();
    }

    star.isVisible = false;
    star.reappearAt = millis() + 60000;
    const launchAngle = random(-PI * 0.9, PI * 0.15);
    const launchSpeed = random(5.8, 8.8);
    const velocityX = cos(launchAngle) * launchSpeed;
    const velocityY = sin(launchAngle) * launchSpeed;

    shootingStars.push({
        x: star.x,
        y: star.y,
        velocityX: velocityX,
        velocityY: velocityY,
        tailLength: random(4, 7),
        fadeSpeed: random(0.8, 1.2),
        opacity: 255,
        size: max(2.2, star.size * 0.95)
    });
}

// A tap makes rain; holding any cloud changes the shape of every cloud.
function initializeCloudControls(canvas) {
    cloudStyleControl = document.getElementById('cloud-style-control');
    // Native buttons expose the drawn features to keyboard and assistive technology users.
    for (const button of document.querySelectorAll('[data-cloud-index]')) {
        const index = Number(button.dataset.cloudIndex);
        button.addEventListener('click', () => startRain(index));
        button.addEventListener('focus', () => { cloudFocusState.focusedIndex = index; });
        button.addEventListener('blur', () => { cloudFocusState.focusedIndex = null; });
    }
    cloudStyleControl.addEventListener('focus', () => { cloudFocusState.styleFocused = true; });
    cloudStyleControl.addEventListener('blur', () => { cloudFocusState.styleFocused = false; });
    cloudStyleControl.addEventListener('click', cycleCloudStyle);
    canvas.addEventListener('pointerdown', (event) => beginCloudGesture(event, canvas));
    canvas.addEventListener('pointermove', updateCloudGesture);
    canvas.addEventListener('pointerup', finishCloudGesture);
    canvas.addEventListener('pointercancel', cancelCloudGesture);
    canvas.addEventListener('contextmenu', (event) => {
        if (cloudGesture.cloud) event.preventDefault();
    });
    canvas.addEventListener('lostpointercapture', (event) => {
        if (event.pointerId === cloudGesture.pointerId) cancelCloudGesture();
    });
    for (const eventName of ['resize', 'blur']) {
        window.addEventListener(eventName, cancelCloudGesture);
    }
}

function getCanvasPointer(event, canvas) {
    const bounds = canvas.getBoundingClientRect();
    return {
        x: (event.clientX - bounds.left) * width / bounds.width,
        y: (event.clientY - bounds.top) * height / bounds.height
    };
}

function initializeCuriosityCursor(canvas) {
    curiosityCursorState.canvas = canvas;
    for (const eventName of ['pointerenter', 'pointermove', 'pointerdown']) {
        canvas.addEventListener(eventName, trackCuriosityPointer);
    }
    canvas.addEventListener('pointerleave', clearCuriosityPointer);
    canvas.addEventListener('pointercancel', clearCuriosityPointer);
    window.addEventListener('blur', clearCuriosityPointer);
    window.addEventListener('resize', clearCuriosityPointer);
}

function trackCuriosityPointer(event) {
    const canvas = curiosityCursorState.canvas;
    // Touch has no hover, and pointer capture should not hide the cursor over the music player or dial.
    if (event.pointerType !== 'mouse' || document.elementFromPoint(event.clientX, event.clientY) !== canvas) {
        clearCuriosityPointer();
        return;
    }
    curiosityCursorState.position = getCanvasPointer(event, canvas);
}

function clearCuriosityPointer() {
    curiosityCursorState.position = null;
    setCuriosityCursorActive(false);
}

function setCuriosityCursorActive(active) {
    if (curiosityCursorState.active === active) return;
    curiosityCursorState.active = active;
    curiosityCursorState.startedAt = millis();
    curiosityCursorState.canvas.classList.toggle('has-curiosity-cursor', active);
}

function isInteractiveScenePoint(x, y) {
    return Boolean(checkSandClick(x, y) || checkWaterClick(x, y) || checkSailboatClick(x, y)
        || checkSunClick(x, y) || checkCloudClick(x, y) || checkNightStarClick(x, y));
}

function updateAndDrawCuriosityCursor() {
    const position = curiosityCursorState.position;
    // Recheck the current scene every frame because clouds and other targets drift under a stationary mouse.
    const active = position !== null && isInteractiveScenePoint(position.x, position.y);
    setCuriosityCursorActive(active);
    if (!active) return;
    drawCuriosityCursor(position);
}

function drawCuriosityCursor(position) {
    const config = curiosityCursorConfig;
    const elapsed = millis() - curiosityCursorState.startedAt;
    const pulse = reducedMotionPreference.matches ? 0
        : (1 - Math.cos(elapsed * Math.PI * 2 / config.pulseMilliseconds)) * 0.5;
    const radius = config.radius + pulse * config.pulseRadius;
    const { shade, light } = getCuriosityCursorColors();
    const context = drawingContext;
    const { x, y } = position;
    const outerRadius = radius + config.feather;
    const rgba = (color, opacity) => `rgba(${color.join(',')}, ${opacity})`;
    context.save();
    context.globalAlpha = lerp(config.minimumOpacity, config.maximumOpacity, pulse);

    // Feather both edges like a small water ripple; the shaded inner edge and pale crest provide contrast.
    const ripple = context.createRadialGradient(x, y, radius - config.feather, x, y, outerRadius);
    ripple.addColorStop(0, rgba(shade, 0));
    ripple.addColorStop(0.35, rgba(shade, 0.72));
    ripple.addColorStop(0.56, rgba(light, 0.92));
    ripple.addColorStop(0.8, rgba(light, 0.25));
    ripple.addColorStop(1, rgba(light, 0));
    context.fillStyle = ripple;
    context.fillRect(x - outerRadius, y - outerRadius, outerRadius * 2, outerRadius * 2);

    const dot = context.createRadialGradient(x, y, 0, x, y, config.dotRadius);
    dot.addColorStop(0, rgba(shade, 0.78));
    dot.addColorStop(0.45, rgba(shade, 0.65));
    dot.addColorStop(0.75, rgba(light, 0.42));
    dot.addColorStop(1, rgba(light, 0));
    context.fillStyle = dot;
    context.fillRect(x - config.dotRadius, y - config.dotRadius, config.dotRadius * 2, config.dotRadius * 2);
    context.restore();
}

function getCuriosityCursorColors() {
    const { day, sunset, night } = curiosityCursorConfig.palette;
    const sunsetWeight = getSunsetBlend();
    const nightWeight = getNightBlend();
    const dayWeight = 1 - sunsetWeight - nightWeight;
    // Follow the visible scene transition rather than jumping to a new color at each dial stop.
    const blend = (key) => day[key].map((channel, index) => Math.round(
        channel * dayWeight + sunset[key][index] * sunsetWeight + night[key][index] * nightWeight
    ));
    return { shade: blend('shade'), light: blend('light') };
}

function beginCloudGesture(event, canvas) {
    if (!event.isPrimary || event.button !== 0 || cloudGesture.pointerId !== null) return;
    const point = getCanvasPointer(event, canvas);
    const cloud = checkCloudClick(point.x, point.y);
    if (!cloud || checkSunClick(point.x, point.y) || checkSailboatClick(point.x, point.y)) return;
    event.preventDefault();
    // Pointer capture suppresses normal focus changes; leave the previous control without focusing the canvas.
    document.activeElement?.blur?.();
    canvas.setPointerCapture(event.pointerId);
    cloudGesture.pointerId = event.pointerId;
    cloudGesture.cloud = cloud;
    cloudGesture.startX = event.clientX;
    cloudGesture.startY = event.clientY;
    cloudGesture.cancelled = false;
    cloudGesture.held = false;
    cloudGesture.holdTimer = setTimeout(() => {
        if (cloudGesture.cancelled || cloudGesture.pointerId === null) return;
        // A successful hold changes every cloud once, without starting rain on release.
        cloudGesture.held = true;
        cycleCloudStyle();
    }, cloudControlConfig.holdMilliseconds);
}

function updateCloudGesture(event) {
    if (event.pointerId !== cloudGesture.pointerId) return;
    const distance = Math.hypot(event.clientX - cloudGesture.startX, event.clientY - cloudGesture.startY);
    if (distance > cloudControlConfig.dragTolerance) {
        cloudGesture.cancelled = true;
        clearTimeout(cloudGesture.holdTimer);
    }
}

function finishCloudGesture(event) {
    if (event.pointerId !== cloudGesture.pointerId) return;
    const cloud = cloudGesture.cloud;
    const point = getCanvasPointer(event, event.currentTarget);
    const releasedCloud = checkCloudClick(point.x, point.y);
    const shouldActivate = !cloudGesture.cancelled && !cloudGesture.held && releasedCloud?.index === cloud.index;
    cloudGesture.ignoreTouchEnd = event.pointerType !== 'mouse';
    cancelCloudGesture();
    if (shouldActivate) startRain(cloud.index);
}

function cancelCloudGesture() {
    clearTimeout(cloudGesture.holdTimer);
    cloudGesture.holdTimer = null;
    cloudGesture.pointerId = null;
    cloudGesture.cloud = null;
}

function cycleCloudStyle() {
    cloudStyleState.target = (cloudStyleState.target + 1) % cloudStyles.length;
    cloudStyleControl.setAttribute('aria-pressed', String(cloudStyleState.target === 1));
}

function createCloudSilhouettePath(lobes) {
    const silhouette = new Path2D();
    for (const [x, y, radiusX, radiusY] of lobes) {
        silhouette.moveTo(x + radiusX, y);
        silhouette.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
        silhouette.closePath();
    }
    return silhouette;
}

function initializeCloudSprites() {
    for (const sprite of [...cloudSprites.flat(), ...cloudBlendSprites]) sprite.graphic.remove();
    cloudSprites.length = 0;
    cloudBlendSprites.length = 0;
    const lobes = cloudStyles.flatMap((style) => style.lobes);
    const bounds = {
        left: Math.min(...lobes.map(([x, y, radiusX]) => x - radiusX)),
        right: Math.max(...lobes.map(([x, y, radiusX]) => x + radiusX)),
        top: Math.min(...lobes.map(([x, y, radiusX, radiusY]) => y - radiusY)),
        bottom: Math.max(...lobes.map(([x, y, radiusX, radiusY]) => y + radiusY))
    };
    // Both styles share bounds so their cached images align during a gentle crossfade.
    for (let style = 0; style < cloudStyles.length; style++) {
        const sprites = [];
        for (let index = 0; index < cloudAppearance.count; index++) {
            const size = cloudAppearance.baseSize + index * cloudAppearance.sizeStep;
            const sprite = createCloudSprite(size, bounds);
            paintCloudStyle(sprite, size, bounds, style);
            sprites.push(sprite);
            if (style === 0) cloudBlendSprites.push(createCloudSprite(size, bounds));
        }
        cloudSprites.push(sprites);
    }
    blendCloudSprites();
}

function createCloudSprite(size, bounds) {
    const padding = cloudAppearance.padding;
    const graphic = createGraphics(Math.ceil((bounds.right - bounds.left) * size + padding * 2),
        Math.ceil((bounds.bottom - bounds.top) * size + padding * 2));
    graphic.pixelDensity(1);
    return { graphic, offsetX: bounds.left * size - padding, offsetY: bounds.top * size - padding };
}

function paintCloudStyle(sprite, size, bounds, styleIndex) {
    const context = sprite.graphic.drawingContext;
    const style = cloudStyles[styleIndex];
    const path = cloudPaths[styleIndex];
    context.save();
    context.translate(-sprite.offsetX, -sprite.offsetY);
    context.scale(size, size);
    const top = Math.min(...style.lobes.map(([x, y, radiusX, radiusY]) => y - radiusY));
    const bottom = Math.max(...style.lobes.map(([x, y, radiusX, radiusY]) => y + radiusY));
    const shading = context.createLinearGradient(0, top, 0, bottom);
    shading.addColorStop(0, `rgb(${cloudAppearance.highlight.join(',')})`);
    shading.addColorStop(0.55, `rgb(${cloudAppearance.color.join(',')})`);
    shading.addColorStop(1, `rgb(${cloudAppearance.underside.join(',')})`);
    context.fillStyle = shading;
    context.shadowBlur = cloudAppearance.edgeSoftness;
    context.shadowColor = `rgba(${cloudAppearance.color.join(',')}, ${cloudAppearance.edgeOpacity})`;
    context.fill(path);
    context.clip(path);
    context.shadowBlur = 0;
    context.globalCompositeOperation = 'source-atop';
    // Neutral shadow pockets give the reference-inspired puffs depth without separate circle edges.
    for (const [x, y, radius, opacity] of style.shadows) {
        const pocket = context.createRadialGradient(x, y, 0, x, y, radius);
        pocket.addColorStop(0, `rgba(142, 149, 154, ${opacity})`);
        pocket.addColorStop(1, 'rgba(142, 149, 154, 0)');
        context.fillStyle = pocket;
        context.fillRect(bounds.left, bounds.top, bounds.right - bounds.left, bounds.bottom - bounds.top);
    }
    context.restore();
}

function updateCloudStyle() {
    const previous = cloudStyleState.blend;
    const amount = reducedMotionPreference.matches ? 1
        : 1 - Math.exp(-Math.min(deltaTime / 1000, 0.05) / cloudControlConfig.transitionSeconds);
    cloudStyleState.blend += (cloudStyleState.target - cloudStyleState.blend) * amount;
    if (Math.abs(cloudStyleState.target - cloudStyleState.blend) < 0.001) {
        cloudStyleState.blend = cloudStyleState.target;
    }
    if (previous !== cloudStyleState.blend) blendCloudSprites();
}

function blendCloudSprites() {
    for (let index = 0; index < cloudAppearance.count; index++) {
        const context = cloudBlendSprites[index].graphic.drawingContext;
        context.save();
        context.clearRect(0, 0, context.canvas.width, context.canvas.height);
        context.globalAlpha = 1 - cloudStyleState.blend;
        context.drawImage(cloudSprites[0][index].graphic.canvas, 0, 0);
        // Add premultiplied colors so the clouds retain their opacity through the crossfade.
        context.globalCompositeOperation = 'lighter';
        context.globalAlpha = cloudStyleState.blend;
        context.drawImage(cloudSprites[1][index].graphic.canvas, 0, 0);
        context.restore();
    }
}

function drawClouds() {
    const clouds = getCloudPositions();
    drawingContext.save();
    drawingContext.globalAlpha *= cloudAppearance.opacity / 255;
    for (const cloud of clouds) {
        const sprite = cloudBlendSprites[cloud.index];
        drawingContext.save();
        drawingContext.translate(cloud.x, cloud.y);
        drawingContext.drawImage(sprite.graphic.canvas, sprite.offsetX, sprite.offsetY);
        drawingContext.restore();
    }
    drawingContext.restore();
    drawCloudFocus(clouds);
}

function drawCloudFocus(clouds) {
    // Keyboard focus outlines the affected cloud, or all clouds for the shared style control.
    for (const cloud of clouds) {
        if (!cloudFocusState.styleFocused && cloudFocusState.focusedIndex !== cloud.index) continue;
        const context = drawingContext;
        context.save();
        context.translate(cloud.x, cloud.y);
        context.scale(cloud.size, cloud.size);
        context.strokeStyle = `rgba(45, 77, 88, ${cloudControlConfig.focusOpacity})`;
        context.lineWidth = 1.5 / cloud.size;
        context.stroke(cloudPaths[cloudStyleState.target]);
        context.restore();
    }
}

function getCloudPositions() {
    const time = frameCount * 0.003;
    const clouds = [];
    
    for (let i = 0; i < cloudAppearance.count; i++) {
        const cloudX = (width * 0.2) + (i * width * 0.25) + sin(time + i * 0.5) * 15;
        const cloudY = height * 0.25 + i * 50;
        const cloudSize = cloudAppearance.baseSize + i * cloudAppearance.sizeStep;
        
        clouds.push({
            index: i,
            x: cloudX,
            y: cloudY,
            size: cloudSize
        });
    }
    
    return clouds;
}

function checkCloudClick(mx, my) {
    // Match painting order where cloud silhouettes overlap, especially on narrow screens.
    for (const cloud of getCloudPositions().reverse()) {
        const x = (mx - cloud.x) / cloud.size;
        const y = (my - cloud.y) / cloud.size;
        const containsPoint = cloudPaths.some((path, index) => {
            const weight = index === 0 ? 1 - cloudStyleState.blend : cloudStyleState.blend;
            return weight > 0.05 && cloudHitContext.isPointInPath(path, x, y);
        });
        if (containsPoint) return cloud;
    }
    return null;
}

function startRain(cloudIndex) {
    // Restart only this cloud's shower without removing droplets already in the air.
    const rain = rainByCloud.get(cloudIndex) ?? { droplets: [], spawnElapsed: 0 };
    rain.endTime = millis() + RAIN_DURATION;
    rainByCloud.set(cloudIndex, rain);
}

function getOpenWaterBounds(x) {
    const horizonY = height * 0.65;
    const surfaceY = horizonY - sunsetConfig.horizonOffset;
    // Match the beach's first ellipse so fins stay in open water rather than the dry sand.
    const sandRadiusY = (height - horizonY + 100) * 0.5;
    const relativeX = (x - width * 0.5) / width;
    const shorelineY = height - 50 - sandRadiusY * Math.sqrt(Math.max(0, 1 - relativeX ** 2));
    return { surfaceY, shorelineY };
}

function getSharkSwimBounds(x) {
    const { surfaceY, shorelineY } = getOpenWaterBounds(x);
    const depth = Math.max(0, shorelineY - surfaceY);
    const margin = Math.min(Math.max(sharkFinConfig.shorelineMargin,
        depth * sharkFinConfig.shorelineMarginRatio), depth * sharkFinConfig.maximumMarginRatio);
    const offshoreY = shorelineY - margin;
    // Leave room above the waterline for the fin and below it for its reflection.
    const maximumSize = Math.min(sharkFinConfig.size, offshoreY - surfaceY - 1,
        (margin - 2) / sharkFinConfig.reflectionScale);
    return { surfaceY, offshoreY, maximumSize };
}

function checkWaterClick(mx, my) {
    const water = getOpenWaterBounds(mx);
    return my >= water.surfaceY && my < water.shorelineY
        && water.shorelineY - water.surfaceY > sharkFinConfig.minimumWaterDepth
        && getSharkSwimBounds(mx).maximumSize >= sharkFinConfig.minimumSize;
}

function checkSandClick(mx, my) {
    const horizonY = height * 0.65;
    return my >= horizonY + 20 && my <= height - 10;
}

function getSailboatState() {
    const surfaceY = height * 0.65 - sunsetConfig.horizonOffset;
    const driftX = sin(frameCount * 0.0035) * width * 0.028;
    const boatX = width * 0.74 + driftX;
    const boatY = surfaceY + sailboatAppearance.horizonInset + sin(frameCount * 0.02) * 0.8;

    return {
        x: boatX,
        y: boatY,
        width: sailboatAppearance.width,
        height: sailboatAppearance.height
    };
}

function drawSailboat() {
    const sailboat = getSailboatState();
    const activeSailColor = sailColors[sailColorIndex];
    const activeColors = getActiveSceneColors();

    push();
    translate(sailboat.x, sailboat.y);

    noStroke();
    fill(84, 120, 140, 40);
    ellipse(0, 8, sailboat.width * 1.05, 10);

    fill(activeColors.boatHull[0], activeColors.boatHull[1], activeColors.boatHull[2]);
    beginShape();
    vertex(-sailboat.width * 0.38, 0);
    vertex(sailboat.width * 0.32, 0);
    vertex(sailboat.width * 0.2, sailboat.height * 0.18);
    vertex(-sailboat.width * 0.3, sailboat.height * 0.18);
    endShape(CLOSE);

    stroke(activeColors.boatMast[0], activeColors.boatMast[1], activeColors.boatMast[2]);
    strokeWeight(2.2);
    line(-3, 0, -3, -sailboat.height);

    noStroke();
    fill(activeSailColor[0], activeSailColor[1], activeSailColor[2], 225);
    triangle(
        -3,
        -sailboat.height + 3,
        -3,
        0,
        sailboat.width * 0.24,
        -sailboat.height * 0.55
    );

    pop();
}

function checkSailboatClick(mx, my) {
    const sailboat = getSailboatState();
    const hitWidth = sailboat.width * 0.75;
    const hitHeight = sailboat.height * 1.3;

    return (
        mx >= sailboat.x - hitWidth * 0.5 &&
        mx <= sailboat.x + hitWidth * 0.5 &&
        my >= sailboat.y - hitHeight &&
        my <= sailboat.y + hitHeight * 0.35
    );
}

function createSharkFinPaths() {
    const silhouette = new Path2D();
    silhouette.moveTo(-0.85, 0);
    silhouette.bezierCurveTo(-0.6, -0.1, -0.05, -0.85, 0.34, -0.96);
    silhouette.bezierCurveTo(0.42, -1, 0.46, -0.92, 0.44, -0.79);
    silhouette.bezierCurveTo(0.44, -0.6, 0.27, -0.47, 0.33, -0.28);
    silhouette.bezierCurveTo(0.37, -0.13, 0.52, -0.05, 0.65, 0);
    silhouette.closePath();
    const leadingEdge = new Path2D();
    leadingEdge.moveTo(-0.85, 0);
    leadingEdge.bezierCurveTo(-0.6, -0.1, -0.05, -0.85, 0.34, -0.96);
    leadingEdge.bezierCurveTo(0.42, -1, 0.46, -0.92, 0.44, -0.79);
    return { silhouette, leadingEdge };
}

function createSharkFin(x, y) {
    const water = getSharkSwimBounds(x);
    const size = water.maximumSize;
    if (size < sharkFinConfig.minimumSize) return;
    const waterline = Math.min(water.offshoreY,
        Math.max(water.surfaceY + size + 1, y + sharkFinConfig.waterlineOffset));
    const direction = x < width / 2 ? 1 : -1;
    if (sharkFins.length >= sharkFinConfig.maximumFins) sharkFins.shift();
    sharkFins.push({
        x,
        y: waterline,
        baseY: waterline,
        direction,
        speed: direction * sharkFinConfig.speed,
        size,
        maximumSize: size,
        age: 0,
        phase: random(TWO_PI),
        wakeElapsed: 0
    });
}

function getFinVisibility(fin) {
    const amount = Math.max(0, Math.min(1, fin.age / sharkFinConfig.emergeSeconds,
        (sharkFinConfig.lifetimeSeconds - fin.age) / sharkFinConfig.fadeSeconds));
    return amount * amount * (3 - 2 * amount);
}

function updateAndDrawSharkFins() {
    const elapsedSeconds = Math.min(deltaTime / 1000, 0.05);
    for (let index = sharkFins.length - 1; index >= 0; index--) {
        const fin = sharkFins[index];
        fin.x += fin.speed * elapsedSeconds;
        fin.age += elapsedSeconds;
        const water = getSharkSwimBounds(fin.x);
        fin.size = Math.min(fin.maximumSize, water.maximumSize);
        if (fin.x < -sharkFinConfig.offscreenMargin || fin.x > width + sharkFinConfig.offscreenMargin
            || fin.age >= sharkFinConfig.lifetimeSeconds || fin.size < sharkFinConfig.minimumSize) {
            sharkFins.splice(index, 1);
            continue;
        }
        const bob = sin(fin.age * sharkFinConfig.bobFrequency + fin.phase) * sharkFinConfig.bobAmplitude;
        // Follow the offshore boundary as the shoreline curves beneath the swimming fin.
        fin.y = constrain(fin.baseY + bob, water.surfaceY + fin.size + 1, water.offshoreY);
        drawSharkFin(fin);
        fin.wakeElapsed += elapsedSeconds;
        if (fin.wakeElapsed >= sharkFinConfig.wakeIntervalSeconds) {
            createFinRipples(fin);
            fin.wakeElapsed %= sharkFinConfig.wakeIntervalSeconds;
        }
    }
    updateAndDrawFinRipples(elapsedSeconds);
}

function getFinColor(name, opacity = 1) {
    const day = sharkFinConfig.palette.day[name];
    const night = sharkFinConfig.palette.night[name];
    const blend = getNightBlend();
    return `rgba(${lerp(day[0], night[0], blend)}, ${lerp(day[1], night[1], blend)}, ${lerp(day[2], night[2], blend)}, ${opacity})`;
}

function drawSharkFin(fin) {
    const visibility = getFinVisibility(fin);
    drawingContext.save();
    drawingContext.translate(fin.x, fin.y);
    drawFinReflection(fin, visibility);
    drawFinSilhouette(fin, visibility);
    drawFinWaterline(fin, visibility);
    drawingContext.restore();
}

function drawFinSilhouette(fin, visibility) {
    const context = drawingContext;
    context.save();
    // The reference profile faces left; mirror it so the leading edge faces the swim direction.
    context.scale(-fin.direction * fin.size, fin.size);
    context.globalAlpha *= visibility;
    const shading = context.createLinearGradient(-0.85, -0.2, 0.55, -0.2);
    shading.addColorStop(0, getFinColor('body'));
    shading.addColorStop(0.35, getFinColor('highlight'));
    shading.addColorStop(1, getFinColor('trailing'));
    context.fillStyle = shading;
    context.fill(sharkFinPaths.silhouette);
    context.strokeStyle = getFinColor('highlight', sharkFinConfig.rimOpacity);
    context.lineWidth = sharkFinConfig.rimWidth / fin.size;
    context.stroke(sharkFinPaths.leadingEdge);
    context.restore();
}

function drawFinReflection(fin, visibility) {
    const context = drawingContext;
    const reflectionHeight = fin.size * sharkFinConfig.reflectionScale;
    const bandHeight = reflectionHeight / sharkFinConfig.reflectionBands;
    context.save();
    context.scale(-fin.direction, 1);
    context.fillStyle = getFinColor('body', 0.12 * visibility);
    context.beginPath();
    context.ellipse(0, 1, fin.size * 0.85, fin.size * 0.06, 0, 0, Math.PI * 2);
    context.fill();
    // A few separated strips make a faint reflection without a second solid fin below the water.
    for (let band = 0; band < sharkFinConfig.reflectionBands; band++) {
        context.save();
        context.beginPath();
        context.rect(-fin.size, 1 + band * bandHeight, fin.size * 2, bandHeight * 0.65);
        context.clip();
        context.translate(sin(fin.age * 0.6 + band * 1.4) * 1.1, 0);
        context.scale(fin.size, -fin.size * sharkFinConfig.reflectionScale);
        const fade = 1 - band / sharkFinConfig.reflectionBands;
        context.fillStyle = getFinColor('body', sharkFinConfig.reflectionOpacity * visibility * fade);
        context.fill(sharkFinPaths.silhouette);
        context.restore();
    }
    context.restore();
}

function drawFinWaterline(fin, visibility) {
    const context = drawingContext;
    const foam = getActiveSceneColors().foam;
    context.save();
    context.scale(fin.direction, 1);
    context.strokeStyle = `rgba(${foam.join(',')}, ${0.42 * visibility})`;
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(-fin.size * 0.68, 1.2);
    context.quadraticCurveTo(0, 0.2, fin.size * 0.9, 1);
    context.stroke();
    context.beginPath();
    context.moveTo(fin.size * 0.84, 1.1);
    context.quadraticCurveTo(fin.size * 1.1, -0.7, fin.size * 1.3, 2.2);
    context.stroke();
    context.restore();
}

function updateAndDrawRain() {
    if (rainByCloud.size === 0) return;
    const clouds = getCloudPositions();
    const now = millis();
    const elapsedSeconds = Math.min(deltaTime / 1000, 0.05);
    drawingContext.save();

    for (const [cloudIndex, rain] of rainByCloud) {
        const cloud = clouds[cloudIndex];
        const isRaining = now < rain.endTime;
        if (isRaining) {
            rain.spawnElapsed += elapsedSeconds;
            while (rain.spawnElapsed >= rainAppearance.spawnInterval) {
                spawnRainDroplets(cloud, rain.droplets);
                rain.spawnElapsed -= rainAppearance.spawnInterval;
            }
        }
        for (let i = rain.droplets.length - 1; i >= 0; i--) {
            const droplet = rain.droplets[i];
            droplet.age += elapsedSeconds;
            droplet.y += droplet.speed * elapsedSeconds;
            const sway = reducedMotionPreference.matches ? 0
                : sin(droplet.age * 1.6 + droplet.phase) * rainAppearance.driftVariation;
            droplet.x += (rainAppearance.driftSpeed + sway) * elapsedSeconds;
            if (droplet.y > height) {
                rain.droplets.splice(i, 1);
                continue;
            }
            drawingContext.globalAlpha = droplet.opacity;
            drawingContext.drawImage(rainDropletSprite, droplet.x - droplet.width / 2, droplet.y,
                droplet.width, droplet.length);
        }
        if (!isRaining && rain.droplets.length === 0) rainByCloud.delete(cloudIndex);
    }
    drawingContext.restore();
}

function spawnRainDroplets(cloud, droplets) {
    // Use the drifting cloud's current position and size rather than its original click location.
    for (let i = 0; i < 3 && droplets.length < MAX_RAIN_DROPLETS_PER_CLOUD; i++) {
        droplets.push({
            x: cloud.x + random(-0.6, 0.6) * cloud.size,
            y: cloud.y + cloud.size * 0.3,
            speed: random(rainAppearance.minimumSpeed, rainAppearance.maximumSpeed),
            width: random(3.5, 5.5),
            length: random(12, 20),
            opacity: random(0.65, 1),
            age: 0,
            phase: random(TWO_PI)
        });
    }
}

function createRainDropletSprite() {
    // Paint the soft gradient once; every falling droplet reuses this tiny sprite.
    const sprite = document.createElement('canvas');
    sprite.width = 16;
    sprite.height = 48;
    const context = sprite.getContext('2d');
    const tail = context.createLinearGradient(0, 0, 0, sprite.height);
    tail.addColorStop(0, 'rgba(173, 216, 230, 0)');
    tail.addColorStop(0.55, 'rgba(173, 216, 230, 0.32)');
    tail.addColorStop(0.88, 'rgba(213, 238, 248, 0.6)');
    tail.addColorStop(1, 'rgba(213, 238, 248, 0)');
    context.fillStyle = tail;
    context.beginPath();
    context.moveTo(8, 0);
    context.bezierCurveTo(9, 14, 16, 32, 16, 38);
    context.bezierCurveTo(16, 51, 0, 51, 0, 38);
    context.bezierCurveTo(0, 32, 7, 14, 8, 0);
    context.fill();

    const core = context.createLinearGradient(0, 8, 0, 46);
    core.addColorStop(0, 'rgba(199, 231, 242, 0)');
    core.addColorStop(1, 'rgba(224, 246, 251, 0.85)');
    context.fillStyle = core;
    context.beginPath();
    context.moveTo(8, 8);
    context.bezierCurveTo(9, 22, 12, 35, 12, 40);
    context.bezierCurveTo(12, 46, 4, 46, 4, 40);
    context.bezierCurveTo(4, 35, 7, 22, 8, 8);
    context.fill();
    return sprite;
}

function getSunsetBlend() {
    return Math.max(0, 1 - Math.abs(timeDialState.scenePosition - 1));
}

function getSunState() {
    const dayProgress = Math.min(1, timeDialState.scenePosition);
    const descent = dayProgress * dayProgress * (3 - 2 * dayProgress);
    const horizonY = height * 0.65 - sunsetConfig.horizonOffset;
    return {
        x: lerp(120, width * sunsetConfig.sunXRatio, descent),
        y: lerp(120, horizonY - sunsetConfig.sunHeightAboveHorizon, descent)
            + getNightBlend() * sunsetConfig.sunSinkDistance,
        size: lerp(80, sunsetConfig.sunSize, descent),
        rayOpacity: (1 - dayProgress) ** 2,
        horizonY
    };
}

function drawSun() {
    const sun = getSunState();
    const nightBlend = getNightBlend();
    const activeColors = getActiveSceneColors();
    drawSunsetGlow(sun);

    push();
    translate(sun.x, sun.y);
    noStroke();
    if (nightBlend < 1) {
        // The waves render afterward, naturally hiding the descending sun at the horizon.
        fill(activeColors.sunBody[0], activeColors.sunBody[1], activeColors.sunBody[2], 255 * (1 - nightBlend));
        circle(0, 0, sun.size);
        if (sun.rayOpacity > 0.001) {
            rotate(frameCount * 0.01);
            stroke(activeColors.sunRays[0], activeColors.sunRays[1], activeColors.sunRays[2], 200 * sun.rayOpacity);
            strokeWeight(4);
            for (let ray = 0; ray < 16; ray++) {
                const angle = TWO_PI * ray / 16;
                line(cos(angle) * (sun.size / 2 + 10), sin(angle) * (sun.size / 2 + 10),
                    cos(angle) * (sun.size / 2 + 40), sin(angle) * (sun.size / 2 + 40));
            }
        }
    }
    pop();

    if (nightBlend > 0) drawMoon(nightBlend);
}

function drawSunsetGlow(sun) {
    const strength = getSunsetBlend();
    if (strength < 0.001) return;
    const radius = Math.min(width * sunsetConfig.glowRadiusRatio, height * 0.48);
    const glow = drawingContext.createRadialGradient(sun.x, sun.y, sun.size * 0.25,
        sun.x, sun.y, Math.max(radius, sun.size));
    glow.addColorStop(0, `rgba(255, 217, 156, ${0.48 * strength})`);
    glow.addColorStop(0.35, `rgba(255, 180, 133, ${0.18 * strength})`);
    glow.addColorStop(1, 'rgba(255, 180, 133, 0)');
    drawingContext.save();
    drawingContext.fillStyle = glow;
    drawingContext.fillRect(0, 0, width, height * 0.65);
    drawingContext.restore();
}

function createMoonCrescentPath() {
    const { radius, innerArcRadius, innerArcOffset } = moonConfig;
    const tipX = (radius ** 2 - innerArcRadius ** 2 + innerArcOffset ** 2) / (2 * innerArcOffset);
    const tipY = Math.sqrt(radius ** 2 - tipX ** 2);
    const outerAngle = Math.atan2(tipY, tipX);
    const innerAngle = Math.atan2(tipY, tipX - innerArcOffset);
    const crescent = new Path2D();
    // Join the arcs at their intersections, leaving the rest of the sky untouched.
    crescent.arc(0, 0, radius, -outerAngle, outerAngle, true);
    crescent.arc(innerArcOffset, 0, innerArcRadius, innerAngle, -innerAngle, false);
    crescent.closePath();
    return crescent;
}

function drawMoon(opacity) {
    drawingContext.save();
    drawingContext.translate(moonConfig.x, moonConfig.y);
    drawingContext.globalAlpha *= opacity;
    drawingContext.fillStyle = `rgb(${colorPalette.moon.join(',')})`;
    drawingContext.shadowColor = `rgba(${colorPalette.moonGlow.join(',')}, ${moonConfig.glowOpacity})`;
    drawingContext.shadowBlur = moonConfig.glowBlur;
    drawingContext.fill(moonCrescentPath);
    drawingContext.restore();
}

function drawSunsetReflection() {
    const strength = getSunsetBlend();
    if (strength < 0.001) return;
    const sun = getSunState();
    const reflectionReach = height * sunsetConfig.reflectionReachRatio;
    const time = reducedMotionPreference.matches ? 0 : millis() * 0.00035;
    push();
    noStroke();
    // A fixed number of broken glints suggests small waves without spawning particles.
    for (let band = 0; band < sunsetConfig.reflectionBands; band++) {
        const distance = band / (sunsetConfig.reflectionBands - 1);
        const shimmer = 0.65 + 0.35 * sin(band * 2.4 + time);
        const breadth = lerp(sun.size * 0.35, width * sunsetConfig.reflectionWidthRatio, distance);
        const drift = sin(band * 1.8 + time) * breadth * 0.16;
        const y = sun.horizonY + 3 + distance * reflectionReach;
        fill(255, 213, 155, strength * (1 - distance) * shimmer * sunsetConfig.reflectionOpacity);
        ellipse(sun.x + drift, y, breadth * shimmer, lerp(1.5, 3.5, distance));
    }
    pop();
}

function checkSunClick(mx, my) {
    const sun = getSunState();
    const clickedSun = getNightBlend() < 0.85
        && dist(mx, my, sun.x, sun.y) < sun.size / 2 + 20;
    const clickedMoon = getNightBlend() > 0.15 && dist(mx, my, moonConfig.x, moonConfig.y) < 53;
    return clickedSun || clickedMoon;
}

function drawWaves() {
    const horizonY = height * 0.65;
    const time = reducedMotionPreference.matches ? 0 : millis() / 1000;
    const activeColors = getActiveSceneColors();
    const waterLight = activeColors.waterLight;
    const waterMid = activeColors.waterMid;
    const waterDark = activeColors.waterDark;

    // The distant ocean starts at one level horizon; curved waves belong closer to shore.
    const surfaceY = horizonY - sunsetConfig.horizonOffset;
    const oceanGradient = drawingContext.createLinearGradient(0, surfaceY, 0, horizonY + 100);
    oceanGradient.addColorStop(0, `rgb(${waterDark.join(',')})`);
    oceanGradient.addColorStop(0.55, `rgb(${waterMid.join(',')})`);
    oceanGradient.addColorStop(1, `rgb(${waterLight.join(',')})`);
    drawingContext.save();
    drawingContext.fillStyle = oceanGradient;
    drawingContext.fillRect(0, surfaceY, width, height - surfaceY);
    drawingContext.restore();

    // Spread the swells through the exposed ocean, widening them toward the shore.
    const waterDepth = getOpenWaterBounds(0).shorelineY - surfaceY;
    if (waterDepth <= 0) return;
    const { ribbonCount, ribbonOpacity, waveSpeed } = waterAtmosphereConfig;
    for (let i = 0; i < ribbonCount; i++) {
        const depth = (i + 1) / (ribbonCount + 1);
        const centerY = surfaceY + waterDepth * depth;
        const amplitude = min(lerp(1.5, 7, depth), waterDepth * 0.08);
        const halfWidth = min(lerp(2, 12, depth), waterDepth * 0.1);
        const phase = time * waveSpeed * (1 + i * 0.15) + i * 1.7;
        const isLight = i % 2 === 0;
        drawLiquidRibbon(centerY, halfWidth, amplitude, phase,
            isLight ? activeColors.foam : waterDark, ribbonOpacity * (isLight ? 1 : 0.55));
    }
}

function drawLiquidRibbon(centerY, halfWidth, amplitude, phase, color, opacity) {
    const { ribbonSpacing, ribbonFeather } = waterAtmosphereConfig;
    const leftX = -ribbonSpacing;
    const rightX = Math.ceil(width / ribbonSpacing) * ribbonSpacing + ribbonSpacing;

    // Wider transparent layers soften the moving contour without a per-frame blur filter.
    drawingContext.save();
    for (let layer = 0; layer < ribbonFeather.length; layer++) {
        const ribbonPath = new Path2D();
        const featherWidth = halfWidth * ribbonFeather[layer];
        for (let x = leftX; x <= rightX; x += ribbonSpacing) {
            const y = getLiquidRibbonEdge(x, centerY, featherWidth, amplitude, phase, -1);
            if (x === leftX) ribbonPath.moveTo(x, y);
            else ribbonPath.lineTo(x, y);
        }
        for (let x = rightX; x >= leftX; x -= ribbonSpacing) {
            ribbonPath.lineTo(x, getLiquidRibbonEdge(x, centerY, featherWidth, amplitude, phase, 1));
        }
        ribbonPath.closePath();
        const layerOpacity = opacity * (layer + 1) / ribbonFeather.length;
        drawingContext.fillStyle = `rgba(${color.join(',')}, ${layerOpacity})`;
        drawingContext.fill(ribbonPath);
    }
    drawingContext.restore();
}

function getLiquidRibbonEdge(x, centerY, halfWidth, amplitude, phase, side) {
    const swell = sin(x * 0.009 + phase);
    const undertow = sin(x * 0.021 - phase * 0.6 + 1.7);
    const ripple = swell + undertow * waterAtmosphereConfig.secondaryWaveStrength;
    // Vary the width as well as the position so the water stretches and contracts like paint.
    const stretch = 0.85 + 0.25 * sin(x * 0.008 - phase * 0.5 + 2);
    return centerY + amplitude * ripple + side * halfWidth * stretch;
}

function drawHorizonHaze() {
    const surfaceY = height * 0.65 - sunsetConfig.horizonOffset;
    const hazeHalfHeight = height * waterAtmosphereConfig.hazeHeightRatio;
    const { horizon } = getActiveSceneColors();
    const haze = drawingContext.createLinearGradient(0, surfaceY - hazeHalfHeight,
        0, surfaceY + hazeHalfHeight);

    // Borrow the sky's current tint so the distant water shares its light at every mood.
    haze.addColorStop(0, `rgba(${horizon.join(',')}, 0)`);
    haze.addColorStop(0.5, `rgba(${horizon.join(',')}, ${waterAtmosphereConfig.hazeOpacity})`);
    haze.addColorStop(1, `rgba(${horizon.join(',')}, 0)`);
    drawingContext.save();
    drawingContext.fillStyle = haze;
    drawingContext.fillRect(0, surfaceY - hazeHalfHeight, width, hazeHalfHeight * 2);
    drawingContext.restore();
}

function drawWaterHighlights() {
    const time = reducedMotionPreference.matches ? 0 : millis() * 0.0003;
    const { foam } = getActiveSceneColors();
    const { highlightCount, highlightOpacity, highlightDrift } = waterAtmosphereConfig;

    noStroke();
    for (let i = 0; i < highlightCount; i++) {
        // Fixed, evenly scattered glints give the water depth without spawning particles.
        const depth = lerp(0.16, 0.84, (i + 0.5) / highlightCount);
        const phase = i * 2.4;
        const across = ((i + 0.5) * 0.61803398875) % 1;
        const x = width * across + sin(time + phase) * highlightDrift;
        const { surfaceY, shorelineY } = getOpenWaterBounds(x);
        // Short viewports can leave no exposed water at this position.
        if (shorelineY <= surfaceY) continue;
        const y = lerp(surfaceY, shorelineY, depth);
        const shimmer = 0.65 + 0.35 * sin(time + phase);
        const length = lerp(5, min(42, width * 0.055), depth);

        fill(foam[0], foam[1], foam[2], highlightOpacity * shimmer);
        ellipse(x, y, length * shimmer, lerp(0.7, 1.8, depth));
    }
}

function drawSand() {
    const horizonY = height * 0.65;
    const activeColors = getActiveSceneColors();
    const sandHeight = height - horizonY + 100;
    const { sandTop, sandBottom } = activeColors;
    const feather = tideAppearance.shorelineFeather;

    noStroke();

    // Keep the same beach outline while letting the edge blend into the water behind it.
    fill(sandTop[0], sandTop[1], sandTop[2], 70);
    ellipse(width * 0.5, height - 50, width * 2, sandHeight);
    fill(sandTop[0], sandTop[1], sandTop[2], 150);
    ellipse(width * 0.5, height - 50, width * 2, sandHeight - feather);
    fill(sandTop[0], sandTop[1], sandTop[2]);
    ellipse(width * 0.5, height - 50, width * 2, sandHeight - feather * 2);

    fill(sandBottom[0], sandBottom[1], sandBottom[2]);
    ellipse(width * 0.5, height - 30, width * 1.8, height - horizonY + 80);
}

function updateAndDrawTideWash() {
    const horizonY = height * 0.65;
    const shorelineY = horizonY + 34;
    const activeTideCycleDuration = isNightMode() ? TIDE_CYCLE_DURATION * 1.4 : TIDE_CYCLE_DURATION;
    const tideProgress = (millis() % activeTideCycleDuration) / activeTideCycleDuration;
    const tideReach = getTideReach(tideProgress);
    const washFrontY = shorelineY + tideReach;
    const activeColors = getActiveSceneColors();
    softenSandMarksForTideWash(washFrontY);

    const time = reducedMotionPreference.matches ? 0 : millis() / 1000;
    const phase = time * tideAppearance.foamSpeed;
    drawTideTint(shorelineY + tideReach * 0.58, width * 1.8, tideReach * 1.35 + 28,
        activeColors.wetSand, 0.43);
    drawTideTint(shorelineY + tideReach * 0.48 + sin(phase) * 3,
        width * 1.55, tideReach * 1.1 + 34, activeColors.waterMid, 0.61);
    drawTideTint(shorelineY + tideReach * 0.35 + sin(phase * 1.2) * 2,
        width * 1.42, tideReach * 0.82 + 22, activeColors.waterLight, 0.67);

    drawLiquidRibbon(washFrontY - 16, tideAppearance.foamHalfWidth * 0.65, 3,
        phase + 1.4, activeColors.foam, tideAppearance.trailingFoamOpacity);
    drawLiquidRibbon(washFrontY - 5, tideAppearance.foamHalfWidth, 5,
        phase, activeColors.foam, tideAppearance.foamOpacity);
}

function drawTideTint(centerY, tintWidth, tintHeight, color, opacity) {
    const top = centerY - tintHeight / 2;
    const bottom = centerY + tintHeight / 2;
    const gradient = drawingContext.createLinearGradient(0, top, 0, bottom);
    const transparent = `rgba(${color.join(',')}, 0)`;
    // Let the wash soak into the sand instead of ending in a solid color boundary.
    gradient.addColorStop(0, transparent);
    gradient.addColorStop(0.3, `rgba(${color.join(',')}, ${opacity})`);
    gradient.addColorStop(0.65, `rgba(${color.join(',')}, ${opacity * 0.75})`);
    gradient.addColorStop(1, transparent);
    drawingContext.save();
    drawingContext.fillStyle = gradient;
    drawingContext.beginPath();
    drawingContext.ellipse(width * 0.5, centerY, tintWidth / 2, tintHeight / 2, 0, 0, TWO_PI);
    drawingContext.fill();
    drawingContext.restore();
}

function getTideReach(tideProgress) {
    const maximumReach = height * 0.15;

    if (tideProgress < TIDE_ADVANCE_PORTION) {
        return easeInOutSine(tideProgress / TIDE_ADVANCE_PORTION) * maximumReach;
    }

    if (tideProgress < TIDE_ADVANCE_PORTION + TIDE_PEAK_PORTION) {
        return maximumReach;
    }

    const retreatProgress = (tideProgress - TIDE_ADVANCE_PORTION - TIDE_PEAK_PORTION) / (1 - TIDE_ADVANCE_PORTION - TIDE_PEAK_PORTION);
    return (1 - easeInOutSine(retreatProgress)) * maximumReach;
}

function easeInOutSine(value) {
    return -(cos(PI * value) - 1) / 2;
}

function drawSandTexture() {
    const horizonY = height * 0.65;
    const sandStartY = horizonY + 30;
    const activeColors = getActiveSceneColors();
    
    noStroke();
    
    for (let grain of sandGrains) {
        if (grain.y >= sandStartY && grain.y <= height) {
            const r = constrain(activeColors.sandTop[0] + grain.brightness, activeColors.sandTop[0] - 20, activeColors.sandTop[0] + 20);
            const g = constrain(activeColors.sandTop[1] + grain.brightness, activeColors.sandTop[1] - 20, activeColors.sandTop[1] + 20);
            const b = constrain(activeColors.sandTop[2] + grain.brightness, activeColors.sandTop[2] - 20, activeColors.sandTop[2] + 20);
            
            fill(r, g, b, grain.opacity);
            circle(grain.x, grain.y, grain.size);
        }
    }
    
    for (let i = 0; i < 50; i++) {
        const x = random(width);
        const y = random(sandStartY, height - 10);
        const size = random(0.5, 2);
        const brightness = random(-10, 10);
        
        const r = constrain(activeColors.sandTop[0] + brightness, activeColors.sandTop[0] - 14, activeColors.sandTop[0] + 14);
        const g = constrain(activeColors.sandTop[1] + brightness, activeColors.sandTop[1] - 14, activeColors.sandTop[1] + 14);
        const b = constrain(activeColors.sandTop[2] + brightness, activeColors.sandTop[2] - 14, activeColors.sandTop[2] + 14);
        
        fill(r, g, b, random(80, 150));
        circle(x, y, size);
    }
}

function updateAndDrawSandMarks() {
    const sandColor = getActiveSceneColors().sandBottom;
    // Keep each groove darker than the sand while its individual tint and fade remain intact.
    const redShift = sandColor[0] - colorPalette.sandBottom[0];
    const greenShift = sandColor[1] - colorPalette.sandBottom[1];
    const blueShift = sandColor[2] - colorPalette.sandBottom[2];

    for (let i = sandMarks.length - 1; i >= 0; i--) {
        const sandMark = sandMarks[i];
        sandMark.opacity -= sandMark.fadeSpeed;

        if (sandMark.opacity <= 0) {
            sandMarks.splice(i, 1);
            continue;
        }

        stroke(sandMark.red + redShift, sandMark.green + greenShift,
            sandMark.blue + blueShift, sandMark.opacity);
        strokeWeight(sandMark.width);
        strokeCap(ROUND);
        line(sandMark.x1, sandMark.y1, sandMark.x2, sandMark.y2);

        stroke(255, 244, 228, sandMark.opacity * 0.18);
        strokeWeight(max(1, sandMark.width * 0.32));
        line(
            sandMark.x1,
            sandMark.y1 - sandMark.highlightOffset,
            sandMark.x2,
            sandMark.y2 - sandMark.highlightOffset
        );
    }
}

function softenSandMarksForTideWash(washFrontY) {
    for (let i = sandMarks.length - 1; i >= 0; i--) {
        const sandMark = sandMarks[i];
        const markDepth = max(sandMark.y1, sandMark.y2);

        if (markDepth < washFrontY - 6) {
            sandMark.opacity -= sandMark.fadeSpeed * 4.5;
        } else if (markDepth < washFrontY + 20) {
            sandMark.opacity -= sandMark.fadeSpeed * 1.2;
        }
    }
}

function updateAndDrawParticles() {
    // Fade with the evening sky; the first three dial scenes have no drifting specks.
    const particleOpacityScale = getNightBlend() * 1.75;
    if (particleOpacityScale <= 0) return;

    for (let particle of particles) {
        particle.y += particle.speed;
        
        if (particle.y > height * 0.6) {
            particle.y = -10;
            particle.x = random(width);
        }
        
        fill(colorPalette.particle[0], colorPalette.particle[1], colorPalette.particle[2], particle.opacity * particleOpacityScale);
        noStroke();
        circle(particle.x, particle.y, particle.size);
    }
}

function createFinRipples(fin) {
    if (finRipples.length >= sharkFinConfig.maximumWakeRipples) finRipples.shift();
    finRipples.push({
        x: fin.x - fin.direction * fin.size * 0.55,
        y: fin.y + 2,
        direction: fin.direction,
        width: random(18, 26),
        height: random(3, 5),
        age: 0,
        opacity: random(65, 85) * getFinVisibility(fin)
    });
}

function updateAndDrawFinRipples(elapsedSeconds) {
    const foam = getActiveSceneColors().foam;
    for (let index = finRipples.length - 1; index >= 0; index--) {
        const ripple = finRipples[index];
        ripple.age += elapsedSeconds;
        ripple.x -= ripple.direction * sharkFinConfig.wakeDrift * elapsedSeconds;
        ripple.y += elapsedSeconds * 0.7;
        ripple.width += sharkFinConfig.wakeSpread * elapsedSeconds;
        ripple.opacity -= sharkFinConfig.wakeFade * elapsedSeconds;
        const wakeEndX = ripple.x - ripple.direction * ripple.width * 0.7;
        const shallowestX = constrain(width / 2, Math.min(ripple.x, wakeEndX), Math.max(ripple.x, wakeEndX));
        const water = getSharkSwimBounds(shallowestX);
        if (ripple.opacity <= 0 || ripple.age >= sharkFinConfig.wakeLifetimeSeconds
            || water.offshoreY - water.surfaceY < ripple.height * 2) {
            finRipples.splice(index, 1);
            continue;
        }
        ripple.y = constrain(ripple.y, water.surfaceY + ripple.height, water.offshoreY - ripple.height);
        push();
        translate(ripple.x, ripple.y);
        scale(-ripple.direction, 1);
        noFill();
        stroke(foam[0], foam[1], foam[2], ripple.opacity);
        strokeWeight(1);
        for (const side of [-1, 1]) {
            beginShape();
            vertex(0, 0);
            quadraticVertex(ripple.width * 0.3, side * ripple.height * 0.4,
                ripple.width * 0.7, side * ripple.height * 0.7);
            endShape();
        }
        pop();
    }
}

function updateAndDrawRipples() {
    for (let i = ripples.length - 1; i >= 0; i--) {
        const ripple = ripples[i];
        ripple.radius += ripple.growthSpeed;
        ripple.opacity -= ripple.fadeSpeed;
        
        if (ripple.opacity <= 0) {
            ripples.splice(i, 1);
            continue;
        }
        
        noFill();
        stroke(255, 255, 255, ripple.opacity);
        strokeWeight(1.5);
        arc(ripple.x, ripple.y, ripple.radius, ripple.radius, 0, PI);
    }
}

function createSandMark(startX, startY, endX, endY) {
    if (!checkSandClick(endX, endY)) {
        return;
    }

    if (sandMarks.length >= MAX_SAND_MARKS) {
        sandMarks.shift();
    }

    sandMarks.push({
        x1: startX,
        y1: startY,
        x2: endX,
        y2: endY,
        width: random(5, 8),
        opacity: random(42, 60),
        fadeSpeed: random(0.08, 0.14),
        red: random(176, 188),
        green: random(162, 174),
        blue: random(145, 156),
        highlightOffset: random(1.5, 2.5)
    });
}

function mousePressed(event) {
    if (event?.target?.closest('.time-dial') || (event && event.button !== 0)) return;
    if (cloudGesture.pointerId !== null) return;
    const clickedSailboat = checkSailboatClick(mouseX, mouseY);
    const clickedSun = checkSunClick(mouseX, mouseY);
    const clickedNightStar = checkNightStarClick(mouseX, mouseY);
    const clickedCloud = checkCloudClick(mouseX, mouseY);
    const clickedWater = checkWaterClick(mouseX, mouseY);
    const clickedSand = checkSandClick(mouseX, mouseY);
    
    if (clickedSailboat) {
        sailColorIndex = (sailColorIndex + 1) % sailColors.length;
    } else if (clickedSun) {
        cycleSceneMode();
    } else if (clickedNightStar) {
        createShootingStar(clickedNightStar);
    } else if (clickedCloud) {
        return;
    } else if (clickedWater) {
        createSharkFin(mouseX, mouseY);
    } else if (clickedSand) {
        isDragging = true;
        lastMouseX = mouseX;
        lastMouseY = mouseY;
    } else {
        isDragging = true;
        lastMouseX = mouseX;
        lastMouseY = mouseY;
        createRipple(mouseX, mouseY);
    }
}

function mouseDragged() {
    if (isDragging) {
        const distance = dist(mouseX, mouseY, lastMouseX, lastMouseY);
        if (distance > 8) {
            if (checkSandClick(mouseX, mouseY) && checkSandClick(lastMouseX, lastMouseY)) {
                createSandMark(lastMouseX, lastMouseY, mouseX, mouseY);
            } else {
                createRipple(mouseX, mouseY);
            }
            lastMouseX = mouseX;
            lastMouseY = mouseY;
        }
    }
}

function mouseReleased() {
    isDragging = false;
}

function touchStarted(event) {
    if (event?.target?.closest('.time-dial')) return true;
    if (cloudGesture.pointerId !== null) return false;
    const clickedSailboat = checkSailboatClick(mouseX, mouseY);
    const clickedSun = checkSunClick(mouseX, mouseY);
    const clickedNightStar = checkNightStarClick(mouseX, mouseY);
    const clickedCloud = checkCloudClick(mouseX, mouseY);
    const clickedWater = checkWaterClick(mouseX, mouseY);
    const clickedSand = checkSandClick(mouseX, mouseY);
    
    if (clickedSailboat) {
        sailColorIndex = (sailColorIndex + 1) % sailColors.length;
    } else if (clickedSun) {
        cycleSceneMode();
    } else if (clickedNightStar) {
        createShootingStar(clickedNightStar);
    } else if (clickedCloud) {
        return false;
    } else if (clickedWater) {
        createSharkFin(mouseX, mouseY);
    } else if (clickedSand) {
        isDragging = true;
        lastMouseX = mouseX;
        lastMouseY = mouseY;
    } else {
        isDragging = true;
        lastMouseX = mouseX;
        lastMouseY = mouseY;
        createRipple(mouseX, mouseY);
    }
    return false;
}

function touchMoved(event) {
    if (event?.target?.closest('.time-dial')) return true;
    if (cloudGesture.pointerId !== null) return false;
    if (isDragging) {
        const distance = dist(mouseX, mouseY, lastMouseX, lastMouseY);
        if (distance > 8) {
            if (checkSandClick(mouseX, mouseY) && checkSandClick(lastMouseX, lastMouseY)) {
                createSandMark(lastMouseX, lastMouseY, mouseX, mouseY);
            } else {
                createRipple(mouseX, mouseY);
            }
            lastMouseX = mouseX;
            lastMouseY = mouseY;
        }
    }
    return false;
}

function touchEnded(event) {
    if (event?.target?.closest('.time-dial')) return true;
    if (cloudGesture.ignoreTouchEnd) {
        cloudGesture.ignoreTouchEnd = false;
        isDragging = false;
        return true;
    }
    isDragging = false;
    return false;
}

function createRipple(x, y) {
    ripples.push({
        x: x,
        y: y,
        radius: 8,
        growthSpeed: 1.2,
        opacity: 120,
        fadeSpeed: 1.5
    });
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
    initializeNightStars();
    
    const horizonY = height * 0.65;
    const sandStartY = horizonY + 30;
    sandGrains = [];
    
    for (let i = 0; i < 200; i++) {
        sandGrains.push({
            x: random(width),
            y: random(sandStartY, height),
            size: random(1, 3),
            brightness: random(-15, 15),
            opacity: random(100, 200)
        });
    }

    sandMarks = sandMarks.filter((sandMark) => (
        sandMark.x1 <= width &&
        sandMark.x2 <= width &&
        sandMark.y1 <= height &&
        sandMark.y2 <= height
    ));
}
