/* BettingBoard settings. Fill these in once (see SETUP.md), then save and publish.
   The Firebase values are not secrets: they identify your project, and the security rules
   in the Firebase console decide who can read and write. */
window.BB_CONFIG = {
  firebase: {
    apiKey: "",
    authDomain: "",
    projectId: "",
    appId: ""
  },
  // The host: the email you sign in with. Must match the email in firestore.rules.
  // The host can approve players, add friends' picks and edit league settings.
  admins: [],
  // Optional. The address friends should open (used in the invite message).
  // Leave empty to use the address the page is opened from.
  siteUrl: ""
};
