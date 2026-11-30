(() => {

    "use strict";

    const root = document.querySelector(".ew-faq");

    if (!root) return;

    const controls = document.getElementById("faq-controls");
    const search = document.getElementById("faq-search");
    const filters = document.getElementById("faq-filters");
    const results = document.getElementById("faq-results");
    const empty = document.getElementById("faq-empty");
    const list = document.getElementById("faq-question-list");

    if (
        !controls || !search || !filters ||
        !results || !empty || !list
    ) {
        return;
    }

    const items = [...list.querySelectorAll(".faq-item")];
    const groups = [...list.querySelectorAll(".faq-category")];
    const buttons = [...filters.querySelectorAll("button")];

    const registry = window.EMBERWOLF_FAQ;

    const normalize = value =>
        String(value || "")
            .normalize("NFKC")
            .toLocaleLowerCase("en")
            .replace(/\s+/g, " ")
            .trim();

    const registryIndex = new Map();

    if (
        registry &&
        registry.schemaVersion === 1 &&
        Array.isArray(registry.questions)
    ) {

        registry.questions.forEach(entry => {

            if (
                entry &&
                typeof entry.id === "string" &&
                Array.isArray(entry.keywords)
            ) {
                registryIndex.set(
                    entry.id,
                    entry.keywords
                        .filter(value => typeof value === "string")
                        .join(" ")
                );
            }
        });
    }

    const records = items.map(item => ({

        item,

        category: item.dataset.category,

        searchable: normalize(
            item.textContent + " " +
            (item.dataset.keywords || "") + " " +
            (registryIndex.get(item.id) || "")
        )
    }));

    let activeCategory = "all";

    function applyFilters() {

        const terms = normalize(search.value)
            .split(" ")
            .filter(Boolean);

        let count = 0;

        records.forEach(record => {

            const categoryMatch =
                activeCategory === "all" ||
                record.category === activeCategory;

            const textMatch = terms.every(term =>
                record.searchable.includes(term)
            );

            record.item.hidden =
                !(categoryMatch && textMatch);

            if (!record.item.hidden) {
                count++;
            }
        });

        groups.forEach(group => {

            group.hidden = ![
                ...group.querySelectorAll(".faq-item")
            ].some(item => !item.hidden);
        });

        buttons.forEach(button => {

            button.setAttribute(
                "aria-pressed",
                String(
                    button.dataset.category === activeCategory
                )
            );
        });

        results.textContent =
            count + (count === 1
                ? " question found"
                : " questions found");

        empty.hidden = count !== 0;

        const expand = document.getElementById("faq-expand");
        const collapse = document.getElementById("faq-collapse");

        expand.disabled = count === 0;
        collapse.disabled = count === 0;
    }

    function resetFilters(focusSearch = true) {

        search.value = "";
        activeCategory = "all";

        applyFilters();

        if (focusSearch) {
            search.focus();
        }
    }

    function expandVisible(open) {

        records.forEach(record => {

            if (!record.item.hidden) {
                record.item.open = open;
            }
        });
    }

    function revealQuestionFromHash() {

        let identifier;

        try {
            identifier = decodeURIComponent(
                window.location.hash.slice(1)
            );
        }
        catch {
            return;
        }

        if (!/^faq-[0-9]{3,6}$/.test(identifier)) {
            return;
        }

        const target = document.getElementById(identifier);

        if (!target || !target.classList.contains("faq-item")) {
            return;
        }

        resetFilters(false);

        target.open = true;

        window.requestAnimationFrame(() => {

            target.scrollIntoView({
                block: "start",
                behavior: "auto"
            });
        });
    }

    search.addEventListener("input", applyFilters);

    buttons.forEach(button => {

        button.addEventListener("click", () => {

            activeCategory = button.dataset.category;

            applyFilters();
        });
    });

    document.getElementById("faq-reset")
        .addEventListener("click", () => resetFilters());

    document.getElementById("faq-empty-reset")
        .addEventListener("click", () => resetFilters());

    document.getElementById("faq-expand")
        .addEventListener("click", () => expandVisible(true));

    document.getElementById("faq-collapse")
        .addEventListener("click", () => expandVisible(false));

    window.addEventListener(
        "hashchange",
        revealQuestionFromHash
    );

    controls.hidden = false;

    applyFilters();

    revealQuestionFromHash();

})();