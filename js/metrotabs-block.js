document.addEventListener("DOMContentLoaded", function () {
    var groupIndex = 0;

    // 1. Init each .metrotabs-group (multiple tab groups on the page)
    var groups = document.querySelectorAll('.metrotabs-group');
    groups.forEach(function (container) {
        initTabsInContainer(container, 'metrotabs-g' + groupIndex + '-');
        groupIndex += 1;
    });

    // 2. Backward compatibility: tab items not inside a group (single group behavior)
    var orphanItems = document.querySelectorAll('.gb-tab-item');
    var orphanList = Array.prototype.filter.call(orphanItems, function (el) {
        return !el.closest('.metrotabs-group');
    });
    if (orphanList.length > 0) {
        var wrapper = document.createElement('div');
        wrapper.className = 'metrotabs-group metrotabs-group-legacy';
        var firstBlock = orphanList[0].parentNode;
        firstBlock.parentNode.insertBefore(wrapper, firstBlock);
        for (var o = 0; o < orphanList.length; o++) {
            wrapper.appendChild(orphanList[o].parentNode);
        }
        initTabsInContainer(wrapper, 'metrotabs-legacy-');
    }
});

function initTabsInContainer(container, idPrefix) {
    var tabItems = container.querySelectorAll('.gb-tab-item');
    var tabContents = container.querySelectorAll('.gb-tab-content');

    if (tabItems.length === 0 || tabItems.length !== tabContents.length) {
        return;
    }

    var metroTabsBlock = document.createElement('div');
    metroTabsBlock.className = 'metro-tabs-block';

    var tabUl = document.createElement('ul');
    tabUl.setAttribute('role', 'tablist');
    tabUl.setAttribute('aria-orientation', 'horizontal');

    var wrappersToRemove = [];
    var slugs = [];
    var tabIds = [];

    for (var i = 0; i < tabItems.length; i++) {
        var tabItem = tabItems[i];
        var slug = idPrefix + slugify(tabItem.textContent);
        var tabId = slug + '-tab';
        slugs.push(slug);
        tabIds.push(tabId);

        var li = document.createElement('li');
        li.setAttribute('role', 'presentation');

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'metrotabs-tab-trigger';
        btn.setAttribute('role', 'tab');
        btn.setAttribute('id', tabId);
        btn.setAttribute('aria-selected', 'false');
        btn.setAttribute('aria-controls', slug);
        btn.setAttribute('tabindex', '-1');
        btn.textContent = tabItem.textContent;
        li.appendChild(btn);
        tabUl.appendChild(li);

        wrappersToRemove.push(tabItem.closest('div'));
        tabItem.parentNode.removeChild(tabItem);
    }

    metroTabsBlock.appendChild(tabUl);

    for (var j = 0; j < tabContents.length; j++) {
        var tabContent = tabContents[j];
        var div = document.createElement('div');
        div.id = slugs[j];
        div.className = 'tab-pane';
        div.setAttribute('role', 'tabpanel');
        div.setAttribute('aria-labelledby', tabIds[j]);
        div.setAttribute('tabindex', '0');
        div.innerHTML = tabContent.innerHTML;
        metroTabsBlock.appendChild(div);
        tabContent.parentNode.removeChild(tabContent);
    }

    container.insertBefore(metroTabsBlock, container.firstChild);

    wrappersToRemove.forEach(function (w) {
        if (w && w.parentNode && w !== container) {
            w.parentNode.removeChild(w);
        }
    });

    initMetroTabs(metroTabsBlock);
}

function slugify(text) {
    return text.toString().toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '')
        .replace(/\-\-+/g, '-');
}

function initMetroTabs(container) {
    var tabs = Array.prototype.slice.call(
        container.querySelectorAll('[role="tab"]')
    );
    var tabPanes = container.querySelectorAll('[role="tabpanel"]');

    function activateTab(tab, setFocus) {
        if (!tab) return;

        // Deactivate all tabs
        tabs.forEach(function (t) {
            t.classList.remove('active');
            t.setAttribute('aria-selected', 'false');
            t.setAttribute('tabindex', '-1');
        });

        // Hide all panels
        tabPanes.forEach(function (p) { p.style.display = 'none'; });

        // Activate the selected tab
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        tab.setAttribute('tabindex', '0');

        var activePaneId = tab.getAttribute('aria-controls');
        var activePane = activePaneId ? container.querySelector('#' + CSS.escape(activePaneId)) : null;
        if (activePane) {
            activePane.style.display = 'block';
        }

        if (setFocus) {
            tab.focus();
        }
    }

    // Click handler
    tabs.forEach(function (tab) {
        tab.addEventListener('click', function (event) {
            event.preventDefault();
            activateTab(tab, true);
        });
    });

    // Keyboard navigation (WAI-ARIA Tabs pattern)
    tabs.forEach(function (tab) {
        tab.addEventListener('keydown', function (event) {
            var key = event.key;
            var index = tabs.indexOf(tab);
            var newTab = null;

            if (key === 'ArrowRight') {
                newTab = tabs[(index + 1) % tabs.length];
            } else if (key === 'ArrowLeft') {
                newTab = tabs[(index - 1 + tabs.length) % tabs.length];
            } else if (key === 'Home') {
                newTab = tabs[0];
            } else if (key === 'End') {
                newTab = tabs[tabs.length - 1];
            }

            if (newTab) {
                event.preventDefault();
                activateTab(newTab, true);
            }
        });
    });

    function checkHash() {
        var hash = window.location.hash;
        if (hash) {
            var paneId = hash.substring(1);
            var activeTab = container.querySelector('[role="tab"][aria-controls="' + CSS.escape(paneId) + '"]');
            activateTab(activeTab, false);
        } else if (tabs.length > 0) {
            activateTab(tabs[0], false);
        }
    }

    checkHash();
    window.addEventListener('hashchange', checkHash);
}
