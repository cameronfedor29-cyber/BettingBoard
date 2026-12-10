/* BettingBoard settings. Fill these in once (see SETUP.md), then save and publish.
   The Firebase values are not secrets: they identify your project, and the security rules
   in the Firebase console decide who can read and write. */
window.BB_CONFIG = {
  firebase: {
    apiKey: "AIzaSyBHLLHMrBVN6tmHqSyCex0Vm0pIYYVs4d4",
    authDomain: "bettingboard-3c158.firebaseapp.com",
    projectId: "bettingboard-3c158",
    appId: "1:552621921268:web:41112d2e80cd3740175fa1"
  },
  // The host: the email you sign in with. Must match the email in firestore.rules.
  // The host can approve players, add friends' picks and edit league settings.
  admins: ["cameronfedor29@gmail.com"],
  // Optional. The address friends should open (used in the invite message).
  // Leave empty to use the address the page is opened from.
  siteUrl: "https://cameronfedor29-cyber.github.io/BettingBoard/"
};
