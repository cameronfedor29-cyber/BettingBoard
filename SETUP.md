# BettingBoard: setting up your own site

This turns the page into a normal website where each friend makes their own account and saves their own picks.
Everything below is free (Firebase Spark plan, GitHub Pages on a public repo). No card needed.

You do four things. I do the rest.

## 1. Connect GitHub to Claude (2 minutes)

1. In Claude, open Settings, then Connectors, and connect GitHub.
2. Tell me when it is connected. I create a public repository, upload the site, and turn on GitHub Pages.

Your site address will be `https://<your-github-name>.github.io/<repo-name>/`.
The repo must be public: free GitHub Pages does not serve private repos.

## 2. Create the Firebase project (10 minutes)

1. Go to console.firebase.google.com and sign in with the Google account you want as the host.
2. Add project. Name it `bettingboard`. You can turn Google Analytics off.
3. Build > Authentication > Get started. Under Sign-in method, turn on **Google** (pick a support email) and **Email/Password**.
4. Authentication > Settings > Authorized domains > Add domain: `<your-github-name>.github.io`.
   If you later use your own domain, add that too.
5. Build > Firestore Database > Create database. Choose **production mode** and the location nearest you.
   The location cannot be changed later.
6. Firestore > Rules. Replace everything with the contents of `firestore.rules`.
   Change `HOST_EMAIL_HERE` to your Google email, in lower case. Publish.
7. Project settings (the gear) > Your apps > the web icon `</>`. Register an app. Skip hosting.
   Copy the four values `apiKey`, `authDomain`, `projectId`, `appId`.

## 3. Send me two things

- The four values from step 7. They are not secrets: the rules decide who can read and write.
- Your host email (the same one as in the rules).

I put them in `bb-config.js` and publish. If you prefer to do it yourself, edit `public/bb-config.js`
and set `admins` to `["your@email"]`.

## 4. Test with one friend, then invite everyone

1. Open the site. Tap **Sign in**, then **Continue with Google** using the host account. You are the host.
2. Ask one friend to open the site, create an account, pick a nickname and tap Join.
3. Approve them in the League tab. Check that their picks save, and that they can sign back in on another phone.
4. Then send the invite message from the League tab to everyone.

Friends who do not want an account can still tap **Send my picks** and you paste it in. That keeps working.

## What moves and what does not

- Your picks on the old page can come over with the picks code (nickname and picks only).
- Dollar stakes, limits and break settings stay on each person's own device. They are never uploaded,
  so they will not carry over to the new address. Ask me first if you want a copy-everything backup added to the old page.
- Until you say so, the old page and the nightly updates keep running as they are.
  When the new site is live and checked, I switch the nightly and mid-day updates to publish to it.

## Limits

- Firebase free plan: 20,000 writes and 50,000 reads per day. A league of friends stays far below that.
- GitHub Pages: 1 GB site size, 100 GB bandwidth per month, 10 builds per hour.

## What is and is not tested

Tested here with a stand-in for Firebase: sign-up, sign-in, sign-out, joining, saving picks, permissions
(a friend cannot edit someone else's picks or the league settings), refused saves, and accessibility.
Not tested here: the real Firebase service (this workspace cannot reach it). That is what step 4 is for.
You can also check the rules yourself: Firestore > Rules > Rules playground.

## For reference

- The website is the `docs` folder. In GitHub Pages settings, the source is branch `main`, folder `/docs`.
- Nightly updates edit only `docs/index.html`. `docs/bb-config.js` is yours and is never touched by them.
