// Android-App (Google Play, Trusted Web Activity): Paketname und SHA-256-Fingerabdrücke des Signaturschlüssels.
// Öffentliche Angaben aus PWABuilder bzw. der Play Console; leer, solange kein Android-Paket existiert.
export const ANDROID_APPS: { packageName: string; fingerprints: string[] }[] = [];

export function assetLinks(apps: { packageName: string; fingerprints: string[] }[]) {
  return apps.filter((app) => app.packageName && app.fingerprints.length > 0).map((app) => ({
    relation: ["delegate_permission/common.handle_all_urls"],
    target: { namespace: "android_app", package_name: app.packageName, sha256_cert_fingerprints: app.fingerprints },
  }));
}
