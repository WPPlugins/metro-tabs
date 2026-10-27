(function (blocks, element, editor, components, i18n) {
    const { createElement: el, Fragment } = element;
    const { __ } = i18n;
    const { useBlockProps, InnerBlocks, InspectorControls } = editor;
    const { PanelBody, SelectControl, ToggleControl, RangeControl } = components;
    const { createBlock, cloneBlock } = blocks;

    blocks.registerBlockType('getbutterfly/gb-tab-group', {
        edit({ attributes, setAttributes }) {
            const blockProps = useBlockProps({
                className: `metrotabs-group${attributes.orientation === 'vertical' ? ' is-vertical' : ''}`,
            });

            return el(
                Fragment,
                null,
                el(
                    InspectorControls,
                    null,
                    el(
                        PanelBody,
                        { title: __('Tabs', 'metro-tabs') },
                        el(SelectControl, {
                            __nextHasNoMarginBottom: true,
                            __next40pxDefaultSize: true,
                            label: __('Orientation', 'metro-tabs'),
                            value: attributes.orientation,
                            options: [
                                { label: __('Horizontal', 'metro-tabs'), value: 'horizontal' },
                                { label: __('Vertical', 'metro-tabs'), value: 'vertical' },
                            ],
                            onChange: (orientation) => setAttributes({ orientation }),
                        }),
                        el(ToggleControl, {
                            __nextHasNoMarginBottom: true,
                            label: __('Accordion on small screens', 'metro-tabs'),
                            checked: attributes.accordionBreakpoint > 0,
                            onChange: (on) => setAttributes({ accordionBreakpoint: on ? 600 : 0 }),
                        }),
                        attributes.accordionBreakpoint > 0 && el(RangeControl, {
                            __nextHasNoMarginBottom: true,
                            __next40pxDefaultSize: true,
                            label: __('Switch to accordion below (px)', 'metro-tabs'),
                            value: attributes.accordionBreakpoint,
                            min: 320,
                            max: 1200,
                            step: 10,
                            onChange: (accordionBreakpoint) => setAttributes({ accordionBreakpoint }),
                        }),
                        el(SelectControl, {
                            __nextHasNoMarginBottom: true,
                            __next40pxDefaultSize: true,
                            label: __('Panel animation', 'metro-tabs'),
                            help: __('Turned off automatically for visitors who prefer reduced motion.', 'metro-tabs'),
                            value: attributes.animation,
                            options: [
                                { label: __('None', 'metro-tabs'), value: 'none' },
                                { label: __('Fade', 'metro-tabs'), value: 'fade' },
                                { label: __('Slide', 'metro-tabs'), value: 'slide' },
                            ],
                            onChange: (animation) => setAttributes({ animation }),
                        })
                    ),
                    el(
                        PanelBody,
                        { title: __('Links', 'metro-tabs'), initialOpen: false },
                        el(ToggleControl, {
                            __nextHasNoMarginBottom: true,
                            label: __('Update the address bar when a tab is opened', 'metro-tabs'),
                            help: __('Makes every tab shareable with a #link.', 'metro-tabs'),
                            checked: attributes.updateUrl,
                            onChange: (updateUrl) => setAttributes({ updateUrl }),
                        }),
                        el(ToggleControl, {
                            __nextHasNoMarginBottom: true,
                            label: __('Remember the last opened tab', 'metro-tabs'),
                            help: __('Stored in the visitor\'s browser for this page.', 'metro-tabs'),
                            checked: attributes.remember,
                            onChange: (remember) => setAttributes({ remember }),
                        })
                    )
                ),
                el(
                    'div',
                    blockProps,
                    el(InnerBlocks, {
                        allowedBlocks: ['getbutterfly/gb-tab-block'],
                        placeholder: __('Add Metro Tabs: Tab Item blocks here.', 'metro-tabs'),
                        template: [
                            ['getbutterfly/gb-tab-block', { title: 'Tab 1' }],
                            ['getbutterfly/gb-tab-block', { title: 'Tab 2' }],
                        ],
                    })
                )
            );
        },

        save() {
            return el('div', useBlockProps.save({ className: 'metrotabs-group' }), el(InnerBlocks.Content));
        },

        transforms: {
            to: [
                {
                    type: 'block',
                    blocks: ['core/tabs'],
                    transform: (attributes, innerBlocks) => createBlock('core/tabs', {}, [
                        createBlock('core/tab-list'),
                        createBlock('core/tab-panels', {}, innerBlocks.map((item) => createBlock(
                            'core/tab-panel',
                            { label: item.attributes.title ?? '' },
                            item.innerBlocks.map((block) => cloneBlock(block))
                        ))),
                    ]),
                },
            ],
            from: [
                {
                    type: 'block',
                    blocks: ['core/tabs'],
                    transform: (attributes, innerBlocks) => {
                        const panels = innerBlocks.find((block) => block.name === 'core/tab-panels')?.innerBlocks ?? [];

                        return createBlock('getbutterfly/gb-tab-group', {}, panels.map((panel) => createBlock(
                            'getbutterfly/gb-tab-block',
                            { title: panel.attributes.label ?? '' },
                            panel.innerBlocks.map((block) => cloneBlock(block))
                        )));
                    },
                },
            ],
        },
    });
})(
    window.wp.blocks,
    window.wp.element,
    window.wp.blockEditor,
    window.wp.components,
    window.wp.i18n
);
