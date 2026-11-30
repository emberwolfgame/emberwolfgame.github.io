(() => {

    "use strict";

    const root = document.querySelector(".ew-founders");

    if (!root) return;

    const legacyList = document.getElementById(
        "founder-legacy-list"
    );

    const adventurerList = document.getElementById(
        "founder-adventurer-list"
    );

    const status = document.getElementById(
        "founder-registry-status"
    );

    if (!legacyList || !adventurerList || !status) {
        return;
    }

    const data = window.EMBERWOLF_FOUNDERS;

    const allowedTiers = new Set([
        "legacy-founder",
        "founding-adventurer"
    ]);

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

    function unavailable() {

        legacyList.replaceChildren();
        adventurerList.replaceChildren();

        status.hidden = false;

        status.textContent =
            "Founder recognition information is temporarily unavailable.";
    }

    if (
        !data ||
        data.schemaVersion !== 1 ||
        data.recognitionPolicy !== "lasting-recognition" ||
        !Array.isArray(data.founders)
    ) {
        unavailable();
        return;
    }

    const seenIds = new Set();
    const seenNames = new Set();

    function validFounder(founder) {

        if (
            !founder ||
            typeof founder !== "object" ||
            Array.isArray(founder)
        ) {
            return false;
        }

        const keys = Object.keys(founder).sort();

        if (
            JSON.stringify(keys) !==
            JSON.stringify(["displayName", "id", "tier"])
        ) {
            return false;
        }

        if (
            typeof founder.id !== "string" ||
            !/^fr-[a-f0-9]{32}$/.test(founder.id) ||
            typeof founder.displayName !== "string" ||
            founder.displayName.length < 1 ||
            founder.displayName.length > 40 ||
            founder.displayName !== founder.displayName.trim() ||
            /[<>\u0000-\u001f\u007f]/.test(founder.displayName) ||
            !allowedTiers.has(founder.tier)
        ) {
            return false;
        }

        const nameKey = founder.displayName
            .normalize("NFKC")
            .toLowerCase();

        if (
            seenIds.has(founder.id) ||
            seenNames.has(nameKey)
        ) {
            return false;
        }

        seenIds.add(founder.id);
        seenNames.add(nameKey);

        return true;
    }

    if (!data.founders.every(validFounder)) {

        unavailable();

        return;
    }

    const alphabetically = (a, b) =>
        a.displayName.localeCompare(
            b.displayName,
            "en",
            {
                sensitivity: "base",
                numeric: true
            }
        );

    function renderTier(
        container,
        tier,
        emptyTitle,
        emptyDescription
    ) {

        const founders = data.founders
            .filter(founder => founder.tier === tier)
            .sort(alphabetically);

        container.replaceChildren();

        if (!founders.length) {

            const empty = make(
                "div",
                "founder-empty"
            );

            empty.append(
                make("p", "", emptyTitle),
                make("span", "", emptyDescription)
            );

            container.appendChild(empty);

            return;
        }

        const grid = make(
            "ul",
            "founder-name-grid"
        );

        grid.setAttribute(
            "aria-label",
            tier === "legacy-founder"
                ? "Legacy Founders"
                : "Founding Adventurers"
        );

        founders.forEach(founder => {

            const card = make(
                "li",
                "founder-name-card"
            );

            const emblem = make(
                "span",
                "founder-name-emblem",
                "\u25C6"
            );

            emblem.setAttribute(
                "aria-hidden",
                "true"
            );

            const name = make(
                "span",
                "founder-display-name",
                founder.displayName
            );

            const label = make(
                "span",
                "founder-name-label",
                tier === "legacy-founder"
                    ? "Legacy Founder"
                    : "Founding Adventurer"
            );

            card.append(
                emblem,
                name,
                label
            );

            grid.appendChild(card);
        });

        container.appendChild(grid);
    }

    renderTier(
        legacyList,
        "legacy-founder",
        "Their stories are yet to be written.",
        "No public Legacy Founder recognition entries yet."
    );

    renderTier(
        adventurerList,
        "founding-adventurer",
        "The adventure is just beginning.",
        "No public Founding Adventurer recognition entries yet."
    );

    status.hidden = true;

})();