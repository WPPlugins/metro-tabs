(function (blocks, element, editor, components, i18n) {
    var el = element.createElement;

    var __ = i18n.__;
    var createElement = element.createElement;
    var InspectorControls = editor.InspectorControls;
    var RichText = editor.RichText;
    var InnerBlocks = editor.InnerBlocks;
    var useBlockProps = editor.useBlockProps;

    blocks.registerBlockType('getbutterfly/gb-tab-block', {
        apiVersion: 3,
        title: 'Metro Tabs: Tab Item',
        icon: 'welcome-widgets-menus',
        category: 'widgets',

        attributes: {
            title: {
                type: 'string',
            },
        },

        edit: function (props) {
            var blockProps = useBlockProps();

            return createElement('div', blockProps,
                [
                    createElement(wp.blockEditor.RichText, {
                        tagName: 'h3',
                        value: props.attributes.title,
                        class: 'gb-tab-item',
                        onChange: function (content) {
                            props.setAttributes({ title: content });
                        },
                        placeholder: __('Tab Item Header', 'metro-tabs'),
                    }),
                    createElement('div', {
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
        }

    });
}(
    window.wp.blocks,
    window.wp.element,
    window.wp.blockEditor,
    window.wp.components,
    window.wp.i18n
));
