const API_KEY = "55066094-0f1c1258510af9315ca5df9f9";
const API_URL = "https://pixabay.com/api"
// ?image_type=photo&orientation=horizontal&q=что_искать&page=номер_страницы&per_page=12

const galleryEl = document.querySelector(".gallery");
const inputEl = document.querySelector("input");
const loadMoreBtn = document.querySelector(".load-more");

let PAGE = 1;
const PER_PAGE = 12;

let timer = null;
let currentQuery = "";
let totalHits = 0;

const fetchData = async (query) => {
    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
        galleryEl.innerHTML = "";
        loadMoreBtn.classList.add("is-hidden");
        return;
    }

    try {
        const params = new URLSearchParams({
            key: API_KEY,
            image_type: "photo",
            orientation: "horizontal",
            q: trimmedQuery,
            page: PAGE,
            per_page: PER_PAGE,
        });

        const response = await fetch(`${API_URL}?${params}`);
        if (!response.ok) throw new Error("Помилка");
        const data = await response.json();
        totalHits = data.totalHits;

        if (PAGE === 1) {
            galleryEl.innerHTML = "";
        }

        renderItems(data);
        toggleLoadMoreButton();

        if (!data.hits.length && PAGE === 1) {
            galleryEl.innerHTML = "<li>Not Found</li>";
            loadMoreBtn.classList.add("is-hidden");
        }

        if (PAGE > 1 && data.hits.length > 0) {
            await waitForImagesLoad();
            scrollAfterRender();
        }
    } catch (error) {
        console.error(error);
    }
}

const createMarkup = (items) => {
    return items.hits.map(({ webformatURL, largeImageURL, likes, views, comments, downloads }) => `
<li class="gallery__item">
    <div class="photo-card">
        <img src="${webformatURL}" alt="Image" />

        <div class="stats">
            <p class="stats-item">
                <i class="material-icons">thumb_up</i>
                ${likes}
            </p>
            <p class="stats-item">
                <i class="material-icons">visibility</i>
                ${views}
            </p>
            <p class="stats-item">
                <i class="material-icons">comment</i>
                ${comments}
            </p>
            <p class="stats-item">
                <i class="material-icons">cloud_download</i>
                ${downloads}
            </p>
        </div>
    </div>
</li>
    `).join("");
};

const renderItems = (data) => {
    if (!data.hits.length) return;

    galleryEl.insertAdjacentHTML("beforeend", createMarkup(data));
};

const toggleLoadMoreButton = () => {
    const loadedItems = PAGE * PER_PAGE;

    if (loadedItems >= totalHits) {
        loadMoreBtn.classList.add("is-hidden");
    } else {
        loadMoreBtn.classList.remove("is-hidden");
    }
};

const scrollAfterRender = () => {
    const lastItem = galleryEl.lastElementChild;

    if (!lastItem) return;

    lastItem.scrollIntoView({
        behavior: "smooth",
        block: "end",
    });
};

const waitForImagesLoad = async () => {
    const images = [...galleryEl.querySelectorAll("img")];
    const unloadedImages = images.filter(img => !img.complete);

    if (!unloadedImages.length) return;

    await Promise.all(
        unloadedImages.map(img => {
            return new Promise(resolve => {
                img.addEventListener("load", resolve, { once: true });
                img.addEventListener("error", resolve, { once: true });
            });
        })
    );
};

inputEl.addEventListener("input", event => {
    clearTimeout(timer);

    const value = event.target.value.trim();

    timer = setTimeout(() => {
        if (value === currentQuery) return;

        currentQuery = value;
        PAGE = 1;
        fetchData(value);
    }, 400);
});

loadMoreBtn.addEventListener("click", () => {
    PAGE += 1;
    fetchData(currentQuery);
});

// з деякими рядками мені допомагав чат гпт, бо я не розумів як це зробити