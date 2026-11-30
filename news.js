(() => {

    "use strict";

    const grid = document.getElementById(
        "news-article-grid"
    );

    if (!grid) return;

    const data = window.EMBERWOLF_NEWS;

    if (!data || !Array.isArray(data.articles)) {

        grid.textContent =
            "Development news is temporarily unavailable.";

        return;

    }

    const categories = Array.isArray(data.categories)
        ? data.categories
        : [];

    // Accept only registered, published articles
    // with valid local article URLs.

    const articles = data.articles.filter(article => {

        return article
            && article.status === "published"
            && typeof article.title === "string"
            && typeof article.slug === "string"
            && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(article.slug)
            && categories.includes(article.category)
            && /^\d{4}-\d{2}-\d{2}$/.test(article.date)
            && !Number.isNaN(
                Date.parse(article.date + "T00:00:00Z")
            );

    });

    const search = document.getElementById("news-search");
    const sort = document.getElementById("news-sort");
    const filters = document.getElementById("news-categories");
    const results = document.getElementById("news-results");
    const reset = document.getElementById("news-reset");

    let selectedCategory = "All Posts";

    function create(tag, className, text) {

        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (text !== undefined) {
            element.textContent = text;
        }

        return element;

    }

    function formatDate(value) {

        const date = new Date(value + "T12:00:00Z");

        return new Intl.DateTimeFormat("en-US", {

            year: "numeric",
            month: "long",
            day: "numeric",
            timeZone: "UTC"

        }).format(date);

    }

    function articleUrl(article) {

        return "articles/" + article.slug + ".html";

    }

    function buildCard(article, featured = false) {

        const card = create(
            "article",
            featured
                ? "news-card news-featured-card"
                : "news-card"
        );

        // Optional approved local image.

        if (
            typeof article.image === "string"
            && /^assets\/[a-zA-Z0-9_./-]+\.(webp|png|jpg|jpeg)$/i
                .test(article.image)
            && !article.image.includes("..")
        ) {

            const image = create("img", "news-card-image");

            image.src = article.image;
            image.alt = article.imageAlt || "";
            image.loading = featured ? "eager" : "lazy";
            image.decoding = "async";

            card.appendChild(image);

        }

        const body = create("div", "news-card-body");

        const category = create(
            "p",
            "news-card-category",
            article.category.toUpperCase()
        );

        const title = create("h3");

        const titleLink = create(
            "a",
            "",
            article.title
        );

        titleLink.href = articleUrl(article);

        title.appendChild(titleLink);

        const metadata = create("div", "news-card-meta");

        const date = create(
            "time",
            "",
            formatDate(article.date)
        );

        date.dateTime = article.date;

        metadata.appendChild(date);

        if (
            Number.isInteger(article.readingTime)
            && article.readingTime > 0
        ) {

            metadata.appendChild(
                create(
                    "span",
                    "",
                    article.readingTime + " min read"
                )
            );

        }

        const excerpt = create(
            "p",
            "news-card-excerpt",
            article.excerpt || ""
        );

        const link = create(
            "a",
            "news-read-link",
            featured
                ? "Read announcement \u2192"
                : "Read article \u2192"
        );

        link.href = articleUrl(article);

        link.setAttribute(
            "aria-label",
            "Read " + article.title
        );

        body.append(
            category,
            title,
            metadata,
            excerpt,
            link
        );

        card.appendChild(body);

        return card;

    }

    // =============================================
    // FEATURED ARTICLE
    // =============================================

    const featuredSection = document.getElementById(
        "news-featured-section"
    );

    const featuredContainer = document.getElementById(
        "news-featured"
    );

    const featuredArticle = articles
        .filter(article => article.featured === true)
        .sort((a, b) =>
            b.date.localeCompare(a.date)
        )[0];

    if (
        featuredArticle
        && featuredSection
        && featuredContainer
    ) {

        featuredContainer.replaceChildren(
            buildCard(featuredArticle, true)
        );

        featuredSection.hidden = false;

    }

    // =============================================
    // CATEGORY FILTERS
    // =============================================

    const categoryButtons = [];

    ["All Posts", ...categories].forEach(category => {

        const button = create(
            "button",
            "news-category",
            category
        );

        button.type = "button";

        button.setAttribute(
            "aria-pressed",
            String(category === selectedCategory)
        );

        button.addEventListener("click", () => {

            selectedCategory = category;

            updateCategoryButtons();
            render();

        });

        filters.appendChild(button);

        categoryButtons.push({
            category,
            button
        });

    });

    function updateCategoryButtons() {

        categoryButtons.forEach(entry => {

            entry.button.setAttribute(
                "aria-pressed",
                String(
                    entry.category === selectedCategory
                )
            );

        });

    }

    // =============================================
    // SEARCH AND SORTING
    // =============================================

    function render() {

        const query = search.value
            .trim()
            .toLowerCase();

        const visible = articles.filter(article => {

            const matchesCategory =
                selectedCategory === "All Posts"
                || article.category === selectedCategory;

            const searchable = [

                article.title,
                article.subtitle,
                article.excerpt,
                article.category,
                article.author,
                ...(Array.isArray(article.tags)
                    ? article.tags
                    : [])

            ].filter(Boolean)
             .join(" ")
             .toLowerCase();

            const matchesSearch =
                query.split(/\s+/).every(
                    word => searchable.includes(word)
                );

            return matchesCategory && matchesSearch;

        });

        visible.sort((a, b) => {

            if (sort.value === "oldest") {
                return a.date.localeCompare(b.date)
                    || a.title.localeCompare(b.title);
            }

            if (sort.value === "title") {
                return a.title.localeCompare(b.title);
            }

            return b.date.localeCompare(a.date)
                || a.title.localeCompare(b.title);

        });

        results.textContent =
            visible.length
            + (visible.length === 1
                ? " article"
                : " articles");

        reset.hidden =
            !query
            && selectedCategory === "All Posts"
            && sort.value === "newest";

        grid.replaceChildren();

        if (!visible.length) {

            const empty = create("div", "news-empty");

            const title = create(
                "h3",
                "",
                articles.length
                    ? "No matching articles"
                    : "The Chronicle Begins Soon"
            );

            const message = create(
                "p",
                "",
                articles.length
                    ? "Try another search or clear your filters."
                    : "Official development articles and announcements will appear here as they are published."
            );

            empty.append(title, message);

            if (!articles.length) {

                const community = create(
                    "a",
                    "news-read-link",
                    "Follow us on Discord \u2192"
                );

                community.href =
                    "https://discord.gg/ppr9PDQmcU";

                empty.appendChild(community);

            }

            grid.appendChild(empty);

            return;

        }

        visible.forEach(article => {

            grid.appendChild(
                buildCard(article)
            );

        });

    }

    search.addEventListener("input", render);

    sort.addEventListener("change", render);

    reset.addEventListener("click", () => {

        search.value = "";
        sort.value = "newest";
        selectedCategory = "All Posts";

        updateCategoryButtons();
        render();

        search.focus();

    });

    render();

})();
