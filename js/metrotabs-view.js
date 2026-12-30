const storageKey = (index) => `metrotabs:${location.pathname}:${index}`;

const initGroup = (group, groupIndex) => {
    const tabs = [...group.querySelectorAll(':scope > .metro-tabs-block > [role="tablist"] > [role="tab"]')];
    const headings = [...group.querySelectorAll(':scope > .metro-tabs-block > .metrotabs-accordion-heading > button')];
    const panels = tabs.map((tab) => group.querySelector(`#${CSS.escape(tab.getAttribute('aria-controls'))}`));
    const vertical = group.classList.contains('is-vertical');
    const breakpoint = Number(group.dataset.accordion);
    const accordionQuery = breakpoint > 0 ? matchMedia(`(width < ${breakpoint}px)`) : null;

    const isAccordion = () => accordionQuery?.matches ?? false;

    const select = (index, { focus = false, fromUser = false } = {}) => {
        tabs.forEach((tab, i) => {
            const selected = i === index;

            tab.classList.toggle('active', selected);
            tab.setAttribute('aria-selected', selected);
            tab.tabIndex = selected ? 0 : -1;
            headings[i].setAttribute('aria-expanded', selected);
            panels[i].hidden = !selected;
        });

        if (focus) {
            tabs[index].focus();
        }

        if (fromUser && group.dataset.updateUrl === '1') {
            history.replaceState(null, '', `#${panels[index].id}`);
        }

        if (fromUser && group.dataset.remember === '1') {
            try {
                localStorage.setItem(storageKey(groupIndex), panels[index].id);
            } catch {
                // The visitor blocks storage
            }
        }
    };

    const indexFor = (id) => panels.findIndex((panel) => panel.id === id);

    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => select(index, { fromUser: true }));
        tab.addEventListener('keydown', (event) => {
            const keys = vertical
                ? { ArrowDown: 1, ArrowUp: -1 }
                : { ArrowRight: 1, ArrowLeft: -1 };
            const target = event.key === 'Home' ? 0
                : event.key === 'End' ? tabs.length - 1
                    : keys[event.key] !== undefined ? (index + keys[event.key] + tabs.length) % tabs.length
                        : null;

            if (target !== null) {
                event.preventDefault();
                select(target, { focus: true, fromUser: true });
            }
        });
    });

    // One panel open at a time, like the tabs; clicking the open heading collapses it.
    headings.forEach((heading, index) => {
        heading.addEventListener('click', () => {
            if (heading.getAttribute('aria-expanded') === 'true') {
                heading.setAttribute('aria-expanded', 'false');
                panels[index].hidden = true;
                return;
            }

            select(index, { fromUser: true });
        });
    });

    const applyMode = () => {
        const accordion = isAccordion();

        group.dataset.mode = accordion ? 'accordion' : 'tabs';
        panels.forEach((panel) => panel.setAttribute('role', accordion ? 'region' : 'tabpanel'));

        // Leaving accordion mode: keep exactly one panel visible.
        if (!accordion) {
            select(Math.max(0, tabs.findIndex((tab) => tab.classList.contains('active'))));
        }
    };

    const fromHash = () => {
        const hash = location.hash.slice(1);
        // Titles in Cyrillic, Greek, Chinese etc. have encoded ids, in lower case
        let index = indexFor(hash.toLowerCase());

        if (index === -1) {
            try {
                index = indexFor(decodeURIComponent(hash));
            } catch {
                // Not a valid encoded hash, so not one of ours
            }
        }

        if (index > -1) {
            select(index);
        }
    };

    if (group.dataset.remember === '1') {
        try {
            const remembered = indexFor(localStorage.getItem(storageKey(groupIndex)) ?? '');

            if (remembered > -1) {
                select(remembered);
            }
        } catch {
            // The visitor blocks storage
        }
    }

    fromHash();
    applyMode();
    accordionQuery?.addEventListener('change', applyMode);
    addEventListener('hashchange', fromHash);
};

document.querySelectorAll('.metrotabs-group').forEach(initGroup);
