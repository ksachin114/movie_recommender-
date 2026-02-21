const API_KEY = "956a86";

const input = document.getElementById("movieInput");
const searchBtn = document.getElementById("searchBtn");
const suggestionsBox = document.getElementById("suggestions");
const movieContainer = document.getElementById("movie-container");
const recommendContainer = document.getElementById("recommend-container");
const recommendTitle = document.getElementById("recommend-title");

const nowPlayingContainer = document.getElementById("now-playing");
const nowPlayingTitle = document.getElementById("now-playing-title");

let debounceTimer;
let recommendationKeyword = "";

/* ================= PAGE LOAD ================= */
window.addEventListener("load", () => {
    showHomeSections();
    loadDefaultRecommendations();
    loadNowPlaying();
});

/* ================= VISIBILITY ================= */
function hideHomeSections() {
    nowPlayingContainer.style.display = "none";
    nowPlayingTitle.style.display = "none";
}

function showHomeSections() {
    nowPlayingContainer.style.display = "flex";
    nowPlayingTitle.style.display = "block";
}

/* ================= SEARCH (DEBOUNCE) ================= */
input.addEventListener("input", () => {
    clearTimeout(debounceTimer);
    const q = input.value.trim();
    if (q.length < 2) {
        suggestionsBox.innerHTML = "";
        return;
    }

    debounceTimer = setTimeout(() => {
        fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&s=${q}`)
            .then(res => res.json())
            .then(data => {
                if (data.Response === "False") return;

                suggestionsBox.innerHTML = "";
                data.Search.forEach(m => {
                    const div = document.createElement("div");
                    div.className = "suggestion-item";
                    div.innerText = m.Title;
                    div.onclick = () => {
                        input.value = m.Title;
                        suggestionsBox.innerHTML = "";
                        searchMovie(q, m.Title);
                    };
                    suggestionsBox.appendChild(div);
                });
            });
    }, 300);
});

searchBtn.onclick = () => searchMovie(input.value, input.value);
input.addEventListener("keydown", e => {
    if (e.key === "Enter") searchMovie(input.value, input.value);
});

/* ================= SEARCH MOVIE ================= */
function searchMovie(keyword, title) {
    if (!keyword) return;

    recommendationKeyword = keyword.toLowerCase();
    loadMovie(title);
}

/* ================= LOAD MOVIE ================= */
function loadMovie(title) {
    hideHomeSections();

    fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&t=${title}`)
        .then(res => res.json())
        .then(movie => {
            if (movie.Response === "False") return;

            movieContainer.innerHTML = `
                <div class="movie-card">
                    <img src="${movie.Poster}">
                    <h2>${movie.Title}</h2>
                    <p><strong>Genre:</strong> ${movie.Genre}</p>
                    <p class="rating">⭐ IMDb: ${movie.imdbRating}</p>
                    <p>${movie.Plot}</p>
                </div>
            `;

            showRecommendations();
        });
}

/* ================= RECOMMENDATIONS ================= */
function showRecommendations() {
    recommendTitle.innerText = `Recommended "${capitalize(recommendationKeyword)}" Movies`;
    recommendContainer.innerHTML = "";

    fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&s=${recommendationKeyword}`)
        .then(res => res.json())
        .then(data => {
            if (data.Response === "False") return;

            const seen = new Set();

            data.Search.forEach(movie => {
                if (seen.has(movie.Title)) return;
                seen.add(movie.Title);

                const card = document.createElement("div");
                card.className = "recommend-card";
                card.innerHTML = `
                    <img src="${movie.Poster}">
                    <p>${movie.Title}</p>
                `;
                card.onclick = () => loadMovie(movie.Title);
                recommendContainer.appendChild(card);
            });
        });
}

/* ================= HELPERS ================= */
function capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
}

/* ================= HOME DATA ================= */
function loadDefaultRecommendations() {
    fetchMovies("Avengers", recommendContainer, 8);
}

function loadNowPlaying() {
    ["2024", "2023", "Marvel", "DC"].forEach(k =>
        fetchMovies(k, nowPlayingContainer, 3)
    );
}

function fetchMovies(keyword, container, limit) {
    fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&s=${keyword}`)
        .then(res => res.json())
        .then(data => {
            if (data.Response === "False") return;
            data.Search.slice(0, limit).forEach(m => createCard(m, container));
        });
}

function createCard(movie, container) {
    const d = document.createElement("div");
    d.className = "recommend-card";
    d.innerHTML = `
        <img src="${movie.Poster}">
        <p>${movie.Title}</p>
    `;
    d.onclick = () => searchMovie(recommendationKeyword || movie.Title, movie.Title);
    container.appendChild(d);
}