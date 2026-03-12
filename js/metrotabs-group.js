(function (blocks, element, editor, i18n) {
    var createElement = element.createElement;
    var __ = i18n.__;
    var useBlockProps = editor.useBlockProps;
    var InnerBlocks = editor.InnerBlocks;

    blocks.registerBlockType('getbutterfly/gb-tab-group', {
        apiVersion: 3,
        title: 'Metro Tabs: Tab Group',
        icon: 'index-card',
        category: 'widgets',
        description: __('A group of tabs. Add "Metro Tabs: Tab Item" blocks inside.', 'metro-tabs'),

        attributes: {},

        edit: function (props) {
            var blockProps = useBlockProps({
                className: 'metrotabs-group',
            });

            return createElement('div', blockProps,
                createElement(InnerBlocks, {
                    allowedBlocks: ['getbutterfly/gb-tab-block'],
                    placeholder: __('Add Metro Tabs: Tab Item blocks here.', 'metro-tabs'),
                    template: [
                        ['getbutterfly/gb-tab-block', { title: 'Tab 1' }],
                        ['getbutterfly/gb-tab-block', { title: 'Tab 2' }],
                    ],
                })
            );
        },

        save: function () {
            var blockProps = useBlockProps.save({
                className: 'metrotabs-group',
            });

            return createElement('div', blockProps,
                createElement(InnerBlocks.Content)
            );
        },
    });
})(
    window.wp.blocks,
    window.wp.element,
    window.wp.blockEditor,
    window.wp.i18n
);
