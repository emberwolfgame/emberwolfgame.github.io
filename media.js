(() => {

    "use strict";

    const root = document.querySelector(".ew-media");

    if (!root) return;

    const data = window.EMBERWOLF_MEDIA;

    const gallery = document.getElementById("media-gallery");

    if (
        !data ||
        !Array.isArray(data.categories) ||
        !Array.isArray(data.assets)
    ) {
        gallery.textContent =
            "The media collection is temporarily unavailable.";

        return;
    }

    const search = document.getElementById("media-search");
    const sort = document.getElementById("media-sort");
    const filters = document.getElementById("media-filters");
    const results = document.getElementById("media-results");
    const reset = document.getElementById("media-reset");

    const featuredSection = document.getElementById(
        "media-featured-section"
    );

    const featuredGrid = document.getElementById(
        "media-featured"
    );

    const viewer = document.getElementById("media-viewer");

    const viewerImage = document.getElementById(
        "media-viewer-image"
    );

    const viewerTitle = document.getElementById(
        "media-viewer-title"
    );

    const viewerDescription = document.getElementById(
        "media-viewer-description"
    );

    const viewerAuthenticity = document.getElementById(
        "media-viewer-authenticity"
    );

    const viewerMetadata = document.getElementById(
        "media-viewer-metadata"
    );

    const viewerDownload = document.getElementById(
        "media-viewer-download"
    );

    const viewerCounter = document.getElementById(
        "media-viewer-counter"
    );

    const previous = document.getElementById(
        "media-viewer-previous"
    );

    const next = document.getElementById(
        "media-viewer-next"
    );

    const close = document.getElementById(
        "media-viewer-close"
    );

    let selectedCategory = "all";
    let visibleAssets = [];
    let viewerAssets = [];
    let viewerIndex = 0;
    let previousFocus = null;
    let previousOverflow = "";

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

    // Only approved local image paths are accepted.
    // Prevent path traversal and executable URLs.

    function validImagePath(value) {

        return typeof value === "string" &&
            /^assets\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_.-]+\.(?:webp|png|jpe?g|avif)$/i.test(value) &&
            !value.includes("..");
    }

    // External video links are deliberately limited
    // to supported HTTPS hosting providers.

    function validVideoUrl(value) {

        try {

            const url = new URL(value);

            const hosts = [
                "youtube.com",
                "www.youtube.com",
                "youtu.be",
                "vimeo.com",
                "www.vimeo.com"
            ];

            return url.protocol === "https:" &&
                !url.username &&
                !url.password &&
                !url.port &&
                hosts.includes(url.hostname);

        } catch {

            return false;
        }
    }

    function validDate(value) {

        if (
            typeof value !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(value)
        ) {
            return false;
        }

        const date = new Date(value + "T00:00:00Z");

        return !Number.isNaN(date.getTime()) &&
            date.toISOString().slice(0, 10) === value;
    }

    const seen = new Set();

    const assets = data.assets.filter(asset => {

        if (
            !asset ||
            asset.status !== "published" ||
            typeof asset.id !== "string" ||
            !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(asset.id) ||
            seen.has(asset.id) ||
            typeof asset.title !== "string" ||
            !asset.title.trim() ||
            typeof asset.description !== "string" ||
            !data.categories.includes(asset.category) ||
            !Array.isArray(data.authenticityLabels) ||
            !data.authenticityLabels.includes(asset.authenticity) ||
            !validDate(asset.date)
        ) {
            return false;
        }

        if (asset.type === "image") {

            if (
                !validImagePath(asset.source) ||
                typeof asset.alt !== "string" ||
                !asset.alt.trim() ||
                !Number.isInteger(asset.width) ||
                !Number.isInteger(asset.height) ||
                asset.width <= 0 ||
                asset.height <= 0
            ) {
                return false;
            }

        } else if (asset.type === "video") {

            if (!validVideoUrl(asset.source)) {
                return false;
            }

        } else {

            return false;
        }

        seen.add(asset.id);

        return true;
    });

    const categoryDetails = {

        "Gameplay": {
            title: "Gameplay Screenshots",
            emptyTitle: "A World Taking Shape",
            description:
                "Official gameplay screenshots will be added as the redesigned game experience becomes available."
        },

        "Development": {
            title: "Development Media",
            emptyTitle: "Behind the Scenes",
            description:
                "Approved work-in-progress material will appear here as development continues."
        },

        "Concept Art": {
            title: "Concept Artwork",
            emptyTitle: "From Imagination to Reality",
            description:
                "Approved concept artwork and illustrative designs will be added here."
        },

        "Branding": {
            title: "Official Branding",
            emptyTitle: "Our Visual Identity",
            description:
                "Official Emberwolf logos, icons, and brand assets will be available here."
        },

        "Promotional": {
            title: "Promotional Media",
            emptyTitle: "Share the Adventure",
            description:
                "Approved banners, wallpapers, and promotional graphics will appear here."
        },

        "Videos": {
            title: "Trailers & Videos",
            emptyTitle: "The Story Is Unfolding",
            description:
                "Official trailers, gameplay demonstrations, and development showcases will appear here."
        }
    };

    // =============================================
    // CATEGORY FILTERS
    // =============================================

    const filterButtons = [];

    const categories = [
        { value: "all", label: "All Media" },
        ...data.categories.map(value => ({
            value,
            label: value
        }))
    ];

    categories.forEach(category => {

        const button = make(
            "button",
            "media-filter",
            category.label
        );

        button.type = "button";

        button.addEventListener("click", () => {

            selectedCategory = category.value;

            updateFilters();
            render();
        });

        filters.appendChild(button);

        filterButtons.push({
            button,
            value: category.value
        });
    });

    function updateFilters() {

        filterButtons.forEach(item => {

            item.button.setAttribute(
                "aria-pressed",
                String(item.value === selectedCategory)
            );
        });
    }

    // =============================================
    // MEDIA CARDS
    // =============================================

    function buildCard(asset, collection) {

        const card = make("article", "media-card");

        let preview;

        if (asset.type === "image") {

            preview = make("button", "media-card-preview");

            preview.type = "button";

            preview.setAttribute(
                "aria-label",
                "Enlarge " + asset.title
            );

            preview.addEventListener("click", () => {
                openViewer(asset, collection);
            });

        } else {

            preview = make("a", "media-card-preview");

            preview.href = asset.source;
            preview.target = "_blank";
            preview.rel = "noopener noreferrer";

            preview.setAttribute(
                "aria-label",
                "Watch " + asset.title + " on external website"
            );
        }

        const imagePath = validImagePath(asset.thumbnail)
            ? asset.thumbnail
            : asset.type === "image"
                ? asset.source
                : null;

        if (imagePath) {

            const image = make("img");

            image.src = imagePath;
            image.alt = asset.alt || asset.title;
            image.loading = "lazy";
            image.decoding = "async";

            if (asset.type === "image") {

                image.width = asset.width;
                image.height = asset.height;
            }

            image.addEventListener("error", () => {

                preview.replaceChildren(
                    make(
                        "span",
                        "media-preview-fallback",
                        "Preview unavailable"
                    )
                );
            });

            preview.appendChild(image);

        } else {

            preview.appendChild(
                make(
                    "span",
                    "media-preview-fallback",
                    "Watch video"
                )
            );
        }

        preview.appendChild(
            make(
                "span",
                "media-preview-label",
                asset.type === "image"
                    ? "View image"
                    : "Watch video"
            )
        );

        const body = make("div", "media-card-body");

        body.append(
            make(
                "p",
                "media-authenticity",
                asset.authenticity
            ),
            make("h3", "", asset.title),
            make(
                "p",
                "media-description",
                asset.description
            )
        );

        const metadata = [];

        if (asset.buildVersion) {
            metadata.push("Build " + asset.buildVersion);
        }

        if (asset.type === "image") {
            metadata.push(
                asset.width + " x " + asset.height
            );
        }

        if (metadata.length) {

            body.appendChild(
                make(
                    "p",
                    "media-card-meta",
                    metadata.join(" | ")
                )
            );
        }

        if (
            asset.type === "image" &&
            asset.downloadable === true
        ) {

            const download = make(
                "a",
                "media-download",
                "Download " + asset.source.split(".").pop().toUpperCase()
            );

            download.href = asset.source;
            download.download = "";

            body.appendChild(download);
        }

        card.append(preview, body);

        return card;
    }

    // =============================================
    // ACCESSIBLE IMAGE VIEWER
    // =============================================

    function openViewer(asset, collection) {

        viewerAssets = collection.filter(
            item => item.type === "image"
        );

        viewerIndex = viewerAssets.findIndex(
            item => item.id === asset.id
        );

        if (viewerIndex < 0) return;

        if (typeof viewer.showModal !== "function") {

            window.open(
                asset.source,
                "_blank",
                "noopener,noreferrer"
            );

            return;
        }

        if (viewer.open) return;

        previousFocus = document.activeElement;
        previousOverflow = document.body.style.overflow;

        updateViewer();

        viewer.showModal();

        document.body.style.overflow = "hidden";

        close.focus();
    }

    function updateViewer() {

        const asset = viewerAssets[viewerIndex];

        if (!asset) return;

        viewerImage.src = asset.source;
        viewerImage.alt = asset.alt;

        viewerTitle.textContent = asset.title;

        viewerDescription.textContent =
            asset.description;

        viewerAuthenticity.textContent =
            asset.authenticity;

        const format = asset.source
            .split(".")
            .pop()
            .toUpperCase();

        const metadata = [
            format,
            asset.width + " x " + asset.height
        ];

        if (asset.buildVersion) {
            metadata.push("Build " + asset.buildVersion);
        }

        viewerMetadata.textContent =
            metadata.join(" | ");

        viewerCounter.textContent =
            (viewerIndex + 1) +
            " / " +
            viewerAssets.length;

        previous.disabled = viewerIndex === 0;

        next.disabled =
            viewerIndex === viewerAssets.length - 1;

        viewerDownload.hidden =
            asset.downloadable !== true;

        if (asset.downloadable === true) {

            viewerDownload.href = asset.source;
            viewerDownload.textContent =
                "Download " + format;

        } else {

            viewerDownload.removeAttribute("href");
        }
    }

    function moveViewer(direction) {

        const target = viewerIndex + direction;

        if (
            target < 0 ||
            target >= viewerAssets.length
        ) {
            return;
        }

        viewerIndex = target;

        updateViewer();
    }

    previous.addEventListener("click", () => {
        moveViewer(-1);
    });

    next.addEventListener("click", () => {
        moveViewer(1);
    });

    close.addEventListener("click", () => {
        viewer.close();
    });

    viewer.addEventListener("keydown", event => {

        if (event.key === "ArrowLeft") {

            event.preventDefault();
            moveViewer(-1);

        } else if (event.key === "ArrowRight") {

            event.preventDefault();
            moveViewer(1);
        }
    });

    viewer.addEventListener("click", event => {

        if (event.target !== viewer) return;

        const rect = viewer.getBoundingClientRect();

        const outside =
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom;

        if (outside) {
            viewer.close();
        }
    });

    viewer.addEventListener("close", () => {

        document.body.style.overflow =
            previousOverflow;

        viewerImage.removeAttribute("src");
        viewerImage.alt = "";

        viewerAssets = [];

        if (previousFocus && previousFocus.isConnected) {

            previousFocus.focus();

        } else {

            search.focus();
        }

        previousFocus = null;
    });

    // =============================================
    // FEATURED COLLECTION
    // =============================================

    const featuredAssets = assets
        .filter(asset => asset.featured === true)
        .sort((a, b) =>
            b.date.localeCompare(a.date) ||
            a.title.localeCompare(b.title)
        )
        .slice(0, 3);

    if (featuredAssets.length) {

        featuredSection.hidden = false;

        featuredGrid.classList.toggle(
            "media-featured-single",
            featuredAssets.length === 1
        );

        featuredAssets.forEach(asset => {

            featuredGrid.appendChild(
                buildCard(asset, featuredAssets)
            );
        });
    }

    // =============================================
    // SEARCH, FILTER AND SORT
    // =============================================

    function getVisibleAssets() {

        const query = search.value
            .trim()
            .toLowerCase();

        return assets.filter(asset => {

            const categoryMatch =
                selectedCategory === "all" ||
                asset.category === selectedCategory;

            const searchable = [

                asset.title,
                asset.description,
                asset.category,
                asset.authenticity,
                asset.buildVersion,
                ...(Array.isArray(asset.tags)
                    ? asset.tags
                    : [])

            ].filter(Boolean)
             .join(" ")
             .toLowerCase();

            const searchMatch = query
                .split(/\s+/)
                .every(word =>
                    searchable.includes(word)
                );

            return categoryMatch && searchMatch;

        }).sort((a, b) => {

            if (sort.value === "title") {

                return a.title.localeCompare(b.title) ||
                    a.id.localeCompare(b.id);
            }

            if (sort.value === "oldest") {

                return a.date.localeCompare(b.date) ||
                    a.title.localeCompare(b.title);
            }

            return b.date.localeCompare(a.date) ||
                a.title.localeCompare(b.title);
        });
    }

    function emptyPanel(title, description) {

        const empty = make("div", "media-empty");

        const ornament = make(
            "div",
            "media-empty-symbol",
            "\u25C6"
        );

        ornament.setAttribute(
            "aria-hidden",
            "true"
        );

        empty.append(
            ornament,
            make("h3", "", title),
            make("p", "", description)
        );

        return empty;
    }

    function buildCategory(category, collection) {

        const details = categoryDetails[category];

        const section = make(
            "section",
            "media-category"
        );

        section.appendChild(
            make("h2", "", details.title)
        );

        const group = collection.filter(
            asset => asset.category === category
        );

        if (!group.length) {

            section.appendChild(
                emptyPanel(
                    details.emptyTitle,
                    details.description
                )
            );

            return section;
        }

        const grid = make("div", "media-grid");

        group.forEach(asset => {

            grid.appendChild(
                buildCard(asset, collection)
            );
        });

        section.appendChild(grid);

        return section;
    }

    function render() {

        visibleAssets = getVisibleAssets();

        results.textContent =
            visibleAssets.length +
            (visibleAssets.length === 1
                ? " media asset"
                : " media assets");

        reset.hidden =
            selectedCategory === "all" &&
            !search.value.trim() &&
            sort.value === "newest";

        gallery.replaceChildren();

        if (search.value.trim()) {

            if (!visibleAssets.length) {

                gallery.appendChild(
                    emptyPanel(
                        "No Matching Media",
                        "Try another search or clear your filters."
                    )
                );

                return;
            }

            const grid = make("div", "media-grid");

            visibleAssets.forEach(asset => {

                grid.appendChild(
                    buildCard(asset, visibleAssets)
                );
            });

            gallery.appendChild(grid);

            return;
        }

        const displayedCategories =
            selectedCategory === "all"
                ? (assets.length
                    ? data.categories.filter(category =>
                        visibleAssets.some(asset =>
                            asset.category === category
                        )
                    )
                    : data.categories)
                : [selectedCategory];

        displayedCategories.forEach(category => {

            if (!categoryDetails[category]) return;

            gallery.appendChild(
                buildCategory(category, visibleAssets)
            );
        });
    }

    search.addEventListener("input", render);
    sort.addEventListener("change", render);

    reset.addEventListener("click", () => {

        selectedCategory = "all";
        search.value = "";
        sort.value = "newest";

        updateFilters();
        render();

        search.focus();
    });

    document.getElementById(
        "media-branding-filter"
    ).addEventListener("click", () => {

        selectedCategory = "Branding";
        search.value = "";

        updateFilters();
        render();

        document.getElementById(
            "media-collection"
        ).scrollIntoView({
            block: "start"
        });

        const brandingButton = filterButtons.find(
            item => item.value === "Branding"
        );

        if (brandingButton) {
            brandingButton.button.focus({
                preventScroll: true
            });
        }
    });

    updateFilters();
    render();

})();

// BEGIN EMBERWOLF PRESS CLIPBOARD

(() => {

    "use strict";

    const status = document.getElementById(
        "media-copy-status"
    );

    document.querySelectorAll(
        "[data-media-copy]"
    ).forEach(button => {

        button.addEventListener("click", async () => {

            const source = document.getElementById(
                button.dataset.mediaCopy
            );

            if (!source) return;

            const value = source.innerText.trim();

            const originalLabel = button.textContent;

            let copied = false;

            try {

                await navigator.clipboard.writeText(value);
                copied = true;

            } catch {

                const field = document.createElement(
                    "textarea"
                );

                field.value = value;
                field.style.position = "fixed";
                field.style.opacity = "0";

                document.body.appendChild(field);

                field.select();

                try {

                    copied = document.execCommand("copy");

                } catch {

                    copied = false;

                } finally {

                    field.remove();
                }
            }

            button.focus();

            if (copied) {

                button.textContent = "Copied!";

                if (status) {
                    status.textContent = "Copied to clipboard.";
                }

                setTimeout(() => {

                    button.textContent = originalLabel;

                }, 1500);

            } else {

                if (status) {

                    status.textContent =
                        "Copy unavailable. Select and copy the text manually.";
                }
            }
        });
    });

})();

// END EMBERWOLF PRESS CLIPBOARD