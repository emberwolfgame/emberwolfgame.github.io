(() => {

    "use strict";

    const featured = document.getElementById(
        "home-news-featured"
    );

    const recent = document.getElementById(
        "home-news-recent"
    );

    const status = document.getElementById(
        "home-news-status"
    );

    if (!featured || !recent || !status) return;

    const data = window.EMBERWOLF_NEWS;

    if (!data || !Array.isArray(data.articles)) {

        status.textContent =
            "Development news is temporarily unavailable. Visit our News page.";

        return;
    }

    const articles = data.articles
        .filter(article =>
            article &&
            article.status === "published" &&
            typeof article.title === "string" &&
            /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(article.slug) &&
            /^\d{4}-\d{2}-\d{2}$/.test(article.date) &&
            !Number.isNaN(Date.parse(article.date + "T00:00:00Z"))
        )
        .sort((a, b) =>
            b.date.localeCompare(a.date) ||
            a.title.localeCompare(b.title)
        );

    function make(tag, className, value) {

        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (value !== undefined) {
            element.textContent = value;
        }

        return element;
    }

    function buildCard(article, isFeatured) {

        const card = make(
            "article",
            isFeatured
                ? "home-news-card home-news-featured"
                : "home-news-card"
        );

        const category = make(
            "p",
            "home-news-category",
            isFeatured
                ? "FEATURED ARTICLE"
                : String(article.category || "Development")
                    .toUpperCase()
        );

        const title = make("h3");

        const titleLink = make(
            "a",
            "",
            article.title
        );

        titleLink.href =
            "articles/" + article.slug + ".html";

        title.appendChild(titleLink);

        const date = make(
            "time",
            "home-news-date",
            new Intl.DateTimeFormat("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
                timeZone: "UTC"
            }).format(
                new Date(article.date + "T12:00:00Z")
            )
        );

        date.dateTime = article.date;

        const excerpt = make(
            "p",
            "home-news-excerpt",
            article.excerpt || ""
        );

        const link = make(
            "a",
            "home-news-read",
            "Read article \u2192"
        );

        link.href = titleLink.href;

        link.setAttribute(
            "aria-label",
            "Read " + article.title
        );

        card.append(
            category,
            title,
            date,
            excerpt,
            link
        );

        return card;
    }

    if (!articles.length) {

        status.textContent =
            "Official development news will appear here as it is published.";

        return;
    }

    const featuredArticle =
        articles.find(article => article.featured === true)
        || articles[0];

    featured.replaceChildren(
        buildCard(featuredArticle, true)
    );

    const latest = articles
        .filter(article =>
            article.slug !== featuredArticle.slug
        )
        .slice(0, 3);

    recent.replaceChildren();

    latest.forEach(article => {
        recent.appendChild(
            buildCard(article, false)
        );
    });

    status.hidden = true;

})();