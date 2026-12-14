
const audio = document.getElementById("audio");
const trackTitle = document.getElementById("track-title");
const progress = document.getElementById("progress");
const currentTime = document.getElementById("current-time");
const duration = document.getElementById("duration");

const playBtn = document.getElementById("play-btn");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const shuffleBtn = document.getElementById("shuffle-btn");
const repeatBtn = document.getElementById("repeat-btn");
const songList = document.getElementById("song-list");

let tracks = [];
let currentTrack = 0;
let shuffle = false;
let repeat = false;

//please work

function renderSongMenu() {
    songList.replaceChildren();

    tracks.forEach((track, index) => {
        const item = document.createElement("li");
        const button = document.createElement("button");

        button.type = "button";
        button.className = "song-button";
        button.textContent = track.title;

        button.addEventListener("click", () => {
            loadTrack(index);
            playTrack();
        });

        item.appendChild(button);
        songList.appendChild(item);
    });
}

function updateSongMenu() {
    const buttons = songList.querySelectorAll(".song-button");

    buttons.forEach((button, index) => {
        if (index === currentTrack) {
            button.setAttribute("aria-current", "true");
        } else {
            button.removeAttribute("aria-current");
        }
    });
}

async function initialize() {
    try {
        const response = await fetch("tracks.json");

        if (!response.ok) {
            throw new Error("Could not load playlist");
        }

        tracks = await response.json();

        if (tracks.length === 0) {
            trackTitle.textContent = "No songs available";
            return;
        }

        renderSongMenu();
        loadTrack(currentTrack);
    } catch (error) {
        console.error(error);
        trackTitle.textContent = "Playlist unavailable";
    }
}


function loadTrack(index) {
    currentTrack = index;

    const track = tracks[index];

    audio.src = track.src;
    audio.preload = "metadata";
    trackTitle.textContent = track.title;
    updateSongMenu();

    progress.value = 0;
    currentTime.textContent = "0:00";
    duration.textContent = "0:00";

    audio.load();
}


async function playTrack() {
    try {
        await audio.play();
    } catch (error) {
        console.error("Playback failed:", error);
    }
}

function togglePlayback() {
    if (!tracks.length) return;

    if (audio.paused) {
        playTrack();
    } else {
        audio.pause();
    }
}

audio.addEventListener("play", () => {
    playBtn.textContent = "⏸";
    playBtn.setAttribute("aria-label", "Pause");
});

audio.addEventListener("pause", () => {
    playBtn.textContent = "▶";
    playBtn.setAttribute("aria-label", "Play");
});


function nextTrack() {
    if (!tracks.length) return;

    if (shuffle && tracks.length > 1) {
        let next;

        do {
            next = Math.floor(Math.random() * tracks.length);
        } while (next === currentTrack);

        currentTrack = next;
    } else {
        currentTrack = (currentTrack + 1) % tracks.length;
    }

    loadTrack(currentTrack);
    playTrack();
}


function previousTrack() {
    if (!tracks.length) return;

    if (audio.currentTime > 3) {
        audio.currentTime = 0;
        return;
    }

    currentTrack =
        (currentTrack - 1 + tracks.length) % tracks.length;

    loadTrack(currentTrack);
    playTrack();
}


shuffleBtn.addEventListener("click", () => {
    shuffle = !shuffle;

    shuffleBtn.classList.toggle("active", shuffle);
    shuffleBtn.setAttribute("aria-pressed", shuffle);
});

// Code for repeating the current song

repeatBtn.addEventListener("click", () => {
    repeat = !repeat;
    audio.loop = repeat;

    repeatBtn.classList.toggle("active", repeat);
    repeatBtn.setAttribute("aria-pressed", repeat);
});

// Formating playback time

function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "0:00";

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

// Update progress

audio.addEventListener("loadedmetadata", () => {
    duration.textContent = formatTime(audio.duration);
});

audio.addEventListener("timeupdate", () => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) {
        return;
    }

    progress.value =
        (audio.currentTime / audio.duration) * 100;

    currentTime.textContent = formatTime(audio.currentTime);
});

progress.addEventListener("input", () => {
    if (!Number.isFinite(audio.duration)) return;

    audio.currentTime =
        (progress.value / 100) * audio.duration;
});

// Automatically advance to the next

audio.addEventListener("ended", nextTrack);


playBtn.addEventListener("click", togglePlayback);
nextBtn.addEventListener("click", nextTrack);
prevBtn.addEventListener("click", previousTrack);


initialize();
