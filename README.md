# Ersa LuCI theme

A dark-first LuCI theme for OpenWrt 25.x, based on the Apache-2.0 licensed LuCI Bootstrap theme. The colors and typography follow ersa-portfolio, desk, and the Ersa ID presentation in Prism.

## Preview the UI

Open `preview/index.html` in a browser. It is an interactive visual prototype with sample WAN, Wi-Fi, health, devices, Air QR and login screens. The QR code contains a preview-only password.

## Build and install

Copy this directory to `feeds/luci/themes/luci-theme-ersa` in an OpenWrt build tree, run `./scripts/feeds update luci`, `./scripts/feeds install luci-theme-ersa`, then select `LuCI -> Themes -> luci-theme-ersa` in menuconfig and build. The installed theme is registered as `Ersa` under LuCI theme settings. Installing it does not change the active theme.

The login screen offers `/cgi-bin/luci-sso` alongside local login. The `luci-sso` package must be installed and configured separately.

The preview data is illustrative. The installed dashboard reads WAN, Wi-Fi, system health and wireless clients from LuCI. Device nicknames currently persist in the browser on that device. The Wi-Fi QR code uses the first active wireless network and its configured key.
