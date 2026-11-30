(() => {

    "use strict";

    const root = document.querySelector(".ew-patch");

    if (!root) return;

    const copy = document.getElementById("patch-copy");
    const status = document.getElementById("patch-copy-status");

    if (copy && status) {

        copy.addEventListener("click", async () => {

            const url = copy.dataset.url;

            try {

                await navigator.clipboard.writeText(url);
                status.textContent = "Patch notes link copied.";

            } catch {

                status.textContent = "Patch notes link: " + url;
            }
        });
    }

    const data = window.EMBERWOLF_PATCHES;

    if (!data || !Array.isArray(data.releases)) {
        return;
    }

    const releases = data.releases
        .filter(entry =>
            entry &&
            entry.status === "published" &&
            typeof entry.slug === "string" &&
            /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/.test(entry.slug) &&
            typeof entry.date === "string"
        )
        .sort((a, b) =>
            b.date.localeCompare(a.date) ||
            a.slug.localeCompare(b.slug)
        );

    const index = releases.findIndex(
        entry => entry.slug === root.dataset.slug
    );

    if (index < 0) return;

    const pagination = document.getElementById(
        "patch-pagination"
    );

    if (!pagination) return;

    function makeLink(entry, label) {

        const link = document.createElement("a");

        link.href = entry.slug + ".html";

        link.textContent =
            label + "Version " + entry.version;

        return link;
    }

    if (releases[index + 1]) {

        pagination.appendChild(
            makeLink(
                releases[index + 1],
                "Older: "
            )
        );
    }

    if (releases[index - 1]) {

        pagination.appendChild(
            makeLink(
                releases[index - 1],
                "Newer: "
            )
        );
    }

})();