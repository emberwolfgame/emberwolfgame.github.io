(() => {

    "use strict";

    const root = document.querySelector(".ew-patches");

    if (!root) return;

    const releaseList = document.getElementById(
        "patches-release-list"
    );

    const data = window.EMBERWOLF_PATCHES;

    if (
        !data ||
        !Array.isArray(data.releases) ||
        !Array.isArray(data.stages) ||
        !Array.isArray(data.types)
    ) {

        releaseList.textContent =
            "Release history is temporarily unavailable.";

        return;
    }

    const search = document.getElementById("patches-search");
    const stage = document.getElementById("patches-stage");
    const sort = document.getElementById("patches-sort");
    const filters = document.getElementById("patches-filters");
    const results = document.getElementById("patches-results");
    const reset = document.getElementById("patches-reset");

    let selectedType = "all";

    function make(tag, className, value) {

        const node = document.createElement(tag);

        if (className) {
            node.className = className;
        }

        if (value !== undefined) {
            node.textContent = value;
        }

        return node;
    }

    function setText(id, value) {

        const node = document.getElementById(id);

        if (node && typeof value === "string") {
            node.textContent = value;
        }
    }

    function validDate(value) {

        if (
            typeof value !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(value)
        ) {
            return false;
        }

        const parsed = new Date(value + "T00:00:00Z");

        return !Number.isNaN(parsed.getTime()) &&
            parsed.toISOString().slice(0, 10) === value;
    }

    // Only approved, registered releases are rendered.

    const seen = new Set();

    const releases = data.releases.filter(entry => {

        if (
            !entry ||
            entry.status !== "published" ||
            typeof entry.slug !== "string" ||
            !/^[a-z0-9]+(?:[.-][a-z0-9]+)*$/.test(entry.slug) ||
            typeof entry.version !== "string" ||
            typeof entry.title !== "string" ||
            !validDate(entry.date) ||
            !data.stages.includes(entry.stage) ||
            !data.types.includes(entry.type) ||
            seen.has(entry.slug)
        ) {
            return false;
        }

        seen.add(entry.slug);

        return true;

    }).sort((a, b) =>
        b.date.localeCompare(a.date) ||
        a.slug.localeCompare(b.slug)
    );

    // =============================================
    // GAME AVAILABILITY
    // =============================================

    if (data.availability) {

        setText(
            "patches-availability-title",
            data.availability.title
        );

        setText(
            "patches-game-status",
            data.availability.status
        );

        setText(
            "patches-public-version",
            data.availability.publicVersion
        );

        setText(
            "patches-download-status",
            data.availability.downloads
        );

        setText(
            "patches-development-focus",
            data.availability.developmentFocus
        );
    }

    setText(
        "patches-latest-release",
        releases.length
            ? releases[0].version
            : "Not yet published"
    );

    // =============================================
    // FILTERS
    // =============================================

    data.stages.forEach(value => {

        const option = make("option", "", value);

        option.value = value;

        stage.appendChild(option);
    });

    const filterButtons = [];

    const typeOptions = [
        { value: "all", label: "All Releases" },
        ...data.types.map(value => ({
            value,
            label: value
        }))
    ];

    typeOptions.forEach(option => {

        const button = make(
            "button",
            "patches-filter",
            option.label
        );

        button.type = "button";

        button.setAttribute(
            "aria-pressed",
            String(option.value === selectedType)
        );

        button.addEventListener("click", () => {

            selectedType = option.value;

            updateFilters();
            render();
        });

        filters.appendChild(button);

        filterButtons.push({
            button,
            value: option.value
        });
    });

    function updateFilters() {

        filterButtons.forEach(item => {

            item.button.setAttribute(
                "aria-pressed",
                String(item.value === selectedType)
            );
        });
    }

    // =============================================
    // RELEASE CARDS
    // =============================================

    function buildRelease(entry) {

        const card = make(
            "article",
            "patches-release-card"
        );

        const label = make(
            "p",
            "patches-release-label",
            entry.type.toUpperCase()
        );

        const heading = make("h3");

        const headingLink = make(
            "a",
            "",
            "Version " + entry.version
        );

        headingLink.href =
            "patches/" + entry.slug + ".html";

        heading.appendChild(headingLink);

        const title = make(
            "p",
            "patches-release-title",
            entry.title
        );

        const metadata = make(
            "div",
            "patches-release-meta"
        );

        const date = make(
            "time",
            "",
            new Intl.DateTimeFormat("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
                timeZone: "UTC"
            }).format(
                new Date(entry.date + "T00:00:00Z")
            )
        );

        date.dateTime = entry.date;

        metadata.append(
            date,
            make("span", "", entry.stage)
        );

        if (typeof entry.availability === "string") {

            metadata.appendChild(
                make(
                    "span",
                    "",
                    entry.availability
                )
            );
        }

        const summary = make(
            "p",
            "patches-release-summary",
            entry.summary || ""
        );

        card.append(
            label,
            heading,
            title,
            metadata,
            summary
        );

        if (
            entry.compatibility &&
            entry.compatibility.playerData === "Full Reset"
        ) {

            card.appendChild(
                make(
                    "p",
                    "patches-player-notice",
                    "Important: This build requires a full player data reset."
                )
            );
        }

        const link = make(
            "a",
            "patches-read-link",
            "Read patch notes \u2192"
        );

        link.href = headingLink.getAttribute("href");

        link.setAttribute(
            "aria-label",
            "Read patch notes for version " + entry.version
        );

        card.appendChild(link);

        return card;
    }

    // =============================================
    // SEARCH AND SORT
    // =============================================

    function render() {

        const query = search.value
            .trim()
            .toLowerCase();

        const visible = releases.filter(entry => {

            const typeMatch =
                selectedType === "all" ||
                entry.type === selectedType;

            const stageMatch =
                stage.value === "all" ||
                entry.stage === stage.value;

            const searchable = [
                entry.version,
                entry.title,
                entry.summary,
                entry.stage,
                entry.type,
                entry.availability,
                entry.buildId,
                ...(Array.isArray(entry.tags)
                    ? entry.tags
                    : []),
                JSON.stringify(entry.changes || {})
            ].filter(Boolean)
             .join(" ")
             .toLowerCase();

            const searchMatch = query
                .split(/\s+/)
                .every(word =>
                    searchable.includes(word)
                );

            return typeMatch &&
                stageMatch &&
                searchMatch;
        });

        visible.sort((a, b) => {

            return sort.value === "oldest"
                ? a.date.localeCompare(b.date) ||
                    a.slug.localeCompare(b.slug)
                : b.date.localeCompare(a.date) ||
                    a.slug.localeCompare(b.slug);
        });

        results.textContent =
            visible.length +
            (visible.length === 1
                ? " release"
                : " releases");

        reset.hidden =
            !query &&
            selectedType === "all" &&
            stage.value === "all" &&
            sort.value === "newest";

        releaseList.replaceChildren();

        if (!visible.length) {

            const empty = make(
                "div",
                "patches-empty"
            );

            const ornament = make(
                "div",
                "patches-empty-symbol",
                "\u25C6"
            );

            ornament.setAttribute(
                "aria-hidden",
                "true"
            );

            const heading = make(
                "h3",
                "",
                releases.length
                    ? "No matching releases"
                    : "The First Chapter Awaits"
            );

            const message = make(
                "p",
                "",
                releases.length
                    ? "Try another search or clear your filters."
                    : "Official patch notes will appear here as validated game builds are approved for public documentation."
            );

            empty.append(
                ornament,
                heading,
                message
            );

            if (!releases.length) {

                const roadmap = make(
                    "a",
                    "patches-read-link",
                    "Follow the Development Roadmap \u2192"
                );

                roadmap.href = "roadmap.html";

                empty.appendChild(roadmap);
            }

            releaseList.appendChild(empty);

            return;
        }

        visible.forEach(entry => {

            releaseList.appendChild(
                buildRelease(entry)
            );
        });
    }

    search.addEventListener("input", render);
    stage.addEventListener("change", render);
    sort.addEventListener("change", render);

    reset.addEventListener("click", () => {

        search.value = "";
        stage.value = "all";
        sort.value = "newest";
        selectedType = "all";

        updateFilters();
        render();

        search.focus();
    });

    render();

})();