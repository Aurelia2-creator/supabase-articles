const SUPABASE_URL = "https://wfdakyoftpzdsqpsupvt.supabase.co"; 
const SUPABASE_KEY = "sb_publishable_7rcXK_f4Oyb8AtiOxBsp7w_8J1l7-XI";
const API_URL = `${SUPABASE_URL}/rest/v1/article`;

const headers = {
    "apikey": SUPABASE_KEY,
    "Authorization": `Bearer ${SUPABASE_KEY}`,
    "Content-Type": "application/json",
    "Prefer": "return=representation"
};

const articlesList = document.getElementById('articlesList');
const addArticleForm = document.getElementById('addArticleForm');
const sortSelect = document.getElementById('sortSelect');

async function fetchArticles() {
    const sortValue = sortSelect.value;
    try {
        const response = await fetch(`${API_URL}?order=${sortValue}`, {
            method: 'GET',
            headers: headers
        });
        const articles = await response.json();
        displayArticles(articles);
    } catch (error) {
        console.error("Błąd pobierania danych:", error);
    }
}

function displayArticles(articles) {
    articlesList.innerHTML = "";

    articles.forEach(article => {
        const formattedDate = dayjs(article.created_at).format('DD-MM-YYYY');

        let tagsHTML = "";
        if (article.tags && Array.isArray(article.tags)) {
            tagsHTML = article.tags.map(tag => 
                `<span class="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded mr-1">#${tag}</span>`
            ).join('');
        }

        const card = document.createElement('div');
        card.className = "bg-white p-6 rounded-xl shadow-md border-t-4 border-blue-600";
        card.innerHTML = `
            <h2 class="text-2xl font-bold text-gray-800">${article.title}</h2>
            <h3 class="text-lg text-gray-500 italic mb-3">${article.subtitle || ''}</h3>
            <p class="text-gray-700 mb-4 style="white-space: pre-line;">${article.content}</p>
            <div class="flex justify-between items-center text-xs text-gray-500 font-medium">
                <div>Autor: <span class="text-gray-800 font-bold">${article.author}</span></div>
                <div>Data utworzenia: ${formattedDate}</div>
            </div>
            <div class="mt-3">${tagsHTML}</div>
        `;
        articlesList.appendChild(card);
    });
}

addArticleForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const title = document.getElementById('title').value;
    const subtitle = document.getElementById('subtitle').value;
    const author = document.getElementById('author').value;
    const content = document.getElementById('content').value;
    const customDate = document.getElementById('created_at').value;

    const newArticle = {
        title: title,
        subtitle: subtitle,
        author: author,
        content: content,
        is_published: true
    };

    if (customDate) {
        newArticle.created_at = new Date(customDate).toISOString();
    }

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify(newArticle)
        });

        if (response.ok) {
            addArticleForm.reset();
            fetchArticles();
        } else {
            const err = await response.json();
            alert("Błąd zapisu w Supabase: " + (err.message || "Sprawdź unikalność tytułu!"));
        }
    } catch (error) {
        console.error("Błąd wysyłania formularza:", error);
    }
});

sortSelect.addEventListener('change', fetchArticles);
fetchArticles();