/** What went wrong, in words. t comes from useT(). */
export const errorText = (code, t) => ({
  wrong_password: t('This e-mail address, username or password is not right.', 'Dit e-mailadres, deze gebruikersnaam of dit wachtwoord klopt niet.'),
  wrong_code: t('This code is not right, or it was already used. Wait for the next code in your app and try again.', 'Deze code klopt niet of is al gebruikt. Wacht op de volgende code in je app en probeer opnieuw.'),
  wrong_reset: t('This does not match. Check the e-mail address or username, the backup code and the code from your app.', 'Dit klopt niet. Controleer het e-mailadres of de gebruikersnaam, de back-upcode en de code uit je app.'),
  exists: t('There is already an account with this e-mail address. Sign in instead.', 'Er is al een account met dit e-mailadres. Meld je aan.'),
  username_taken: t('This username is taken. Choose another one.', 'Deze gebruikersnaam is al bezet. Kies een andere.'),
  not_the_same: t('The two passwords are not the same.', 'De twee wachtwoorden zijn niet gelijk.'),
  expired: t('This took too long, or there were too many wrong codes. Please start again.', 'Dit duurde te lang of er waren te veel foute codes. Begin opnieuw.'),
  busy: t('Too many attempts. Try again in 15 minutes.', 'Te veel pogingen. Probeer het over 15 minuten opnieuw.'),
  invalid: t('Check what you filled in.', 'Kijk na wat je hebt ingevuld.'),
  not_a_photo: t('We cannot read this photo. Choose a JPG, PNG or WebP.', 'We kunnen deze foto niet lezen. Kies een JPG, PNG of WebP.'),
  too_large: t('This photo is too large.', 'Deze foto is te groot.'),
  full: t('You have saved 300 results, which is the most. Delete a few first.', 'Je hebt 300 resultaten bewaard, meer kan niet. Verwijder er eerst een paar.'),
  signed_out: t('You are signed out. Sign in again.', 'Je bent afgemeld. Meld je opnieuw aan.'),
  offline: t('No connection. Check your internet and try again.', 'Geen verbinding. Controleer je internet en probeer opnieuw.'),
}[code] || t('That did not work. Please try again in a moment.', 'Dat is niet gelukt. Probeer het zo meteen opnieuw.'));
