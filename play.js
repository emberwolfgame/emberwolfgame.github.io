(() => {

    "use strict";

    const root = document.querySelector(".ew-play");

    if (!root) return;

    const data = window.EMBERWOLF_PLAY;

    const download = document.getElementById(
        "play-download-button"
    );

    // Phase 11A must never enable public downloads.
    // Release gating will be implemented in Phase 11B.

    download.disabled = true;

    function make(tag, className, value) {

        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (value !== undefined) {
            element.textContent = String(value);
        }

        return element;
    }

    function setText(id, value, fallback) {

        const element = document.getElementById(id);

        if (!element) return;

        element.textContent =
            typeof value === "string" && value.trim()
                ? value
                : fallback;
    }

    function formatBytes(bytes) {

        if (
            !Number.isSafeInteger(bytes) ||
            bytes <= 0
        ) {
            return "To be determined";
        }

        const units = ["B", "KB", "MB", "GB", "TB"];

        let size = bytes;
        let unit = 0;

        while (
            size >= 1024 &&
            unit < units.length - 1
        ) {

            size /= 1024;
            unit++;
        }

        return size.toFixed(unit === 0 ? 0 : 1) +
            " " + units[unit];
    }

    if (
        !data ||
        data.schemaVersion !== 1 ||
        !data.availability ||
        !data.launcher ||
        !data.services ||
        !data.requirements ||
        !data.playtesting
    ) {

        setText(
            "play-download-message",
            "Game availability information is temporarily unavailable.",
            "Downloads are unavailable."
        );

        return;
    }

    // =============================================
    // GAME AVAILABILITY
    // =============================================

    const availability = data.availability;
    const launcher = data.launcher;

    setText(
        "play-hero-status",
        availability.heroLabel,
        "Currently in Development"
    );

    setText(
        "play-launcher-version",
        launcher.version,
        "Not yet released"
    );

    setText(
        "play-game-version",
        availability.publicGameVersion,
        "Not yet released"
    );

    setText(
        "play-release-channel",
        availability.releaseChannel,
        "Not yet available"
    );

    setText(
        "play-access",
        availability.access,
        "Unavailable"
    );

    setText(
        "play-download-size",
        formatBytes(launcher.sizeBytes),
        "To be determined"
    );

    setText(
        "play-download-message",
        availability.downloadEnabled === true
            ? "Download activation is pending release verification."
            : availability.message,
        "Public downloads are not yet available."
    );

    setText(
        "play-package-filename",
        launcher.filename,
        "Not yet published"
    );

    setText(
        "play-package-date",
        launcher.releaseDate,
        "Not yet published"
    );

    setText(
        "play-package-checksum",
        launcher.sha256,
        "Not yet published"
    );

    setText(
        "play-package-signature",
        launcher.signatureStatus,
        "Not yet published"
    );

    // =============================================
    // SERVICE STATUS
    // =============================================

    const services = data.services;

    const serviceList = document.getElementById(
        "play-service-list"
    );

    serviceList.replaceChildren();

    const statusClasses = {

        "Operational": "operational",
        "Degraded": "degraded",
        "Disruption": "disruption",
        "Maintenance": "maintenance",
        "Unavailable": "unavailable",
        "Not Monitored": "unknown",
        "Unknown": "unknown"
    };

    if (Array.isArray(services.items)) {

        services.items.forEach(service => {

            if (
                !service ||
                typeof service.name !== "string"
            ) {
                return;
            }

            const configuredStatus =
                Object.prototype.hasOwnProperty.call(
                    statusClasses,
                    service.status
                )
                    ? service.status
                    : "Unknown";

            // Without verified monitoring, do not
            // display operational service claims.

            const checkedAt = Date.parse(service.checkedAt || "");
            const age = Date.now() - checkedAt;

            const fresh =
                Number.isFinite(age) &&
                age >= -60000 &&
                age <= 86400000;

            const status =
                fresh
                    ? configuredStatus
                    : configuredStatus === "Unavailable"
                        ? "Unavailable"
                        : "Not Monitored";

            const row = make(
                "div",
                "play-service-row"
            );

            const name = make(
                "span",
                "play-service-name",
                service.name
            );

            const statusContainer = make(
                "span",
                "play-service-state"
            );

            const dot = make(
                "span",
                "play-service-dot " +
                    statusClasses[status]
            );

            dot.setAttribute(
                "aria-hidden",
                "true"
            );

            statusContainer.append(
                dot,
                make("span", "", status)
            );

            row.append(
                name,
                statusContainer
            );

            serviceList.appendChild(row);
        });
    }

    if (!serviceList.children.length) {

        serviceList.textContent =
            "Verified service information is unavailable.";
    }

    setText(
        "play-status-disclaimer",
        "Live monitoring is not enabled. Manually verified service reports expire after 24 hours.",
        ""
    );

    setText(
        "play-status-updated",
        services.lastChecked && Number.isFinite(Date.parse(services.lastChecked)) ? "Last manual report: " + new Date(services.lastChecked).toLocaleString() : "No verified live status information.",
        ""
    );

    // =============================================
    // SYSTEM REQUIREMENTS
    // =============================================

    const requirements = data.requirements;

    const table = document.getElementById(
        "play-requirements-body"
    );

    table.replaceChildren();

    if (Array.isArray(requirements.items)) {

        requirements.items.forEach(item => {

            if (
                !item ||
                typeof item.component !== "string"
            ) {
                return;
            }

            const row = make("tr");

            const component = make(
                "th",
                "",
                item.component
            );

            component.scope = "row";

            row.append(
                component,
                make(
                    "td",
                    "",
                    item.minimum || "Pending validation"
                ),
                make(
                    "td",
                    "",
                    item.recommended || "Pending validation"
                )
            );

            table.appendChild(row);
        });
    }

    if (!table.children.length) {

        const row = make("tr");

        const cell = make(
            "td",
            "",
            "Requirements pending validation."
        );

        cell.colSpan = 3;

        row.appendChild(cell);
        table.appendChild(row);
    }

    setText(
        "play-requirements-note",
        requirements.note,
        "Official system requirements remain pending."
    );

    // =============================================
    // PLAYTESTING
    // =============================================

    setText(
        "play-testing-status",
        data.playtesting.status,
        "Not Currently Recruiting"
    );

    setText(
        "play-testing-description",
        data.playtesting.description,
        "Follow official community announcements."
    );

    // =============================================
    // PLAYER NOTICES
    // =============================================

    const noticeSection = document.getElementById(
        "play-notice-section"
    );

    const notices = document.getElementById(
        "play-notices"
    );

    if (Array.isArray(data.notices)) {

        const active = data.notices.filter(notice =>
            notice &&
            notice.active === true &&
            typeof notice.title === "string" &&
            typeof notice.message === "string"
        );

        notices.replaceChildren();

        active.forEach(notice => {

            const card = make(
                "article",
                "play-notice"
            );

            if (notice.type === "info") {

                card.classList.add(
                    "play-notice-information"
                );
            }

            card.append(
                make(
                    "p",
                    "play-notice-label",
                    notice.label || "Player Information"
                ),
                make(
                    "h3",
                    "",
                    notice.title
                ),
                make(
                    "p",
                    "",
                    notice.message
                )
            );

            if (notice.note) {

                card.appendChild(
                    make(
                        "p",
                        "play-notice-note",
                        notice.note
                    )
                );
            }

            notices.appendChild(card);
        });

        noticeSection.hidden = active.length === 0;
    }

})();


// BEGIN EMBERWOLF RELEASE GATE

(() => {

    "use strict";

    const data = window.EMBERWOLF_PLAY;
    const patches = window.EMBERWOLF_PATCHES;

    const button = document.getElementById(
        "play-download-button"
    );

    const message = document.getElementById(
        "play-download-message"
    );

    if (!button || !message) return;

    // Always fail closed.

    button.disabled = true;

    const labels = {
        "In Development": "Download Not Yet Available",
        "Restricted Playtesting": "Authorized Playtesters Only",
        "Maintenance": "Temporarily Unavailable",
        "Public Alpha": "Download Alpha Launcher",
        "Public Beta": "Download Beta Launcher",
        "Public Release": "Download Emberwolf Launcher"
    };

    const publicStages = {
        "Public Alpha": "Alpha",
        "Public Beta": "Beta",
        "Public Release": "Production"
    };

    if (
        !data ||
        data.schemaVersion !== 1 ||
        !data.availability ||
        !data.launcher
    ) {
        return;
    }

    const availability = data.availability;
    const launcher = data.launcher;

    if (availability.downloadEnabled !== true) {

        button.textContent =
            availability.state === "Maintenance" ||
            availability.state === "Restricted Playtesting"
                ? labels[availability.state]
                : "Download Not Yet Available";

        return;
    }

    function reject() {

        button.disabled = true;

        button.textContent =
            "Download Temporarily Unavailable";

        message.textContent =
            "Release verification information is incomplete or inconsistent.";
    }

    function eligibleUrl() {

        const stage = publicStages[availability.state];

        if (
            !stage ||
            availability.downloadEnabled !== true ||
            availability.access !== "Public" ||
            typeof availability.publicGameVersion !== "string" ||
            !availability.publicGameVersion.trim() ||
            availability.releaseChannel !== stage ||
            launcher.platform !== "Windows PC" ||
            launcher.approved !== true ||
            launcher.verified !== true ||
            typeof launcher.version !== "string" ||
            !/^[0-9A-Za-z]+[0-9A-Za-z.+_-]{0,99}$/.test(
                launcher.version
            ) ||
            !/^[a-fA-F0-9]{64}$/.test(launcher.sha256 || "") ||
            !/^[a-zA-Z0-9][a-zA-Z0-9_.-]*\.(exe|msi|zip)$/i.test(
                launcher.filename || ""
            ) ||
            !Number.isSafeInteger(launcher.sizeBytes) ||
            launcher.sizeBytes <= 0 ||
            !/^\d{4}-\d{2}-\d{2}$/.test(launcher.releaseDate || "") ||
            typeof launcher.signatureStatus !== "string" ||
            !launcher.signatureStatus.trim() ||
            !patches ||
            !Array.isArray(patches.releases)
        ) {
            return null;
        }

        const matches = patches.releases.filter(release =>
            release &&
            release.version === availability.publicGameVersion
        );

        if (
            matches.length !== 1 ||
            matches[0].status !== "published" ||
            matches[0].availability !== "Public" ||
            matches[0].stage !== stage
        ) return null;

        try {

            const url = new URL(launcher.downloadUrl);

            if (
                url.protocol !== "https:" ||
                url.username ||
                url.password ||
                url.port ||
                url.search ||
                url.hash ||
                url.hostname !== launcher.approvedHost ||
                !url.hostname.includes(".")
            ) {
                return null;
            }

            return url;

        } catch {
            return null;
        }
    }

    const url = eligibleUrl();

    if (!url) {
        reject();
        return;
    }

    button.disabled = false;

    button.textContent = labels[availability.state];

    message.textContent = availability.message;

    button.addEventListener("click", () => {

        const destination = eligibleUrl();

        if (!destination) {
            reject();
            return;
        }

        window.location.assign(destination.href);
    });

})();

// END EMBERWOLF RELEASE GATE