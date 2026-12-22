// The English text of every tutorial. Same shape as nl.js, where the shape is explained.
export const EN = {
  'outlook-add-account': {
    need: ['Your e-mail address and password', 'With two-step verification: your phone'],
    parts: [
      { title: 'New Outlook', steps: [
        'Open Outlook, go to the **View** tab and select **View settings**.',
        'Choose **Accounts** and then **Your accounts**.',
        'Select **Add Account**, pick a suggested account or type your address, and select **Continue**.',
        'Enter your password if Outlook asks for it and select **Done**.',
      ] },
      { title: 'Classic Outlook', steps: [
        'Select **File** and then **Add Account**.',
        'Type your e-mail address and select **Connect**.',
        'Enter your password if Outlook asks for it. Select **OK** and then **Finish**.',
      ] },
    ],
    faq: [
      ['How do I know which Outlook I have?', 'If the **File** menu at the top left has **Add Account** in it, you have classic Outlook. In the new Outlook the accounts are in the settings.'],
      ['Outlook asks for an app password. What is that?', 'Some providers, such as iCloud and Yahoo, do not accept your normal password in a mail program. You create a separate password for Outlook on their website and paste it in the window.'],
      ['Outlook cannot find my settings. What now?', 'In classic Outlook choose **Advanced options** and tick **Let me set up my account manually**. Usually you pick **IMAP** and fill in the servers your provider gave you.'],
    ],
  },
  'outlook-signature': {
    need: ['The new Outlook for Windows', 'The text of your signature, and a small logo if you like'],
    parts: [{ steps: [
      'Select **File** and then **Settings**.',
      'Choose **Accounts** and then **Signatures**. If you have several accounts, pick the right one first.',
      'Select **Add signature** and give it a name, for example "Work".',
      'Type your signature in the box and format it. Keep it short: name, role, company, phone.',
      'Tick below whether it belongs in new messages, and in replies and forwards.',
      'Select **Save**. Open a new message to see if it looks right.',
    ] }],
    faq: [
      ['How do I use another signature in one message?', 'In a new message, select **Signature** on the **Message** tab and choose the one you want.'],
      ['Does this work in classic Outlook too?', 'It is in a different place there. On the Microsoft page under "Sources", choose the tab for classic Outlook.'],
      ['My logo is far too big. How do I fix that?', 'Make the image smaller first, for example 200 pixels wide, and insert it after that. [Our tool](/tools/image-resize) does it.'],
    ],
  },
  'outlook-out-of-office': {
    need: ['A Microsoft 365, Exchange or Outlook.com account', 'The dates you are away'],
    parts: [
      { title: 'New Outlook', steps: [
        'Go to the **View** tab and select **View settings**.',
        'Choose **Accounts** and then **Automatic Replies**.',
        'Turn on **Automatic replies**.',
        'Select **Send replies only during a time period** and enter the start and end.',
        'Type your message. With a work account you also choose whether people outside your organization get a reply.',
        'Select **Save**.',
      ] },
      { title: 'Classic Outlook', steps: [
        'Select **File** and then **Automatic Replies**.',
        'Choose **Send automatic replies** and set a start and end date.',
        'Type your message under **Inside My Organization** and **Outside My Organization**.',
        'Select **OK**.',
      ] },
    ],
    faq: [
      ['What do I put in the message?', 'Until when you are away, and who can help in the meantime. Leave travel plans and private details out for people outside your company.'],
      ['I do not see Automatic Replies. Why?', 'It does not work with Gmail, Yahoo or another POP or IMAP account in Outlook. Set it on the website of your mail provider instead.'],
      ['Do I have to turn it off again?', 'Not if you set a time period: it then stops by itself on the end date.'],
    ],
  },
  'outlook-shared-mailbox': {
    need: ['The new Outlook for Windows', 'Access to the mailbox, given by your administrator'],
    parts: [
      { title: 'Open the mailbox', steps: [
        'Did your administrator just give you access? Close Outlook and start it again. The mailbox often appears among your folders by itself.',
        'Not there? Right-click your account name in the folder list and choose **Add shared folder or mailbox**.',
        'Type the name or address of the mailbox, such as `info@yourcompany.com`, and add it.',
        'Look under **Shared with me** and expand that folder.',
      ] },
      { title: 'Send from the shared address', steps: [
        'Start a new message.',
        'No **From** field? Go to the **Options** tab and select **Show From**.',
        'Select **From** and choose the shared address. If it is not listed, choose **Other email address** and type it.',
        'Write your message and select **Send**.',
      ] },
    ],
    faq: [
      ['I get a message that I am not allowed to send. What now?', 'Reading and sending are two separate permissions. Ask your administrator to let you send from this address too.'],
      ['Does a shared mailbox have a password?', 'No, you open it through your own account. So do not sign in with the shared address.'],
    ],
  },
  'onedrive-backup': {
    need: ['OneDrive on your PC, signed in with your account', 'Enough free space in OneDrive'],
    parts: [{ steps: [
      'Select the OneDrive cloud near the clock at the bottom right. If you do not see it, select the small arrow first.',
      'Select the gear (**Help & Settings**) and choose **Settings**.',
      'Go to the **Sync and backup** tab and select **Manage backup**.',
      'Turn on the folders you want to keep, such as Desktop, Documents and Pictures.',
      'Select **Save changes** and leave your PC on until everything is uploaded.',
      'Check on [onedrive.com](https://onedrive.com) that your files are there.',
    ] }],
    faq: [
      ['Is this a real back-up?', 'It protects you against a broken or stolen PC. If you delete a file on your PC, it also disappears from OneDrive. You can still get it from the recycle bin for a while. Keep very important files in another place too.'],
      ['What happens when I turn off the back-up of a folder?', 'OneDrive asks whether the files stay only in OneDrive or only on your PC. Read that question carefully before you choose.'],
      ['OneDrive is not on my PC. How do I get it?', 'Our tool [Install OneDrive](/tools/onedrive-install) gives you a script that does it for you.'],
    ],
  },
  'onedrive-restore': {
    need: ['A browser', 'Your Microsoft account, or your work or school account'],
    parts: [
      { title: 'Restore a deleted file', steps: [
        'Go to [onedrive.com](https://onedrive.com) and sign in.',
        'Select **Recycle bin** on the left.',
        'Point to the file or folder and select the circle that appears.',
        'Select **Restore**. The file is back in its old place.',
      ] },
      { title: 'Go back to an older version', steps: [
        'On onedrive.com, right-click the file and choose **Version history**. With OneDrive on your PC this also works in File Explorer.',
        'Find the version you want and select the three dots next to it.',
        'Select **Restore**. The current version stays in the list.',
      ] },
    ],
    faq: [
      ['How long is a deleted file kept?', '30 days with a personal account. 93 days with a work or school account, unless your administrator changed that.'],
      ['The file is not in the recycle bin. What now?', 'If someone else shared it with you, it is in the recycle bin of that person. Also look in the Recycle Bin of Windows itself.'],
    ],
  },
  'onedrive-share': {
    need: ['A file or folder in the OneDrive of your work or school', 'The e-mail address of the person who should get it'],
    parts: [
      { title: 'Share', steps: [
        'Sign in to OneDrive, select the file or folder and select **Share**.',
        'Enter the name or e-mail address under **Add people**. That way only this person can open it.',
        'Choose what the other person may do: **Can view** to read or **Can edit** to change it.',
        'Select **Share**, or copy the link and paste it in your own message.',
      ] },
      { title: 'Stop sharing', steps: [
        'Select the file and then **Share** again. You now see who has access.',
        'Select the **X** next to a name to remove that person.',
        'Did you make extra links? Select the **X** there too and confirm with **Remove link**.',
      ] },
    ],
    faq: [
      ['How is a link for anyone different?', 'Everyone who gets such a link can open the file, also when it is forwarded. Do not use it for customer details or invoices.'],
      ['Can I set a password or an end date?', 'Yes, on an extra link. Send the password separately, for example in a text message. Your company can decide which choices you see.'],
      ['Is it the same with a personal account?', 'You also share with **Share** there, but the screens can look different.'],
    ],
  },
  'teams-meeting': {
    need: ['Microsoft Teams, signed in with your work or school account', 'The e-mail addresses of the people to invite'],
    parts: [{ steps: [
      'Open Teams and select **Calendar** on the left.',
      'Select **New**, or select the time at which the meeting starts.',
      'Give the meeting a title and choose the date and time.',
      'Enter the names under **Required attendees**. For someone outside your company, type the full e-mail address.',
      'Check that the **Teams meeting** switch is on. Without it there is no link in the invitation.',
      'Select **Send**. Everyone gets an e-mail with the link.',
    ] }],
    faq: [
      ['Does my customer need Teams too?', 'Usually not: with the link people can also join in the browser. Your administrator can limit this.'],
      ['How do I send only the link?', 'Open the meeting in your calendar and select **Share** > **Copy join link** at the top. Paste it in a chat or message.'],
      ['How do I test my camera and microphone first?', 'Our [webcam and audio test](/tools/webcam-audio) shows you right away whether everything works.'],
    ],
  },
  'microsoft-365-add-user': {
    need: ['An account with the user or licence administrator role', 'A free licence'],
    parts: [{ steps: [
      'Sign in at [admin.cloud.microsoft](https://admin.cloud.microsoft).',
      'Go to **Users** > **Active users** and select **Add a user**. In the simplified view **Add user** is on the start page.',
      'Fill in the first name, last name and username, and choose the right domain after the @.',
      'Leave **Automatically create a password** on, and also that the user has to change it the first time. Select **Next**.',
      'Choose the location and the licence, and select **Next**.',
      'Leave **Roles** as it is for a regular colleague. Only give administrator rights when they are really needed.',
      'Check everything and select **Finish adding**. Pass on the temporary password in person or by phone, not to the new mailbox.',
    ] }],
    faq: [
      ['How soon does the mailbox work?', 'Signing in usually works right away. The mailbox itself can take a little longer to be ready.'],
      ['I have no free licence. What now?', 'Buy one first in the admin center or from your supplier. You can also create the user now and give the licence later.'],
      ['What do I do next?', 'Let your colleague set up two-step verification right away. See [Set up Microsoft Authenticator](/learn/microsoft-authenticator).'],
    ],
  },
  'microsoft-365-shared-mailbox': {
    need: ['An account with the Exchange administrator role', 'The names of the people who will use the mailbox'],
    parts: [{ steps: [
      'Sign in at [admin.cloud.microsoft](https://admin.cloud.microsoft).',
      'Go to **Teams & groups** > **Shared mailboxes**. If you do not see it, select **Show all** on the left.',
      'Select **Add a shared mailbox** and enter a name, such as "Info". Change the e-mail address if needed.',
      'Select **Save changes** and wait a few minutes.',
      'Under **Next steps**, select **Add members to this mailbox**.',
      'Select **Add members**, choose your colleagues and select **Add**.',
      'Ask the members to restart Outlook. The mailbox then appears among their folders.',
    ] }],
    faq: [
      ['Does a shared mailbox need a licence?', 'Usually not. You do need an Exchange Online Plan 2 licence when it uses more than 50 GB, or for an archive or litigation hold. The members do need a licence of their own.'],
      ['Can someone sign in with the shared address?', 'Sign-in is blocked by default for a new shared mailbox. Keep it that way: everyone uses their own account.'],
    ],
  },
  'microsoft-365-spf-dmarc': {
    need: ['Access to the DNS settings of your domain', 'A list of everything that sends mail in your name, such as your accounting program or newsletter'],
    parts: [
      { title: 'SPF: who may send mail in your name', steps: [
        'Look up your domain with our [Domain & E-mail Check](/tools/domain-check) and see if there already is an SPF record.',
        'Sign in where your DNS is managed, usually at the company that sold you the domain.',
        'If there is no SPF yet, create a TXT record on `@` (the domain itself). If you only send through Microsoft 365, this is the value: `v=spf1 include:spf.protection.outlook.com -all`',
        'If there already is an SPF record, change that one and do not add a second. Two SPF records on one domain cause an error.',
        'If another program sends mail too, add its `include:` before `-all`. The right value is in the help pages of that program.',
      ] },
      { title: 'DMARC: what happens to fake mail', steps: [
        '[Turn on DKIM](/learn/microsoft-365-dkim) first.',
        'Create a TXT record on `_dmarc` with this value, and put your own address in it: `v=DMARC1; p=none; rua=mailto:dmarc@yourcompany.com`',
        'With `p=none` nothing is stopped yet. You do get reports about who sends mail in your name. Read those for a few weeks.',
        'If everything is right, change `p=none` to `p=quarantine`. Fake mail then goes to spam. You can start with a small part by adding `pct=10`.',
        'If that goes well, finish with `p=reject`. Fake mail is then refused.',
      ] },
    ],
    faq: [
      ['Can this break my mail?', 'Yes, if you forget a sender. That is why you start with `p=none` and first list everything that sends mail.'],
      ['How long does it take to work?', 'DNS changes are sometimes visible after a few minutes and sometimes only after 48 hours.'],
      ['What is the limit of 10 in SPF?', 'An SPF record may cause at most 10 lookups of other DNS records. Every `include:` counts, also the ones inside it. Remove what you no longer use.'],
    ],
  },
  'microsoft-365-dkim': {
    need: ['A Microsoft 365 administrator account', 'Access to the DNS settings of your domain', 'Your domain is already added to Microsoft 365'],
    parts: [{ steps: [
      'Go to [security.microsoft.com/authentication](https://security.microsoft.com/authentication) and open the **DKIM** tab.',
      'Turn on the switch for your domain. You get an error with two CNAME values. That is expected. Select **OK**.',
      'Select the row of your domain, next to the switch. Copy the two values under **Publish CNAMEs** on the right and leave this panel open.',
      'Create two CNAME records in your DNS. Their names are `selector1._domainkey` and `selector2._domainkey`, with the values you just copied.',
      'Wait a few minutes. Go back to the panel and turn on **Sign messages for this domain with DKIM signatures**. Select **OK**.',
      'It worked when the switch says **Enabled**. If you get an error again, wait a bit longer: DNS can take up to 48 hours.',
    ] }],
    faq: [
      ['Can I copy the values of another domain?', 'No. Microsoft makes them for each domain, and newer domains get a different form than older ones. Always use what your own portal shows.'],
      ['My DNS is at Cloudflare. What should I watch out for?', 'Set both records to **DNS only**, with the grey cloud. Otherwise the check fails.'],
      ['Do I really need two?', 'Yes. Microsoft uses one at a time and later switches to the other to renew the key.'],
    ],
  },
  'windows-bitlocker': {
    need: ['Windows 10 or 11', 'An account with administrator rights to turn on encryption'],
    parts: [
      { title: 'Turn on encryption', steps: [
        'Open **Settings** and go to **Privacy & security** > **Device encryption**.',
        'Turn the switch **On**.',
        'Then check at [aka.ms/myrecoverykey](https://aka.ms/myrecoverykey) that your recovery key is in your Microsoft account. Print it, or keep it somewhere other than your PC.',
      ] },
      { title: 'Find the recovery key when Windows asks for it', steps: [
        'Write down the first 8 characters of the key ID on the blue screen.',
        'On another device, go to [aka.ms/myrecoverykey](https://aka.ms/myrecoverykey) and sign in with your Microsoft account.',
        'Is it a PC from work or school? Go to [aka.ms/aadrecoverykey](https://aka.ms/aadrecoverykey), choose **Devices**, expand your PC and select **View BitLocker Keys**.',
        'Find the key with the same key ID and type it on your PC.',
      ] },
    ],
    faq: [
      ['Device encryption is not in the list. Why?', 'Your PC does not support it, or you are signed in without administrator rights. With Windows Pro you can turn on BitLocker yourself.'],
      ['I cannot find the key anywhere. Can Microsoft help?', 'No, Microsoft cannot recover a lost key. Look for a printout or USB stick, or ask your IT department. Otherwise only a reset is left, and then you lose your files.'],
      ['Someone calls and asks for my recovery key. Is that normal?', 'Never give it to someone who calls or mails you. With that key someone can open your drive.'],
    ],
  },
  'windows-printer': {
    need: ['The printer is on', 'For a network printer: printer and PC on the same network'],
    parts: [{ steps: [
      'Does the printer have a USB cable? Connect it and turn it on. Windows usually installs it by itself.',
      'Nothing happens, or is it a network printer? Open **Settings** and go to **Bluetooth & devices** > **Printers & scanners**.',
      'Check whether your printer is already in the list. If not, select **Add device**.',
      'Wait until your printer appears and select **Add device** next to it.',
      'Not there? Next to **The printer that I want isn\'t listed**, select **Add a new device manually** and follow the steps.',
      'Print a test page with our [printer test](/tools/printer-test).',
    ] }],
    faq: [
      ['Windows does not find my Wi-Fi printer. What now?', 'Check on the screen of the printer that it is on the same Wi-Fi network as your PC. A guest network counts as another network.'],
      ['Do I need software from the printer maker?', 'Often not. Only install it when something does not work, and get it from the website of the maker.'],
    ],
  },
  'windows-remote-desktop': {
    need: ['Windows 11 Pro on the PC you want to use from afar', 'The password of your account on that PC', 'Both devices on the same network, or a VPN'],
    parts: [
      { title: 'Prepare the PC', steps: [
        'Go to **Settings** > **System** > **About** and check that the edition is **Windows 11 Pro**.',
        'Go to **Settings** > **System** > **Remote Desktop**.',
        'Turn on **Remote Desktop** and select **Confirm**.',
        'Write down the PC name below it.',
      ] },
      { title: 'Connect', steps: [
        'On Windows: search the taskbar for **Remote Desktop Connection** and open it.',
        'On a Mac, iPhone or iPad: install **Windows App** from the App Store. On Android, use the Microsoft app from Google Play.',
        'Enter the PC name, connect and sign in with the account of that PC.',
      ] },
    ],
    faq: [
      ['Does it work with Windows Home?', 'You can connect from Windows Home to another PC, but you cannot take over a PC that runs Windows Home this way.'],
      ['Can I connect from outside my home?', 'Do that through a VPN. Never open port 3389 on your router: attackers search for it all the time.'],
      ['It cannot find the PC. What now?', 'Check that the PC is on and not asleep, and that both devices are on the same network.'],
    ],
  },
  'windows-reset': {
    need: ['A back-up of your files', '[Your BitLocker recovery key](/learn/windows-bitlocker) if the PC is encrypted', 'A laptop plugged in'],
    warn: 'This always removes your programs and settings, and with **Remove everything** also all your files. Make a back-up first.',
    parts: [{ steps: [
      'Put your files somewhere else, for example [in OneDrive](/learn/onedrive-backup) or on an external drive, and check that they are there.',
      'Open **Settings** and go to **System** > **Recovery**.',
      'Under **Recovery options**, select **Reset PC**.',
      'Choose **Keep my files** if you go on using the PC, or **Remove everything** if you give it away or sell it.',
      'Choose **Cloud download** for a fresh Windows, or **Local reinstall** if your internet is slow.',
      'If you sell the PC, turn on **Clean data** in the extra settings. It takes longer, but your files are harder to recover.',
      'Follow the steps and leave the PC alone. The screen can stay black for more than 15 minutes. Do not turn it off yourself.',
    ] }],
    faq: [
      ['Windows does not start any more. Can I still do it?', 'Yes, from the Windows Recovery Environment. Choose **Troubleshoot** and then **Reset this PC**.'],
      ['How do I get my programs back quickly?', 'Tick them in our [Windows App Installer](/tools/windows-apps) and install them all at once.'],
    ],
  },
  'gmail-signature': {
    need: ['A computer with a browser', 'Your Google account'],
    parts: [{ steps: [
      'Open [Gmail](https://mail.google.com) and select the gear at the top right.',
      'Select **See all settings**.',
      'On the **General** tab, scroll to **Signature** and create a new one.',
      'Type your text in the box. You can format it and add an image.',
      'Choose in the defaults below it when Gmail uses the signature.',
      'Select **Save Changes** at the very bottom. People often forget that.',
    ] }],
    faq: [
      ['How long can the signature be?', 'At most 10,000 characters. Images count too.'],
      ['I send from several addresses. Can each have its own signature?', 'Yes. Choose the address above the box and set the signature for it.'],
    ],
  },
  'gmail-out-of-office': {
    need: ['A computer with a browser', 'Your Google account'],
    parts: [{ steps: [
      'Open [Gmail](https://mail.google.com) and select the gear at the top right.',
      'Select **See all settings**.',
      'On the **General** tab, scroll to **Vacation responder**.',
      'Choose **Vacation responder on** and fill in the dates, subject and message.',
      'Only want to answer people you know? Tick below the message that it only goes to your contacts.',
      'Select **Save Changes** at the bottom.',
    ] }],
    faq: [
      ['Does someone get a reply to every message?', 'No, usually only the first time. If someone writes again after four days while you are still away, they get it again.'],
      ['Do I have to turn it off again?', 'Not if you filled in a last day. Otherwise it stays on until you turn it off.'],
    ],
  },
  'iphone-mail': {
    need: ['Your e-mail address and password', 'With two-step verification: the app or device you confirm with'],
    parts: [
      { title: 'iCloud, Microsoft 365, Gmail or Yahoo', steps: [
        'Open **Settings** and tap **Apps**.',
        'Tap **Mail** and then **Mail Accounts**.',
        'Tap **Add Account**, enter your e-mail address and choose your provider if asked. For Microsoft 365 that is **Microsoft Exchange**.',
        'Sign in with your password and follow the steps.',
        'Tap **Next**, wait for the check and tap **Save**.',
      ] },
      { title: 'Another provider', steps: [
        'Go to **Settings** > **Apps** > **Mail** > **Mail Accounts** and tap **Add Account** here too.',
        'Enter your e-mail address, tap **Next** and choose **Add Other Account** and then **Mail Account**.',
        'Enter your name, e-mail address, password and a description, and tap **Next**.',
        'If Mail finds the settings, tap **Done**. Otherwise choose **IMAP** and enter the servers your provider gave you.',
      ] },
    ],
    faq: [
      ['I do not see Apps in the settings. Why?', 'Then you have an older version of iOS. Scroll down in **Settings** and tap **Mail** there.'],
      ['Do I choose IMAP or POP?', 'Almost always IMAP. You then see the same mail on all your devices.'],
    ],
  },
  'iphone-backup': {
    need: ['Wi-Fi', 'Enough free space in iCloud'],
    parts: [{ steps: [
      'Connect your iPhone or iPad to Wi-Fi.',
      'Open **Settings**, tap your name at the top and then **iCloud**.',
      'Tap **iCloud Backup**.',
      'Turn on the back-up of this device. From now on it happens by itself when the device is charging, on Wi-Fi and locked.',
      'Tap **Back Up Now** and stay on Wi-Fi until it is done.',
      'Look below that button for the date and time of the last back-up.',
    ] }],
    faq: [
      ['I do not have enough iCloud storage. What now?', 'Remove old back-ups of devices you no longer have, or get more storage. You can also make a back-up on a computer.'],
      ['How do I put the back-up on a new device?', 'While setting up the new device, choose to restore from an iCloud back-up and sign in with the same Apple account.'],
    ],
  },
  'microsoft-authenticator': {
    need: ['Your phone and your computer, side by side', 'The Microsoft Authenticator app from the App Store or Google Play'],
    parts: [
      { title: 'Work or school account', steps: [
        'Sign in on your computer. If Microsoft asks you to keep your account secure, select **Next**. If it asks nothing, go to [aka.ms/mysecurityinfo](https://aka.ms/mysecurityinfo) and add the Authenticator app there.',
        'Install the app on your phone and select **Next** on your computer.',
        'Open the app, allow notifications, choose to add an account and tap **Work or school account**.',
        'Select **Next** on your computer. Scan the QR code on your screen with the app.',
        'Select **Next** again. You get a test notification on your phone. Approve it.',
      ] },
      { title: 'Personal Microsoft account', steps: [
        'On your computer, go to [account.microsoft.com/security](https://account.microsoft.com/security) and sign in.',
        'Select **Manage how I sign in** and then **Add a new way to sign in or verify**.',
        'Choose **Use an app** and continue until you see the QR code.',
        'In the app, tap the plus, choose **Personal account** and scan the QR code.',
        'On the same page, also turn on **Two-step verification**.',
      ] },
    ],
    faq: [
      ['I get a notification while I am not signing in. What do I do?', 'Deny it and change your password right away. Someone else probably knows it.'],
      ['I am getting a new phone. What should I watch out for?', 'Set up the app on your new phone before you erase the old one. If the old one is already gone, the administrator at your work can help.'],
      ['Scanning does not work. Is there another way?', 'Yes. On your computer, choose that you cannot scan the QR code and type the code into the app.'],
    ],
  },
  'google-two-step': {
    need: ['Your Google account and password', 'Your phone'],
    parts: [
      { title: 'Turn on two-step verification', steps: [
        'Go to [myaccount.google.com](https://myaccount.google.com) and select **Security & sign-in**.',
        'Under **How you sign in to Google**, select **Turn on 2-Step Verification**.',
        'Follow the steps on the screen. Preferably choose a prompt on your phone, a passkey or an app with codes. A text message is less safe.',
      ] },
      { title: 'Keep backup codes', steps: [
        'On the same page, select **2-Step Verification**.',
        'Go to **Backup codes**, select **Continue** and then **Get backup codes**.',
        'Print them or write them down, and do not keep them only on your phone. They let you in when you have lost it.',
      ] },
    ],
    faq: [
      ['Do I always need the second step now?', 'Mostly on a new device. On a device you trust you can tell Google not to ask every time.'],
      ['Someone asks me to pass on a code from Google. Is that okay?', 'Never. Google does not ask you for that code by phone, text or mail. Whoever asks wants to get into your account.'],
      ['It does not work with my work account. Why?', 'With an account from work or school the administrator decides what is possible. Ask there.'],
    ],
  },
  'bitwarden-import': {
    need: ['A Bitwarden account with a strong master password', 'Your own computer, not a shared one'],
    warn: 'The file from Chrome or Edge holds all your passwords in readable text. Never mail or share it, and delete it right after importing.',
    parts: [{ steps: [
      'Open the password settings of your browser. Type `chrome://password-manager/settings` in the address bar of Chrome, or `edge://wallet/passwords` in Edge.',
      'Find **Export Passwords**, download the file and save it as CSV. Your computer may ask for your password or PIN.',
      'Open Bitwarden, go to all your items and choose **Import**.',
      'Choose **My vault**, and Chrome or Edge as the file format.',
      'Choose the CSV file and select **Import**.',
      'Check a few passwords in Bitwarden.',
      'Delete the CSV file and empty the recycle bin too.',
      'Turn off saving passwords in your browser, so they are in one place only.',
    ] }],
    faq: [
      ['What if I forget my master password?', 'Bitwarden cannot look it up for you. Write it down and keep it in a safe place at home.'],
      ['Should I change passwords afterwards?', 'Start with the ones you use in more than one place. Give your mail and your bank a new, unique password first.'],
    ],
  },
  'thunderbird-add-account': {
    need: ['A recent version of Thunderbird', 'Your e-mail address and password'],
    parts: [{ steps: [
      'Open Thunderbird. The first time it asks for your account right away. Later, select the menu ☰, then **Add Account** (**New Account** in older versions) and **Email**.',
      'Enter your name and e-mail address and select **Continue**.',
      'Thunderbird looks up the settings of your provider. If they are right, select **Continue**.',
      'Enter your password. With some providers a page opens in your browser where you sign in.',
      'Choose whether you also want to add your address book and calendar, if Thunderbird offers it.',
      'Select **Finish**. Getting your mail can take a while the first time.',
    ] }],
    faq: [
      ['Do I choose IMAP or POP?', 'Almost always IMAP. Your mail then stays on the server and you also see it on your phone.'],
      ['Thunderbird cannot find the settings. What now?', 'Set it up by hand with the servers and ports from the help page of your provider.'],
    ],
  },
};
