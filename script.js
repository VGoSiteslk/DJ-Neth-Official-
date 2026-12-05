

/* =====================================================
   DJ NetH - Main JavaScript
   Remix - Lights - Sounds
   Owner: DJ NetH
===================================================== */

"use strict";

// Website Configuration
const CONFIG = {
    owner: "DJ NetH",
    whatsapp: "94765495574",
    email: "deejneth@gmail.com",
    group: "https://chat.whatsapp.com/DlmB5A4SMNpK8CjT95EEz2?s=cl&p=a&iam=2"
};

// DOM Helper
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);


// =====================================================
// 1. PAGE LOADER
// =====================================================

window.addEventListener("load", () => {
    const loader = $("#loader");

    if (loader) {
        setTimeout(() => {
            loader.classList.add("hidden");
        }, 400);
    }
});


// =====================================================
// 2. MOBILE NAVIGATION
// =====================================================

const menuToggle = $("#menuToggle");
const navMenu = $("#navMenu");

if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
        navMenu.classList.toggle("show");

        const isOpen = navMenu.classList.contains("show");

        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.innerHTML = isOpen ? "✕" : "☰";
    });

    $$("#navMenu a").forEach(link => {
        link.addEventListener("click", () => {
            navMenu.classList.remove("show");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.innerHTML = "☰";
        });
    });
}


// =====================================================
// 3. WHATSAPP LINKS
// =====================================================

$$("[data-whatsapp]").forEach(button => {
    button.addEventListener("click", () => {
        const message = button.dataset.whatsapp || "Hello DJ NetH!";
        const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message)}`;

        window.open(url, "_blank", "noopener,noreferrer");
    });
});


// =====================================================
// 4. SONG REQUEST FORM
// =====================================================

const songRequestForm = $("#songRequestForm");

if (songRequestForm) {
    songRequestForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const formData = new FormData(songRequestForm);

        const name = formData.get("name") || "Not provided";
        const song = formData.get("song") || "Not provided";
        const artist = formData.get("artist") || "Not provided";
        const message = formData.get("message") || "";

        const whatsappMessage =
`🎵 DJ NetH - SONG REQUEST

👤 Name: ${name}
🎶 Song: ${song}
🎤 Artist: ${artist}
💬 Message: ${message}

Thank you!`;

        const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(whatsappMessage)}`;

        window.open(url, "_blank", "noopener,noreferrer");
    });
}


// =====================================================
// 5. MUSIC PLAYER
// =====================================================

const audioPlayer = new Audio();

let playlist = [];
let currentSongIndex = 0;
let isShuffle = false;
let repeatMode = "off";

const player = {
    play: $("#miniPlay"),
    previous: $("#miniPrevious"),
    next: $("#miniNext"),
    title: $("#miniTitle"),
    artist: $("#miniArtist"),
    cover: $("#miniCover"),
    progress: $("#miniProgress"),
    currentTime: $("#miniCurrentTime"),
    duration: $("#miniDuration"),
    volume: $("#miniVolume"),
    shuffle: $("#miniShuffle"),
    repeat: $("#miniRepeat"),
    container: $(".sticky-player")
};


// Load songs into player
function setPlaylist(songs) {
    if (!Array.isArray(songs)) return;

    playlist = songs.filter(song =>
        song &&
        typeof song.file === "string" &&
        song.file.trim() !== ""
    );

    currentSongIndex = 0;

    if (playlist.length > 0) {
        loadSong(0);
    }
}


// Load selected song
function loadSong(index) {
    if (!playlist.length) return;

    currentSongIndex =
        (index + playlist.length) % playlist.length;

    const song = playlist[currentSongIndex];

    audioPlayer.src = song.file;
    audioPlayer.load();

    if (player.title) {
        player.title.textContent = song.title || "Unknown Song";
    }

    if (player.artist) {
        player.artist.textContent = song.artist || CONFIG.owner;
    }

    if (player.cover && song.cover) {
        player.cover.src = song.cover;
    }

    if (player.container) {
        player.container.classList.add("active");
    }
}


// Play song
async function playSong(index) {
    if (!playlist.length) {
        alert("No songs available yet!");
        return;
    }

    if (typeof index === "number") {
        loadSong(index);
    }

    try {
        await audioPlayer.play();

        if (player.play) {
            player.play.textContent = "❚❚";
        }
    } catch (error) {
        console.error("Playback error:", error);
    }
}


// Pause song
function pauseSong() {
    audioPlayer.pause();

    if (player.play) {
        player.play.textContent = "▶";
    }
}


// Play / Pause button
if (player.play) {
    player.play.addEventListener("click", () => {
        if (audioPlayer.paused) {
            if (!audioPlayer.src && playlist.length) {
                playSong(currentSongIndex);
            } else {
                playSong();
            }
        } else {
            pauseSong();
        }
    });
}


// Previous song
function previousSong() {
    if (!playlist.length) return;

    if (audioPlayer.currentTime > 3) {
        audioPlayer.currentTime = 0;
        return;
    }

    const index =
        (currentSongIndex - 1 + playlist.length) % playlist.length;

    playSong(index);
}


// Next song
function nextSong() {
    if (!playlist.length) return;

    if (isShuffle && playlist.length > 1) {
        let nextIndex;

        do {
            nextIndex = Math.floor(Math.random() * playlist.length);
        } while (nextIndex === currentSongIndex);

        playSong(nextIndex);
    } else {
        playSong((currentSongIndex + 1) % playlist.length);
    }
}


if (player.previous) {
    player.previous.addEventListener("click", previousSong);
}

if (player.next) {
    player.next.addEventListener("click", nextSong);
}


// Audio ended
audioPlayer.addEventListener("ended", () => {
    if (repeatMode === "one") {
        audioPlayer.currentTime = 0;
        playSong();
    } else if (currentSongIndex < playlist.length - 1) {
        nextSong();
    } else if (repeatMode === "all") {
        playSong(0);
    } else {
        pauseSong();
    }
});


// Progress bar
audioPlayer.addEventListener("timeupdate", () => {
    if (!isFinite(audioPlayer.duration)) return;

    const percentage =
        (audioPlayer.currentTime / audioPlayer.duration) * 100;

    if (player.progress) {
        player.progress.value = percentage;
    }

    if (player.currentTime) {
        player.currentTime.textContent =
            formatTime(audioPlayer.currentTime);
    }

    if (player.duration) {
        player.duration.textContent =
            formatTime(audioPlayer.duration);
    }
});


// Seek
if (player.progress) {
    player.progress.addEventListener("input", () => {
        if (isFinite(audioPlayer.duration)) {
            audioPlayer.currentTime =
                (player.progress.value / 100) * audioPlayer.duration;
        }
    });
}


// Volume
if (player.volume) {
    player.volume.addEventListener("input", () => {
        audioPlayer.volume = Number(player.volume.value);
    });
}

audioPlayer.volume = 0.8;


// Shuffle
if (player.shuffle) {
    player.shuffle.addEventListener("click", () => {
        isShuffle = !isShuffle;

        player.shuffle.classList.toggle("active", isShuffle);
        player.shuffle.setAttribute("aria-pressed", String(isShuffle));
    });
}


// Repeat
if (player.repeat) {
    player.repeat.addEventListener("click", () => {
        const modes = ["off", "all", "one"];

        repeatMode =
            modes[(modes.indexOf(repeatMode) + 1) % modes.length];

        player.repeat.textContent =
            repeatMode === "one" ? "🔂" :
            repeatMode === "all" ? "🔁" : "🔁";

        player.repeat.classList.toggle("active", repeatMode !== "off");
        player.repeat.title = `Repeat: ${repeatMode}`;
    });
}


// Format audio time
function formatTime(seconds) {
    if (!isFinite(seconds)) return "0:00";

    const minutes = Math.floor(seconds / 60);
    const remaining = Math.floor(seconds % 60);

    return `${minutes}:${String(remaining).padStart(2, "0")}`;
}


// =====================================================
// 6. SONG CARD PLAY BUTTONS
// =====================================================

document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-play-index]");

    if (!button) return;

    const index = Number(button.dataset.playIndex);

    if (Number.isInteger(index) && playlist[index]) {
        playSong(index);
    }
});


// =====================================================
// 7. SONG SEARCH
// =====================================================

const songSearch = $("#songSearch");

if (songSearch) {
    songSearch.addEventListener("input", () => {
        const searchText = songSearch.value.toLowerCase().trim();

        $$(".song-card").forEach(card => {
            const text = card.textContent.toLowerCase();

            card.style.display =
                text.includes(searchText) ? "" : "none";
        });
    });
}


// =====================================================
// 8. FAVORITES - LOCAL DEVICE ONLY
// =====================================================

function getFavorites() {
    try {
        return JSON.parse(localStorage.getItem("djNethFavorites")) || [];
    } catch {
        return [];
    }
}

function saveFavorites(favorites) {
    localStorage.setItem(
        "djNethFavorites",
        JSON.stringify(favorites)
    );
}

document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-favorite]");

    if (!button) return;

    const songId = button.dataset.favorite;
    let favorites = getFavorites();

    if (favorites.includes(songId)) {
        favorites = favorites.filter(id => id !== songId);
        button.classList.remove("active");
        button.textContent = "♡";
    } else {
        favorites.push(songId);
        button.classList.add("active");
        button.textContent = "♥";
    }

    saveFavorites(favorites);
});


// =====================================================
// 9. SHARE SONG
// =====================================================

document.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-share]");

    if (!button) return;

    const shareData = {
        title: button.dataset.title || "DJ NetH",
        text: button.dataset.description || "Check this out!",
        url: button.dataset.url || window.location.href
    };

    try {
        if (navigator.share) {
            await navigator.share(shareData);
        } else {
            await navigator.clipboard.writeText(shareData.url);
            alert("Link copied!");
        }
    } catch (error) {
        if (error.name !== "AbortError") {
            console.error("Share error:", error);
        }
    }
});


// =====================================================
// 10. BOOKING FORM
// =====================================================

const bookingForm = $("#bookingForm");

if (bookingForm) {
    bookingForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const data = new FormData(bookingForm);

        const message =
`🎧 DJ NetH - EVENT BOOKING

👤 Name: ${data.get("name") || ""}
📞 Phone: ${data.get("phone") || ""}
📍 Location: ${data.get("location") || ""}
🎉 Event: ${data.get("event") || ""}
📅 Date: ${data.get("date") || ""}
💬 Details: ${data.get("message") || ""}`;

        window.open(
            `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message)}`,
            "_blank",
            "noopener,noreferrer"
        );
    });
}


// =====================================================
// 11. NEWSLETTER FORM
// =====================================================

const newsletterForm = $("#newsletterForm");

if (newsletterForm) {
    newsletterForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const emailInput = newsletterForm.querySelector(
            'input[type="email"]'
        );

        if (!emailInput || !emailInput.value.trim()) return;

        const message =
            `Hello DJ NetH! Please add my email to your updates: ${emailInput.value}`;

        window.open(
            `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message)}`,
            "_blank",
            "noopener,noreferrer"
        );
    });
}


// =====================================================
// 12. EVENT COUNTDOWN
// =====================================================

function startCountdown() {
    const countdown = $("#eventCountdown");

    if (!countdown || !countdown.dataset.date) return;

    const targetDate = new Date(countdown.dataset.date).getTime();

    if (!Number.isFinite(targetDate)) return;

    function update() {
        const distance = targetDate - Date.now();

        if (distance <= 0) {
            countdown.textContent = "Event is happening!";
            return;
        }

        const days = Math.floor(distance / 86400000);
        const hours = Math.floor((distance % 86400000) / 3600000);
        const minutes = Math.floor((distance % 3600000) / 60000);
        const seconds = Math.floor((distance % 60000) / 1000);

        countdown.textContent =
            `${days} Days ${hours} Hours ${minutes} Minutes ${seconds} Seconds`;
    }

    update();
    setInterval(update, 1000);
}

startCountdown();


// =====================================================
// 13. CURRENT YEAR
// =====================================================

$$("[data-current-year]").forEach(element => {
    element.textContent = new Date().getFullYear();
});


// =====================================================
// 14. ACTIVE NAVIGATION LINK
// =====================================================

const currentPage = window.location.pathname.split("/").pop() || "index.html";

$$(".nav-menu a, #navMenu a").forEach(link => {
    const linkPage = link.getAttribute("href");

    if (linkPage === currentPage) {
        link.classList.add("active");
    }
});


// =====================================================
// 15. BACK TO TOP
// =====================================================

const backToTop = $("#backToTop");

if (backToTop) {
    window.addEventListener("scroll", () => {
        backToTop.classList.toggle("show", window.scrollY > 400);
    });

    backToTop.addEventListener("click", () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });
}


// =====================================================
// 16. CONTACT EMAIL
// =====================================================

$$("[data-email]").forEach(button => {
    button.addEventListener("click", () => {
        const subject = button.dataset.subject || "Contact DJ NetH";

        window.location.href =
            `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}`;
    });
});


// =====================================================
// 17. CONSOLE BRAND MESSAGE
// =====================================================

console.log(
    "%c DJ NetH ",
    "background:#8b00ff;color:white;font-size:22px;font-weight:bold;padding:10px;"
);

console.log("Remix - Lights - Sounds");
console.log("Website initialized successfully!");
