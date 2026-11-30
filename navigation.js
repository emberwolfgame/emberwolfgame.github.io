(() => {
    const nav = document.querySelector(".ew-navigation-v2");

    if (!nav) return;

    const toggle = nav.querySelector(".ew-menu-toggle");
    const dropdowns = Array.from(
        nav.querySelectorAll(".ew-dropdown")
    );

    if (!toggle) return;

    nav.classList.add("js-ready");

    function setMenu(open) {
        nav.classList.toggle("menu-open", open);
        toggle.setAttribute("aria-expanded", String(open));

        if (!open) {
            dropdowns.forEach(item => item.open = false);
        }
    }

    toggle.addEventListener("click", () => {
        setMenu(!nav.classList.contains("menu-open"));
    });

    dropdowns.forEach(dropdown => {
        dropdown.addEventListener("toggle", () => {
            if (!dropdown.open) return;

            dropdowns.forEach(other => {
                if (other !== dropdown) other.open = false;
            });
        });
    });

    document.addEventListener("click", event => {
        dropdowns.forEach(dropdown => {
            if (!dropdown.contains(event.target)) {
                dropdown.open = false;
            }
        });
    });

    document.addEventListener("keydown", event => {
        if (event.key !== "Escape") return;

        const openDropdown = dropdowns.find(
            dropdown => dropdown.open
        );

        if (openDropdown) {
            openDropdown.open = false;
            openDropdown.querySelector("summary").focus();
            return;
        }

        if (nav.classList.contains("menu-open")) {
            setMenu(false);
            toggle.focus();
        }
    });

    const mobile = window.matchMedia("(max-width: 850px)");

    mobile.addEventListener("change", () => {
        setMenu(false);
    });

})();
