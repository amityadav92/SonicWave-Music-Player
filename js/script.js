const searchInput = document.getElementById("searchInput");
const clearSearch = document.getElementById("clearSearch");

const settingsSection = document.getElementById("settingsSection");
const settingsLink = document.getElementById("settingsLink");
const themeToggle = document.getElementById("themeToggle");

const searchResultsSection = document.getElementById("searchResultsSection");
const searchResults = document.getElementById("searchResults");
const searchResultCount = document.getElementById("searchResultCount");

const trendingSection = document.getElementById("trendingSection");
const popularArtistsSection = document.getElementById("popularArtistsSection");
const allSongsSection = document.getElementById("allSongsSection");
const welcomeSection = document.getElementById("welcomeSection");

const homeLink = document.getElementById("homeLink");
const searchLink = document.getElementById("searchLink");
const yourLibraryLink = document.getElementById("yourLibraryLink");

const audioQuality = document.getElementById("audioQuality");
const resetSettings = document.getElementById("resetSettings");

function hideAllSections() {
    document.querySelectorAll(".main-content > .music-section").forEach(section => {
        section.style.display = "none";
    });

    if (welcomeSection) {
        welcomeSection.style.display = "none";
    }

    document.querySelectorAll(".navigation .nav-link").forEach(link => {
        link.classList.remove("active");
    });

    if (settingsLink) {
        settingsLink.classList.remove("active");
    }
}

function showHomeSections() {
    hideAllSections();

    if (welcomeSection) welcomeSection.style.display = "block";
    if (trendingSection) trendingSection.style.display = "block";
    if (popularArtistsSection) popularArtistsSection.style.display = "block";
    if (allSongsSection) allSongsSection.style.display = "block";

    if (homeLink) homeLink.classList.add("active");
}

function resetSearch() {
    if (searchInput) searchInput.value = "";

    if (searchResults) searchResults.innerHTML = "";

    if (searchResultCount) {
        searchResultCount.textContent = "";
    }

    if (searchResultsSection) {
        searchResultsSection.style.display = "none";
    }
}

function performSearch() {
    const query = searchInput.value.trim().toLowerCase();

    if (!query) {
        if (searchResults) searchResults.innerHTML = "";

        if (searchResultCount) {
            searchResultCount.textContent = "";
        }

        return;
    }

    const filteredSongs = songs.filter(song => {
        return song.name.toLowerCase().includes(query) ||
            song.artist.toLowerCase().includes(query);
    });

    searchResults.innerHTML = "";

    searchResultCount.textContent = `${filteredSongs.length} Songs Found`;

    if (filteredSongs.length === 0) {
        searchResults.innerHTML = `
            <p class="empty-message">No songs found. Try another search.</p>
        `;

        return;
    }

    filteredSongs.forEach(song => {
        const songIndex = songs.indexOf(song);

        const songCard = document.createElement("div");

        songCard.className = "song-card";

        songCard.innerHTML = `
            <img src="${song.image}" alt="${song.name}">
            <h3></h3>
            <p></p>
            <button class="search-play-btn" aria-label="Play song">
                <i class="fa-solid fa-play"></i>
            </button>
        `;

        songCard.querySelector("h3").textContent = song.name;
        songCard.querySelector("p").textContent = song.artist;

        songCard.querySelector(".search-play-btn").addEventListener("click", event => {
            event.stopPropagation();

            loadSong(songIndex);
            playSong();
        });

        songCard.addEventListener("click", () => {
            loadSong(songIndex);
            playSong();
        });

        searchResults.appendChild(songCard);
    });
}

if (searchInput) {
    searchInput.addEventListener("input", performSearch);
}

if (clearSearch) {
    clearSearch.addEventListener("click", () => {
        resetSearch();

        if (searchInput) {
            searchInput.focus();
        }
    });
}

if (homeLink) {
    homeLink.addEventListener("click", event => {
        event.preventDefault();

        resetSearch();
        showHomeSections();
    });
}

if (searchLink) {
    searchLink.addEventListener("click", event => {
        event.preventDefault();

        hideAllSections();

        if (searchResultsSection) {
            searchResultsSection.style.display = "block";
        }

        searchLink.classList.add("active");

        if (searchInput) {
            searchInput.focus();
        }
    });
}

if (yourLibraryLink) {
    yourLibraryLink.addEventListener("click", event => {
        event.preventDefault();

        resetSearch();
        hideAllSections();

        const likedSection = document.getElementById("likedSongsSection");
        const recentlySection = document.getElementById("recentlyPlayedSection");
        const playlistsSection = document.getElementById("myPlaylistsSection");

        if (likedSection) likedSection.style.display = "block";
        if (recentlySection) recentlySection.style.display = "block";
        if (playlistsSection) playlistsSection.style.display = "block";

        yourLibraryLink.classList.add("active");
    });
}

if (settingsLink) {
    settingsLink.addEventListener("click", () => {
        resetSearch();
        hideAllSections();

        if (settingsSection) {
            settingsSection.style.display = "block";
        }

        settingsLink.classList.add("active");
    });
}

function applyTheme(theme) {
    const isLight = theme === "light";

    document.body.classList.toggle("light-theme", isLight);

    if (themeToggle) {
        themeToggle.checked = isLight;
    }

    localStorage.setItem("sonicWaveTheme", theme);
}

const savedTheme = localStorage.getItem("sonicWaveTheme") || "dark";

applyTheme(savedTheme);

if (themeToggle) {
    themeToggle.addEventListener("change", () => {
        applyTheme(themeToggle.checked ? "light" : "dark");
    });
}

if (audioQuality) {
    const savedQuality = localStorage.getItem("sonicWaveAudioQuality") || "high";

    audioQuality.value = savedQuality;

    audioQuality.addEventListener("change", () => {
        localStorage.setItem("sonicWaveAudioQuality", audioQuality.value);
    });
}

if (resetSettings) {
    resetSettings.addEventListener("click", () => {
        if (!confirm("Are you sure you want to reset all settings?")) return;

        localStorage.removeItem("sonicWaveTheme");
        localStorage.removeItem("sonicWaveAudioQuality");
        localStorage.removeItem("autoplayNextSong");

        applyTheme("dark");

        if (audioQuality) {
            audioQuality.value = "high";
        }

        localStorage.setItem("sonicWaveAudioQuality", "high");

        const autoplayToggle = document.getElementById("autoplayToggle");

        if (autoplayToggle) {
            autoplayToggle.checked = false;
            autoplayToggle.dispatchEvent(new Event("change"));
        }

        alert("Settings reset successfully!");
    });
}

showHomeSections();
