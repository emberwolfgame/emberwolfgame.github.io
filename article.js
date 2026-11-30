(() => {
    "use strict";

    const root = document.querySelector(".ew-article");

    if (!root) return;

    const copy = document.getElementById("article-copy");
    const status = document.getElementById("article-copy-status");

    if (copy && status) {

        copy.addEventListener("click", async () => {

            const url = copy.dataset.url;

            try {

                await navigator.clipboard.writeText(url);

                status.textContent = "Article link copied.";

            } catch {

                status.textContent = "Article link: " + url;

            }
        });
    }

    const registry = window.EMBERWOLF_NEWS;

    if (!registry || !Array.isArray(registry.articles)) {
        return;
    }

    const articles = registry.articles
        .filter(article =>
            article.status === "published" &&
            /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(article.slug)
        )
        .sort((a, b) =>
            b.date.localeCompare(a.date) ||
            a.slug.localeCompare(b.slug)
        );

    const current = articles.find(
        article => article.slug === root.dataset.slug
    );

    if (!current) return;

    function makeLink(article, prefix = "") {

        const link = document.createElement("a");

        link.className = "article-related-link";
        link.href = article.slug + ".html";
        link.textContent = prefix + article.title;

        return link;
    }

    const related = document.getElementById("article-related");

    if (related) {

        const others = articles.filter(
            article => article.slug !== current.slug
        );

        const sameCategory = others.filter(
            article => article.category === current.category
        );

        const differentCategory = others.filter(
            article => article.category !== current.category
        );

        [...sameCategory, ...differentCategory]
            .slice(0, 2)
            .forEach(article => {
                related.appendChild(makeLink(article));
            });
    }

    const pagination = document.getElementById(
        "article-pagination"
    );

    const position = articles.findIndex(
        article => article.slug === current.slug
    );

    if (pagination) {

        if (articles[position + 1]) {

            pagination.appendChild(
                makeLink(
                    articles[position + 1],
                    "Older: "
                )
            );
        }

        if (articles[position - 1]) {

            pagination.appendChild(
                makeLink(
                    articles[position - 1],
                    "Newer: "
                )
            );
        }
    }

})();
