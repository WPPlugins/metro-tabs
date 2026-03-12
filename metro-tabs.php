<?php
/**
 * Plugin Name: Metro Tabs - Responsive Tabs Block
 * Plugin URI: https://getbutterfly.com/wordpress-plugins/metro-tabs/
 * Description: Add responsive tab blocks to posts and pages. Group multiple tabs, add any blocks inside each tab. No jQuery, no dependencies.
 * Version: 1.1.4
 * Author: Ciprian Popescu
 * Author URI: https://getbutterfly.com/
 * License: GNU General Public License v3 or later
 * License URI: https://www.gnu.org/licenses/gpl-3.0.html
 *
 * @package Metro_Tabs
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! function_exists( 'add_filter' ) ) {
    header( 'Status: 403 Forbidden' );
    header( 'HTTP/1.1 403 Forbidden' );
    exit();
}

define( 'METRO_TABS_VERSION', '1.1.4' );
define( 'METRO_TABS_PLUGIN_FILE', __FILE__ );
define( 'METRO_TABS_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
define( 'METRO_TABS_PLUGIN_URL', plugin_dir_url( __FILE__ ) );

/**
 * Bootstrap the plugin by hooking script/style registration and block registration into init.
 *
 * @return void
 */
function getbutterfly_metrotabs_setup() {
    add_action( 'init', 'getbutterfly_metrotabs_register_scripts' );
    add_action( 'init', 'getbutterfly_metrotabs_register_block' );
}

/**
 * Register and enqueue front-end styles and scripts.
 *
 * Only loads assets on non-admin pages.
 *
 * @return void
 */
function getbutterfly_metrotabs_register_scripts() {
    if ( ! is_admin() ) {
        wp_register_style( 'metrotabs-block-css', plugins_url( 'css/metrotabs-block.css', __FILE__ ), [], METRO_TABS_VERSION );
        wp_enqueue_style( 'metrotabs-block-css', plugins_url( 'css/metrotabs-block.css', __FILE__ ), [], METRO_TABS_VERSION );

        wp_register_script( 'metrotabs-block-js', plugins_url( 'js/metrotabs-block.js', __FILE__ ), [], METRO_TABS_VERSION, true );
        wp_enqueue_script( 'metrotabs-block-js', plugins_url( 'js/metrotabs-block.js', __FILE__ ), [], METRO_TABS_VERSION, true );
    }
}

/**
 * Register editor assets and the Tab Item and Tab Group block types.
 *
 * @return void
 */
function getbutterfly_metrotabs_register_block() {
    global $pagenow;

    $dependencies = ( $pagenow === 'widgets.php' ) ? [ 'wp-edit-widgets', 'wp-blocks', 'wp-i18n', 'wp-element' ] : [ 'wp-block-editor', 'wp-blocks', 'wp-i18n', 'wp-element' ];

    wp_register_style( 'metrotabs-block-editor-css', plugins_url( 'css/metrotabs-block-editor.css', __FILE__ ), [], METRO_TABS_VERSION );

    wp_register_script( 'getbutterfly-metrotabs-block', plugins_url( 'js/metrotabs-item.js', __FILE__ ), $dependencies, METRO_TABS_VERSION, false );
    wp_register_script( 'getbutterfly-metrotabs-group', plugins_url( 'js/metrotabs-group.js', __FILE__ ), array_merge( $dependencies, [ 'getbutterfly-metrotabs-block' ] ), METRO_TABS_VERSION, false );

    register_block_type(
        METRO_TABS_PLUGIN_DIR . 'block.json',
        [
            'editor_script' => 'getbutterfly-metrotabs-block',
            'editor_style'  => 'metrotabs-block-editor-css',
        ]
    );

    register_block_type(
        'getbutterfly/gb-tab-group',
        [
            'apiVersion'    => 3,
            'editor_script' => 'getbutterfly-metrotabs-group',
            'editor_style'  => 'metrotabs-block-editor-css',
        ]
    );
}

add_action( 'plugins_loaded', 'getbutterfly_metrotabs_setup', 10 );
