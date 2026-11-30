(() => {

    "use strict";

    const data = window.EMBERWOLF_ROADMAP;
    const container = document.getElementById(
        "roadmap-milestones"
    );

    if (!container) return;

    if (!data || !Array.isArray(data.milestones)) {

        container.textContent =
            "Roadmap information is temporarily unavailable.";

        return;

    }

    const statusLabels = {

        reached: "Initial milestone reached",
        current: "Current focus",
        planned: "Planned",
        future: "Future milestone",
        vision: "Long-term vision"

    };

    function createElement(tag, className, content) {

        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (content !== undefined) {
            element.textContent = content;
        }

        return element;

    }

    // Update publication date.

    const updated = document.getElementById(
        "roadmap-updated"
    );

    if (updated && data.updated) {

        const date = new Date(
            data.updated + "T12:00:00Z"
        );

        if (!Number.isNaN(date.getTime())) {

            updated.dateTime = data.updated;

            updated.textContent =
                new Intl.DateTimeFormat("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    timeZone: "UTC"
                }).format(date);

        }

    }

    // Update current development focus.

    if (data.focus) {

        const title = document.getElementById(
            "roadmap-focus-title"
        );

        const description = document.getElementById(
            "roadmap-focus-description"
        );

        const items = document.getElementById(
            "roadmap-focus-items"
        );

        if (title) {
            title.textContent = data.focus.title;
        }

        if (description) {
            description.textContent =
                data.focus.description;
        }

        if (items && Array.isArray(data.focus.items)) {

            items.replaceChildren();

            data.focus.items.forEach(item => {

                items.appendChild(
                    createElement("li", "", item)
                );

            });

        }

    }

    // Render milestone timeline.

    container.replaceChildren();

    data.milestones.forEach(milestone => {

        const validStatus =
            Object.prototype.hasOwnProperty.call(
                statusLabels,
                milestone.status
            );

        const status = validStatus
            ? milestone.status
            : "planned";

        const row = createElement(
            "article",
            "roadmap-milestone status-" + status
        );

        row.id = milestone.id;

        const marker = createElement(
            "div",
            "roadmap-marker",
            milestone.number
        );

        marker.setAttribute("aria-hidden", "true");

        const card = createElement(
            "div",
            "roadmap-milestone-card"
        );

        const label = createElement(
            "p",
            "roadmap-milestone-status",
            statusLabels[status]
        );

        const title = createElement(
            "h3",
            "",
            milestone.title
        );

        const description = createElement(
            "p",
            "roadmap-milestone-description",
            milestone.description
        );

        card.append(
            label,
            title,
            description
        );

        if (
            Array.isArray(milestone.objectives) &&
            milestone.objectives.length
        ) {

            const details = createElement(
                "details",
                "roadmap-objectives"
            );

            const summary = createElement(
                "summary",
                "",
                "Milestone objectives"
            );

            const list = createElement("ul");

            milestone.objectives.forEach(objective => {

                list.appendChild(
                    createElement("li", "", objective)
                );

            });

            details.append(summary, list);

            card.appendChild(details);

        }

        row.append(marker, card);

        container.appendChild(row);

    });

})();
