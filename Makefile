include $(TOPDIR)/rules.mk

LUCI_TITLE:=Ersa Theme
LUCI_DEPENDS:=+luci-base +luci-mod-status
PKG_LICENSE:=Apache-2.0

include ../../luci.mk

# call BuildPackage - OpenWrt buildroot signature
