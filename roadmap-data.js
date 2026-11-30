/* =========================================
   EMBERWOLF PUBLIC ROADMAP DATA

   Update milestone statuses here.

   Supported status values:
   reached
   current
   planned
   future
   vision

   Update the date whenever publishing
   an approved roadmap revision.
   ========================================= */

window.EMBERWOLF_ROADMAP = {

    updated: "2026-11-29",

    focus: {

        title: "Production Foundations",

        description:
            "Transitioning from the initial working prototype toward a more reliable, cohesive production experience.",

        items: [
            "Production redesign",
            "Launcher and build reliability",
            "Core gameplay presentation",
            "Initial skill progression",
            "Persistent world foundations"
        ]

    },

    milestones: [

        {
            id: "concept-prototype",
            number: "01",
            title: "Concept & Prototype",
            status: "reached",
            description:
                "Establish the vision, core technical foundation, and initial gameplay prototype.",
            objectives: [
                "Establish the game identity and vision",
                "Develop the initial gameplay prototype",
                "Explore core technical foundations",
                "Evaluate early gameplay concepts"
            ]
        },

        {
            id: "production-foundations",
            number: "02",
            title: "Production Foundations",
            status: "current",
            description:
                "Redesign the core experience and establish dependable development and release infrastructure.",
            objectives: [
                "Improve launcher and connection reliability",
                "Establish validated build and release workflows",
                "Redesign the core player experience",
                "Prepare character creation and world entry",
                "Establish initial gameplay foundations"
            ]
        },

        {
            id: "core-gameplay",
            number: "03",
            title: "Core Gameplay Implementation",
            status: "planned",
            description:
                "Integrate initial combat, skill progression, inventory, professions, and environmental systems.",
            objectives: [
                "Initial individual skill progression",
                "Core combat and encounter systems",
                "Inventory and equipment",
                "Professions, gathering, and crafting",
                "Environmental simulation",
                "Initial Legacy foundations"
            ]
        },

        {
            id: "initial-playable-experience",
            number: "04",
            title: "Initial Playable Experience",
            status: "planned",
            description:
                "Develop Ashwick and the initial progression experience into a cohesive playable environment.",
            objectives: [
                "Starting settlement experience",
                "Character introduction and world entry",
                "Initial progression opportunities",
                "Early encounters and exploration",
                "Integrated gameplay validation"
            ]
        },

        {
            id: "closed-playtesting",
            number: "05",
            title: "Closed Playtesting",
            status: "future",
            description:
                "Invite selected testers to evaluate functionality, stability, and gameplay when readiness requirements are satisfied.",
            objectives: [
                "Controlled playtesting access",
                "Gameplay and usability feedback",
                "Bug identification and reporting",
                "Stability and reliability evaluation"
            ]
        },

        {
            id: "world-expansion",
            number: "06",
            title: "World & Content Expansion",
            status: "future",
            description:
                "Expand available content, encounters, professions, regions, and multiplayer opportunities.",
            objectives: [
                "Additional world content",
                "Expanded progression opportunities",
                "New encounters and discoveries",
                "Additional cooperative experiences",
                "Expanded professions and crafting"
            ]
        },

        {
            id: "public-testing",
            number: "07",
            title: "Public Testing",
            status: "future",
            description:
                "Gradually broaden access when stability, security, and readiness requirements are satisfied.",
            objectives: [
                "Broader testing access",
                "Multiplayer stability evaluation",
                "Gameplay balancing and refinement",
                "Operational readiness testing"
            ]
        },

        {
            id: "official-release",
            number: "08",
            title: "Official Release & Beyond",
            status: "vision",
            description:
                "Establish a sustainable, persistent multiplayer experience supported by ongoing development.",
            objectives: [
                "Release readiness validation",
                "Persistent multiplayer operations",
                "Ongoing world and content development",
                "Long-term community support"
            ]
        }

    ]

};
