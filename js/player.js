const audio = new Audio();

const autoplayToggle = document.getElementById("autoplayToggle");

let autoplayEnabled = localStorage.getItem("autoplayNextSong") === "true";

if (autoplayToggle) {
    autoplayToggle.checked = autoplayEnabled;

    autoplayToggle.addEventListener("change", function () {
        autoplayEnabled = autoplayToggle.checked;
        localStorage.setItem("autoplayNextSong", autoplayEnabled);
    });
}

const songs = [
    {
        name: "Midnight Dreams",
        artist: "Arijit Singh",
        image: "assets/images/song1.jpg",
        src: "assets/songs/song1.mp3"
    },
    {
        name: "Summer Vibes",
        artist: "Atif Aslam",
        image: "assets/images/song2.jpg",
        src: "assets/songs/song2.mp3"
    },
    {
        name: "Lost In Love",
        artist: "Armaan Malik",
        image: "assets/images/song3.jpg",
        src: "assets/songs/song3.mp3"
    },
    {
        name: "Ocean Eyes",
        artist: "Billie Eilish",
        image: "assets/images/song4.jpg",
        src: "assets/songs/song4.mp3"
    }
];

const playBtn = document.getElementById("playBtn");
const nextBtn = document.getElementById("nextBtn");
const prevBtn = document.getElementById("prevBtn");
const shuffleBtn = document.getElementById("shuffleBtn");
const repeatBtn = document.getElementById("repeatBtn");

const progressBar = document.getElementById("progressBar");
const volumeControl = document.getElementById("volumeControl");

const currentSongName = document.getElementById("currentSongName");
const currentArtistName = document.getElementById("currentArtistName");
const currentSongImage = document.getElementById("currentSongImage");

const currentTime = document.getElementById("currentTime");
const duration = document.getElementById("duration");

const playlistList = document.getElementById("playlistList");
const playlistCount = document.getElementById("playlistCount");

let currentSongIndex = 0;
let isShuffleOn = false;
let isRepeatOn = false;

let recentlyPlayed = JSON.parse(localStorage.getItem("recentlyPlayed")) || [];

const recentlyPlayedLink = document.getElementById("recentlyPlayedLink");
const recentlyPlayedSection = document.getElementById("recentlyPlayedSection");

function addToRecentlyPlayed(index) {
    const song = songs[index];

    if (!song) return;

    recentlyPlayed = recentlyPlayed.filter(item => item.name !== song.name);

    recentlyPlayed.unshift(song);

    recentlyPlayed = recentlyPlayed.slice(0, 10);

    localStorage.setItem("recentlyPlayed", JSON.stringify(recentlyPlayed));

    renderRecentlyPlayed();
}

function renderRecentlyPlayed() {
    const container = document.getElementById("recentlyPlayedSongs");
    const count = document.getElementById("recentlyPlayedCount");

    if (!container) return;

    container.innerHTML = "";

    if (count) {
        count.textContent = `${recentlyPlayed.length} Songs`;
    }

    if (recentlyPlayed.length === 0) {
        container.innerHTML = '<p class="empty-message">No recently played songs.</p>';
        return;
    }

    recentlyPlayed.forEach(song => {
        const songIndex = songs.findIndex(item => item.name === song.name);

        if (songIndex === -1) return;

        const card = document.createElement("div");

        card.className = "song-card";

        card.innerHTML = `
            <img src="${song.image}" alt="${song.name}">
            <h3>${song.name}</h3>
            <p>${song.artist}</p>
        `;

        card.addEventListener("click", () => {
            loadSong(songIndex);
            playSong();
        });

        container.appendChild(card);
    });
}

function clearRecentlyPlayed() {
    if (!confirm("Are you sure you want to clear recently played history?")) return;

    recentlyPlayed = [];

    localStorage.removeItem("recentlyPlayed");

    renderRecentlyPlayed();
}

function renderPlaylist() {
    if (!playlistList || !playlistCount) return;

    playlistList.innerHTML = "";

    playlistCount.textContent = `${songs.length} Songs`;

    songs.forEach((song, index) => {
        const songItem = document.createElement("tr");

        songItem.innerHTML = `
            <td>${index + 1}</td>
            <td>
                <div class="playlist-song-info">
                    <img src="${song.image}" alt="${song.name}">
                    <div>
                        <h4>${song.name}</h4>
                    </div>
                </div>
            </td>
            <td>${song.artist}</td>
            <td>
                <button type="button" class="playlist-play-btn" aria-label="Play ${song.name}">
                    <i class="fa-solid fa-play"></i>
                </button>
            </td>
        `;

        songItem.querySelector(".playlist-play-btn").addEventListener("click", () => {
            loadSong(index);
            playSong();
        });

        playlistList.appendChild(songItem);
    });

    updatePlaylist();
}

function updatePlaylist() {
    if (!playlistList) return;

    const playlistItems = playlistList.querySelectorAll("tr");

    playlistItems.forEach((item, index) => {
        const button = item.querySelector(".playlist-play-btn");

        if (index === currentSongIndex) {
            item.classList.add("active-song");

            if (button) {
                button.innerHTML = '<i class="fa-solid fa-volume-high"></i>';
            }
        } else {
            item.classList.remove("active-song");

            if (button) {
                button.innerHTML = '<i class="fa-solid fa-play"></i>';
            }
        }
    });
}

function loadSong(index) {
    if (index < 0 || index >= songs.length) return;

    currentSongIndex = index;

    const song = songs[currentSongIndex];

    audio.src = song.src;

    currentSongName.textContent = song.name;
    currentArtistName.textContent = song.artist;
    currentSongImage.src = song.image;

    progressBar.value = 0;

    currentTime.textContent = "0:00";
    duration.textContent = "0:00";

    addToRecentlyPlayed(index);

    updatePlaylist();
}

function playSong() {
    audio.play()
        .then(() => {
            playBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
            playBtn.setAttribute("aria-label", "Pause");
            updatePlaylist();
        })
        .catch(error => {
            console.error("Audio playback failed:", error);
            pauseSong();
            alert("Song play nahi ho paya. MP3 file ka path check karo.");
        });
}

function pauseSong() {
    audio.pause();

    playBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
    playBtn.setAttribute("aria-label", "Play");
}

playBtn.addEventListener("click", () => {
    if (audio.paused) {
        playSong();
    } else {
        pauseSong();
    }
});

function nextSong() {
    if (isShuffleOn && songs.length > 1) {
        let randomIndex;

        do {
            randomIndex = Math.floor(Math.random() * songs.length);
        } while (randomIndex === currentSongIndex);

        loadSong(randomIndex);
    } else {
        currentSongIndex++;

        if (currentSongIndex >= songs.length) {
            currentSongIndex = 0;
        }

        loadSong(currentSongIndex);
    }

    playSong();
}

function previousSong() {
    currentSongIndex--;

    if (currentSongIndex < 0) {
        currentSongIndex = songs.length - 1;
    }

    loadSong(currentSongIndex);
    playSong();
}

nextBtn.addEventListener("click", nextSong);
prevBtn.addEventListener("click", previousSong);

shuffleBtn.addEventListener("click", () => {
    isShuffleOn = !isShuffleOn;

    shuffleBtn.classList.toggle("active", isShuffleOn);
    shuffleBtn.style.color = isShuffleOn ? "#8b5cf6" : "";
    shuffleBtn.setAttribute("aria-pressed", String(isShuffleOn));
});

repeatBtn.addEventListener("click", () => {
    isRepeatOn = !isRepeatOn;

    audio.loop = isRepeatOn;

    repeatBtn.classList.toggle("active", isRepeatOn);
    repeatBtn.style.color = isRepeatOn ? "#8b5cf6" : "";
    repeatBtn.setAttribute("aria-pressed", String(isRepeatOn));
});

audio.addEventListener("timeupdate", () => {
    if (audio.duration) {
        const progress = (audio.currentTime / audio.duration) * 100;

        progressBar.value = progress;

        currentTime.textContent = formatTime(audio.currentTime);
        duration.textContent = formatTime(audio.duration);
    }
});

progressBar.addEventListener("input", () => {
    if (audio.duration) {
        audio.currentTime = (progressBar.value / 100) * audio.duration;
    }
});

volumeControl.addEventListener("input", () => {
    audio.volume = volumeControl.value / 100;
});

function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "0:00";

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
}

audio.addEventListener("ended", () => {
    if (autoplayEnabled) {
        nextSong();
    } else {
        pauseSong();
    }
});

audio.addEventListener("play", () => {
    playBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
});

audio.addEventListener("pause", () => {
    playBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
});

audio.volume = 0.7;

volumeControl.value = 70;

renderPlaylist();

loadSong(0);

document.querySelectorAll("#trendingSongs .song-card").forEach((card, index) => {
    card.addEventListener("click", () => {
        if (songs[index]) {
            loadSong(index);
            playSong();
        }
    });
});

let likedSongs = JSON.parse(localStorage.getItem("likedSongs")) || [];

const likedSongsLink = document.getElementById("likedSongsLink");
const likedSongsContainer = document.getElementById("likedSongsContainer");
const likedSongsCount = document.getElementById("likedSongsCount");
const likedSongsSection = document.getElementById("likedSongsSection");

function saveLikedSongs() {
    localStorage.setItem("likedSongs", JSON.stringify(likedSongs));
}

function toggleLike(index) {
    if (likedSongs.includes(index)) {
        likedSongs = likedSongs.filter(songIndex => songIndex !== index);
    } else {
        likedSongs.push(index);
    }

    saveLikedSongs();
    renderLikedSongs();
    updateLikeButtons();
}

function renderLikedSongs() {
    if (!likedSongsContainer || !likedSongsCount) return;

    likedSongsContainer.innerHTML = "";

    likedSongs = likedSongs.filter(index => songs[index]);

    likedSongsCount.textContent = `${likedSongs.length} Songs`;

    if (likedSongs.length === 0) {
        likedSongsContainer.innerHTML = '<p class="empty-message">No liked songs yet.</p>';
        return;
    }

    likedSongs.forEach(index => {
        const song = songs[index];

        const songCard = document.createElement("div");

        songCard.className = "song-card";

        songCard.innerHTML = `
            <img src="${song.image}" alt="${song.name}">
            <h3>${song.name}</h3>
            <p>${song.artist}</p>
            <button class="like-btn liked" data-index="${index}" aria-label="Unlike song">
                <i class="fa-solid fa-heart"></i>
            </button>
        `;

        songCard.addEventListener("click", () => {
            loadSong(index);
            playSong();
        });

        likedSongsContainer.appendChild(songCard);
    });
}

function updateLikeButtons() {
    document.querySelectorAll(".like-btn").forEach(button => {
        const index = Number(button.dataset.index);

        if (likedSongs.includes(index)) {
            button.classList.add("liked");
            button.innerHTML = '<i class="fa-solid fa-heart"></i>';
        } else {
            button.classList.remove("liked");
            button.innerHTML = '<i class="fa-regular fa-heart"></i>';
        }
    });
}

function addLikeButtons() {
    document.querySelectorAll("#trendingSongs .song-card").forEach((card, index) => {
        if (card.querySelector(".like-btn")) return;

        const song = songs[index];

        if (!song) return;

        const button = document.createElement("button");

        button.className = "like-btn";
        button.dataset.index = index;
        button.innerHTML = '<i class="fa-regular fa-heart"></i>';

        card.appendChild(button);
    });

    updateLikeButtons();
}

document.addEventListener("click", event => {
    const button = event.target.closest(".like-btn");

    if (!button) return;

    event.stopPropagation();

    toggleLike(Number(button.dataset.index));
}, true);

likedSongsLink.addEventListener("click", event => {
    event.preventDefault();

    hideAllSections();

    likedSongsSection.style.display = "block";

    likedSongsLink.classList.add("active");

    renderLikedSongs();
});

let customPlaylists = JSON.parse(localStorage.getItem("customPlaylists")) || [];

const myPlaylistsLink = document.getElementById("myPlaylistsLink");
const myPlaylistsSection = document.getElementById("myPlaylistsSection");

const playlistNameInput = document.getElementById("playlistNameInput");
const createPlaylistBtn = document.getElementById("createPlaylistBtn");

const myPlaylistsContainer = document.getElementById("myPlaylistsContainer");
const myPlaylistCount = document.getElementById("myPlaylistCount");

let selectedPlaylistId = null;

function saveCustomPlaylists() {
    localStorage.setItem("customPlaylists", JSON.stringify(customPlaylists));
}

function createPlaylist() {
    const playlistName = playlistNameInput.value.trim();

    if (playlistName === "") {
        alert("Please enter a playlist name.");
        return;
    }

    const playlist = {
        id: Date.now(),
        name: playlistName,
        songs: []
    };

    customPlaylists.push(playlist);

    saveCustomPlaylists();
    renderCustomPlaylists();

    playlistNameInput.value = "";

    alert("Playlist created successfully!");
}

function renderCustomPlaylists() {
    myPlaylistsContainer.innerHTML = "";

    myPlaylistCount.textContent = `${customPlaylists.length} Playlists`;

    if (customPlaylists.length === 0) {
        myPlaylistsContainer.innerHTML = `
            <p class="empty-message">
                No playlists created yet. Create your first playlist!
            </p>
        `;

        document.getElementById("playlistDetails").style.display = "none";

        return;
    }

    customPlaylists.forEach(playlist => {
        const playlistCard = document.createElement("div");

        playlistCard.className = "song-card";

        playlistCard.innerHTML = `
            <div class="playlist-cover">
                <i class="fa-solid fa-music"></i>
            </div>
            <h3></h3>
            <p>${playlist.songs.length} Songs</p>
            <button class="delete-playlist-btn" aria-label="Delete playlist">
                <i class="fa-solid fa-trash"></i>
            </button>
        `;

        playlistCard.querySelector("h3").textContent = playlist.name;

        playlistCard.addEventListener("click", () => {
            openPlaylist(playlist.id);
        });

        playlistCard.querySelector(".delete-playlist-btn").addEventListener("click", event => {
            event.stopPropagation();

            if (!confirm(`Are you sure you want to delete "${playlist.name}"?`)) return;

            customPlaylists = customPlaylists.filter(item => item.id !== playlist.id);

            saveCustomPlaylists();

            if (selectedPlaylistId === playlist.id) {
                selectedPlaylistId = null;
                document.getElementById("playlistDetails").style.display = "none";
            }

            renderCustomPlaylists();
        });

        myPlaylistsContainer.appendChild(playlistCard);
    });
}

function openPlaylist(playlistId) {
    selectedPlaylistId = playlistId;

    const playlist = customPlaylists.find(item => item.id === playlistId);

    if (!playlist) return;

    document.getElementById("playlistDetails").style.display = "block";
    document.getElementById("selectedPlaylistName").textContent = playlist.name;
    document.getElementById("selectedPlaylistCount").textContent = `${playlist.songs.length} Songs`;

    renderAvailableSongs();
}

function renderAvailableSongs() {
    const container = document.getElementById("availableSongsContainer");

    container.innerHTML = "";

    const playlist = customPlaylists.find(item => item.id === selectedPlaylistId);

    if (!playlist) return;

    songs.forEach((song, index) => {
        const isAdded = playlist.songs.includes(index);

        const songCard = document.createElement("div");

        songCard.className = "song-card";

        songCard.innerHTML = `
            <img src="${song.image}" alt="${song.name}">
            <h3>${song.name}</h3>
            <p>${song.artist}</p>
            <button class="playlist-add-btn">
                ${isAdded ? "Remove Song" : "Add Song"}
            </button>
        `;

        songCard.querySelector(".playlist-add-btn").addEventListener("click", event => {
            event.stopPropagation();

            if (playlist.songs.includes(index)) {
                playlist.songs = playlist.songs.filter(songIndex => songIndex !== index);
            } else {
                playlist.songs.push(index);
            }

            saveCustomPlaylists();

            renderAvailableSongs();
            renderCustomPlaylists();
        });

        container.appendChild(songCard);
    });

    document.getElementById("selectedPlaylistCount").textContent = `${playlist.songs.length} Songs`;
}

function hideAllSections() {
    document.querySelectorAll(".main-content > .music-section").forEach(section => {
        section.style.display = "none";
    });

    document.querySelector(".welcome-section").style.display = "none";

    document.querySelectorAll(".navigation .nav-link").forEach(link => {
        link.classList.remove("active");
    });

    const settingsLink = document.getElementById("settingsLink");

    if (settingsLink) settingsLink.classList.remove("active");
}

recentlyPlayedLink.addEventListener("click", event => {
    event.preventDefault();

    hideAllSections();

    recentlyPlayedSection.style.display = "block";
    recentlyPlayedLink.classList.add("active");

    renderRecentlyPlayed();
});

createPlaylistBtn.addEventListener("click", createPlaylist);

playlistNameInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        createPlaylist();
    }
});

myPlaylistsLink.addEventListener("click", event => {
    event.preventDefault();

    hideAllSections();

    myPlaylistsSection.style.display = "block";
    myPlaylistsLink.classList.add("active");

    renderCustomPlaylists();
});

const clearRecentlyPlayedBtn = document.getElementById("clearRecentlyPlayed");

if (clearRecentlyPlayedBtn) {
    clearRecentlyPlayedBtn.addEventListener("click", clearRecentlyPlayed);
}

const clearLikedSongsBtn = document.getElementById("clearLikedSongs");

if (clearLikedSongsBtn) {
    clearLikedSongsBtn.addEventListener("click", () => {
        if (!confirm("Are you sure you want to clear all liked songs?")) return;

        likedSongs = [];

        saveLikedSongs();
        renderLikedSongs();
        updateLikeButtons();
    });
}

const deleteAllPlaylistsBtn = document.getElementById("deleteAllPlaylists");

if (deleteAllPlaylistsBtn) {
    deleteAllPlaylistsBtn.addEventListener("click", () => {
        if (customPlaylists.length === 0) {
            alert("No playlists to delete.");
            return;
        }

        if (!confirm("Are you sure you want to delete all playlists?")) return;

        customPlaylists = [];
        selectedPlaylistId = null;

        saveCustomPlaylists();

        document.getElementById("playlistDetails").style.display = "none";

        renderCustomPlaylists();
    });
}

addLikeButtons();

renderLikedSongs();
renderCustomPlaylists();
renderRecentlyPlayed();
