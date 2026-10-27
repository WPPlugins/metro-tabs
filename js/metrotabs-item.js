(function (blocks, element, editor, components, i18n) {
    var el = element.createElement;

    var __ = i18n.__;
    var createElement = element.createElement;
    var InspectorControls = editor.InspectorControls;
    var RichText = editor.RichText;
    var InnerBlocks = editor.InnerBlocks;
    var useBlockProps = editor.useBlockProps;

    blocks.registerBlockType('getbutterfly/gb-tab-block', {
        edit: function (props) {
            var blockProps = useBlockProps();

            return createElement('div', blockProps,
                [
                    createElement(InspectorControls, { key: 'inspector' },
                        createElement(components.PanelBody, { title: __('Tab', 'metro-tabs') },
                            createElement(components.TextControl, {
                                __nextHasNoMarginBottom: true,
                                __next40pxDefaultSize: true,
                                label: __('Icon (Dashicon name)', 'metro-tabs'),
                                help: __('Optional, e.g. "star-filled" or "admin-home". Shown before the tab label.', 'metro-tabs'),
                                value: props.attributes.icon,
                                onChange: function (icon) {
                                    props.setAttributes({ icon: icon.replace(/^dashicons-/, '').trim() });
                                },
                            })
                        )
                    ),
                    createElement(wp.blockEditor.RichText, {
                        key: 'title',
                        tagName: 'h3',
                        value: props.attributes.title,
                        className: 'gb-tab-item',
                        onChange: function (content) {
                            props.setAttributes({ title: content });
                        },
                        placeholder: __('Tab Item Header', 'metro-tabs'),
                    }),
                    createElement('div', {
                        key: 'content',
                        className: 'gb-tab-content',
                    },
                        createElement(wp.blockEditor.InnerBlocks, {
                            placeholder: __('Add blocks to tab content...', 'metro-tabs'),
                        })
                    ),
                ]);
        },

        save: function (props) {
            return createElement('div', {},
                [
                    createElement(wp.blockEditor.RichText.Content, {
                        tagName: 'h3',
                        class: 'gb-tab-item',
                        value: props.attributes.title
                    }),
                    createElement('div', {
                        className: 'gb-tab-content',
                    },
                        createElement(wp.blockEditor.InnerBlocks.Content)
                    )
                ]);
        },

        // Saved while the generated wp-block-* class was injected, with the tab body as raw HTML.
        deprecated: [
            {
                apiVersion: 3,
                attributes: {
                    title: {
                        type: 'string',
                    },
                    icon: {
                        type: 'string',
                        default: '',
                    },
                    content: {
                        type: 'string',
                        source: 'html',
                        selector: '.gb-tab-content',
                    },
                },
                save: function (props) {
                    return createElement('div', useBlockProps.save(),
                        [
                            createElement(wp.blockEditor.RichText.Content, {
                                tagName: 'h3',
                                class: 'gb-tab-item',
                                value: props.attributes.title
                            }),
                            createElement('div', {
                                className: 'gb-tab-content',
                                dangerouslySetInnerHTML: { __html: props.attributes.content || '' },
                            })
                        ]);
                },
                migrate: function (attributes, innerBlocks) {
                    var content = attributes.content || '';
                    var nextAttributes = {
                        title: attributes.title,
                        icon: attributes.icon || '',
                    };

                    if (content.trim() === '') {
                        return [nextAttributes, innerBlocks];
                    }

                    var trimmed = content.trim();
                    var inner = /^\[[A-Za-z][\w-]*(?:\s[^\]]*)?\]$/.test(trimmed)
                        ? blocks.createBlock('core/shortcode', { text: trimmed })
                        : blocks.createBlock('core/html', { content: content });

                    return [nextAttributes, innerBlocks.concat([inner])];
                },
            },
        ],

    });
}(
    window.wp.blocks,
    window.wp.element,
    window.wp.blockEditor,
    window.wp.components,
    window.wp.i18n
));
