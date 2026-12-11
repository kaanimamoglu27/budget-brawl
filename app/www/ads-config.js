/* Budget Brawl: AdMob ids (app only). Empty id = Google TEST ad (safe for TestFlight). Fill the real ids from AdMob
   (apps.admob.com > Apps > Add app > iOS / Android "Budget Brawl" > ad units: Rewarded, Interstitial) or set the GitHub
   secrets BB_ADMOB_APP_ID / BB_ADMOB_REWARDED_ID / BB_ADMOB_INTERSTITIAL_ID. tools/ads_audit.py reports REAL / TEST on every build.
   Pacing lives in the game: interstitial at most every 2nd finished game from the 2nd on, never with Premium; rewarded only
   when the player taps it (unlock a category for 24 h, 2x XP, daily chest). No banner. */
window.FLIX_ADS_CONFIG = {
  forceTestAds: false,
  ids: {
    IOS_APP_ID: '', IOS_REWARDED: '', IOS_INTERSTITIAL: '', IOS_BANNER: '',
    ANDROID_APP_ID: '', ANDROID_REWARDED: '', ANDROID_INTERSTITIAL: '', ANDROID_BANNER: ''
  },
  bannerEnabled: false,
  requestTracking: true,
  maxAdContentRating: 'ParentalGuidance',
  tagForChildDirectedTreatment: false,
  tagForUnderAgeOfConsent: false,
  testDevices: []
};
