(() => {

    "use strict";

    const root = document.querySelector(".support-page main");
    const data = window.EMBERWOLF_SUPPORT;

    if (!root || !data || data.schemaVersion !== 1) {
        return;
    }

    const cards = [...root.querySelectorAll(".tier")];
    const milestones = [...root.querySelectorAll(".milestone")];

    if (
        !Array.isArray(data.tiers) ||
        !Array.isArray(data.fundingGoals) ||
        cards.length !== 4 ||
        milestones.length !== 6 ||
        data.tiers.length !== cards.length ||
        data.fundingGoals.length !== milestones.length
    ) {
        return;
    }

    const normalize = value =>
        value.replace(/\s+/g, " ").trim();

    const expected = [
        ["ember-supporter", "Ember Supporter", 3, "#B87333"],
        ["hearthkeeper", "Hearthkeeper", 5, "#DEDAD6"],
        ["founding-adventurer", "Founding Adventurer", 10, "#F4A261"],
        ["legacy-founder", "Legacy Founder", 25, "#D4AF37"]
    ];

    const validText = value =>
        typeof value === "string" &&
        value.trim().length > 0 &&
        value.length <= 500 &&
        !/[<>]/.test(value);

    const validTiers = data.tiers.every((tier, index) => {

        const entry = expected[index];

        return tier &&
            tier.id === entry[0] &&
            tier.name === entry[1] &&
            tier.monthlyPrice === entry[2] &&
            tier.color === entry[3] &&
            Array.isArray(tier.benefits) &&
            tier.benefits.length > 0 &&
            tier.benefits.length <= 20 &&
            tier.benefits.every(validText) &&
            cards[index].querySelector("h3") &&
            normalize(
                cards[index].querySelector("h3").textContent
            ) === tier.name &&
            cards[index].querySelector("ul");
    });

    let previous = 0;

    const validGoals = data.fundingGoals.every((goal, index) => {

        if (
            !goal ||
            goal.id !== "milestone-" + String(index + 1).padStart(2, "0") ||
            !Number.isSafeInteger(goal.monthlyTarget) ||
            goal.monthlyTarget <= previous ||
            !validText(goal.label)
        ) {
            return false;
        }

        previous = goal.monthlyTarget;

        return true;
    });

    if (!validTiers || !validGoals) return;

    cards.forEach((card, index) => {

        const tier = data.tiers[index];
        const list = card.querySelector("ul");

        const existing = [...list.querySelectorAll("li")]
            .map(item => normalize(item.textContent));

        if (
            JSON.stringify(existing) ===
            JSON.stringify(tier.benefits)
        ) {
            return;
        }

        const items = tier.benefits.map(benefit => {

            const item = document.createElement("li");

            item.textContent = benefit;

            return item;
        });

        list.replaceChildren(...items);
    });

    milestones.forEach((milestone, index) => {

        const goal = data.fundingGoals[index];

        const existing = normalize(milestone.textContent);

        const amount = existing.match(/\$\s*(\d+)(?:\.00)?/);

        if (amount) {

            const label = normalize(
                existing.replace(amount[0], "")
            ).replace(/^[: -]+|[: -]+$/g, "");

            if (
                Number(amount[1]) === goal.monthlyTarget &&
                label === goal.label
            ) {
                return;
            }
        }

        const price = document.createElement("strong");
        const label = document.createElement("span");

        price.textContent = "$" + goal.monthlyTarget;
        label.textContent = goal.label;

        milestone.replaceChildren(
            price,
            document.createTextNode(" "),
            label
        );
    });

})();