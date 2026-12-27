#!/bin/sh
# Legt das Spiel aus dem Hauptordner in die App und prüft recht/angaben.json. Xcode ruft das bei jedem Bau auf.
set -eu
WURZEL="$SRCROOT/.."
WEB="$TARGET_BUILD_DIR/$UNLOCALIZED_RESOURCES_FOLDER_PATH/web"
PLIST="$TARGET_BUILD_DIR/$INFOPLIST_PATH"
ANG="$WURZEL/recht/angaben.json"

rm -rf "$WEB"
mkdir -p "$WEB/icon"
cp "$WURZEL"/index.html "$WURZEL"/manifest.webmanifest "$WURZEL"/*.css "$WURZEL"/*.js "$WEB/"
cp -R "$WURZEL/schrift" "$WURZEL/recht" "$WEB/"
cp "$WURZEL/icon/favicon-32.png" "$WURZEL/icon/icon-192.png" "$WURZEL/icon/apple-touch-icon.png" "$WEB/icon/"

# In Debug nur ein Hinweis, für den App Store ein Fehler
if [ "$CONFIGURATION" = "Debug" ]; then ART="warning"; else ART="error"; fi
FEHLT=0
sag() { echo "$ANG:1: $ART: $1"; FEHLT=1; }
feld() { plutil -extract "$1" raw -o - "$ANG" 2>/dev/null || true; }

if ! plutil -convert json -o /dev/null "$ANG" 2>/dev/null; then
  echo "$ANG:1: error: angaben.json ist nicht lesbar. Meist fehlt ein Anführungszeichen oder ein Komma."
  exit 1
fi
for PAAR in "name:Name" "strasse:Straße" "plz_ort:Postleitzahl und Ort" "land:Land"; do
  [ -n "$(feld "${PAAR%%:*}")" ] || sag "In recht/angaben.json fehlt: ${PAAR#*:}"
done
case "$(feld email)" in *?@?*.?*) ;; *) sag "In recht/angaben.json fehlt eine gültige E-Mail-Adresse" ;; esac
APP="$(feld admob_app_id)"
VIDEO="$(feld admob_video_id)"
echo "$APP" | grep -Eq '^ca-app-pub-[0-9]{16}~[0-9]{10}$' || sag "admob_app_id fehlt oder stimmt nicht. Sie sieht so aus: ca-app-pub-0000000000000000~0000000000"
echo "$VIDEO" | grep -Eq '^ca-app-pub-[0-9]{16}/[0-9]{10}$' || sag "admob_video_id fehlt oder stimmt nicht. Sie sieht so aus: ca-app-pub-0000000000000000/0000000000"
case "$APP$VIDEO" in *3940256099942544*) sag "In recht/angaben.json stehen Googles Test-IDs. Für den App Store brauchst du deine eigenen" ;; esac

if [ "$FEHLT" = 1 ] && [ "$ART" = "error" ]; then exit 1; fi
# KB_MUSTER=JA lässt beim Prüfen Googles Beispiel-Kennung stehen, die schon in Info.plist steht
if [ "$CONFIGURATION" = "Debug" ] && [ "${KB_MUSTER:-}" = "JA" ]; then exit 0; fi
if echo "$APP" | grep -Eq '^ca-app-pub-[0-9]{16}~[0-9]{10}$'; then
  /usr/libexec/PlistBuddy -c "Set :GADApplicationIdentifier $APP" "$PLIST"
fi
