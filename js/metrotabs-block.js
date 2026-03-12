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

    var simpleTabsBlock = document.createElement('div');
    simpleTabsBlock.className = 'simple-tabs-block';

    var tabUl = document.createElement('ul');
    var wrappersToRemove = [];
    var slugs = [];

    for (var i = 0; i < tabItems.length; i++) {
        var tabItem = tabItems[i];
        var slug = idPrefix + slugify(tabItem.textContent);
        slugs.push(slug);

        var li = document.createElement('li');
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'metrotabs-tab-trigger';
        btn.setAttribute('data-pane-id', slug);
        btn.textContent = tabItem.textContent;
        li.appendChild(btn);
        tabUl.appendChild(li);

        wrappersToRemove.push(tabItem.closest('div'));
        tabItem.parentNode.removeChild(tabItem);
    }

    simpleTabsBlock.appendChild(tabUl);

    for (var j = 0; j < tabContents.length; j++) {
        var tabContent = tabContents[j];
        var div = document.createElement('div');
        div.id = slugs[j];
        div.className = 'tab-pane';
        div.innerHTML = tabContent.innerHTML;
        simpleTabsBlock.appendChild(div);
        tabContent.parentNode.removeChild(tabContent);
    }

    container.insertBefore(simpleTabsBlock, container.firstChild);

    wrappersToRemove.forEach(function (w) {
        if (w && w.parentNode && w !== container) {
            w.parentNode.removeChild(w);
        }
    });

    initSimpleTabs(simpleTabsBlock);
}

function slugify(text) {
    return text.toString().toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '')
        .replace(/\-\-+/g, '-');
}

function initSimpleTabs(container) {
    var tabs = container.querySelectorAll('ul > li > .metrotabs-tab-trigger');
    var tabPanes = container.querySelectorAll('.tab-pane');

    function activateTab(tab) {
        if (!tab) return;

        tabs.forEach(function (t) { t.classList.remove('active'); });
        tabPanes.forEach(function (p) { p.style.display = 'none'; });

        tab.classList.add('active');
        var activePaneId = tab.getAttribute('data-pane-id');
        var activePane = activePaneId ? container.querySelector('#' + activePaneId) : null;
        if (activePane) {
            activePane.style.display = 'block';
        }
    }

    tabs.forEach(function (tab) {
        tab.addEventListener('click', function (event) {
            event.preventDefault();
            activateTab(tab);
        });
    });

    function checkHash() {
        var hash = window.location.hash;
        if (hash) {
            var paneId = hash.substring(1);
            var activeTab = container.querySelector('ul > li > .metrotabs-tab-trigger[data-pane-id="' + paneId + '"]');
            activateTab(activeTab);
        } else if (tabs.length > 0) {
            activateTab(tabs[0]);
        }
    }

    checkHash();
    window.addEventListener('hashchange', checkHash);
}
