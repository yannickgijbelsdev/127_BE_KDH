// Text below a tool. title: page title in search engines. how: steps. faq: [question, answer].
export const EN = {
  'qr-code': {
    title: 'Free QR code generator that never expires',
    how: ['Choose what goes in the code: a link, Wi-Fi, contact details or text.', 'Fill in the fields. The code follows as you type.', 'Download a PNG for screens or an SVG for print, and scan it with your phone to test it.'],
    faq: [
      ['Does the QR code expire?', 'No. The link or text is inside the code itself and does not pass through us. As long as the page behind the link exists, the code works.'],
      ['How do I make a QR code for my Wi-Fi?', 'Choose Wi-Fi and fill in the network name and password. Whoever scans it can connect without typing. Only put it up where everyone may know the password.'],
      ['Which format do I need for print?', 'Take the SVG, which stays sharp at any size. Print the code at 2 by 2 cm or larger and keep the white border, because scanners need it.'],
    ],
  },
  'percentage-calculator': {
    title: 'Percentage calculator: discount, increase and share',
    how: ['Find the line that matches your question.', 'Fill in your two numbers, with a comma or a point.', 'Read the answer on the right.'],
    faq: [
      ['How do you work out a percentage of a number?', 'Divide the percentage by 100 and multiply by the number. 15% of 80 is 0.15 × 80 = 12.'],
      ['How do you work out a percentage increase?', 'Take the old number from the new one, divide by the old one and multiply by 100. From 80 to 92 is 12 / 80 × 100 = 15%.'],
      ['Why is 20% up and 20% down not zero?', 'Because the second 20% is taken from a larger number. 100 plus 20% is 120, and 120 minus 20% is 96.'],
    ],
  },
  'date-calculator': {
    title: 'Days between dates, age and week number calculator',
    how: ['Choose whether to count days, add days or work out an age.', 'Fill in the date.', 'Read the result, with the week number and weekday.'],
    faq: [
      ['Do the first and last day count?', 'The first day counts, the last one does not. From 1 to 8 March is 7 days. Add one if you want to count both.'],
      ['How many working days is it?', 'You see the days from Monday to Friday. Public holidays are not taken off, because they differ by country.'],
      ['Which week numbers do you use?', 'ISO week numbers, which are used in most of Europe. Week 1 is the week with the first Thursday of the year.'],
    ],
  },
  timer: {
    title: 'Online timer with alarm, and stopwatch',
    how: ['Choose Timer or Stopwatch.', 'Fill in the minutes or pick a quick button, and click Start.', 'Keep the tab open. You hear a signal when the time is up.'],
    faq: [
      ['Does the timer run on in another tab?', 'Yes, and the time left is shown in the title of the tab. Browsers can slow down a tab in the background, so the signal may come slightly late.'],
      ['Why do I hear no alarm?', 'Check your volume and whether the tab is muted. A phone with its screen off pauses the page, so keep the screen on.'],
      ['Can I use it as a pomodoro timer?', 'Yes. Take 25 minutes to work and then 5 minutes as a break.'],
    ],
  },
  'decision-wheel': {
    title: 'Decision wheel: spin the wheel to pick a name or choice',
    how: ['Put each choice or name on its own line.', 'Spin the wheel.', 'Take the winner off the wheel to spin again, or copy a link to share the wheel.'],
    faq: [
      ['Is the wheel fair?', 'Yes. The winner is picked first, at random, with the cryptographic generator of your browser. The wheel then turns to that choice. Every line has the same chance.'],
      ['Can I give one choice a bigger chance?', 'Yes, put it on more than one line.'],
      ['Who can see my wheel?', 'Only the people you give the link to. The choices are in the link itself and are not stored by us.'],
    ],
  },
  wishlist: {
    title: 'Make a wishlist with photos, shop links and your top 3',
    how: ['Name your list and add your wishes, with a photo, a link to the shop and the price.', 'Make your top 3: press 1, 2 or 3 at what you want most.', 'Send the link to family and friends. They mark what they will give, so nobody buys the same gift.'],
    faq: [
      ['Can I see what is already chosen?', 'No. Your own list says nothing about what people choose, so it stays a surprise. Only people who open your link see which gifts are taken.'],
      ['Do I need an account?', 'No. Your browser remembers which list is yours. With an account or your private link you can change it on another device too. Your family never needs an account.'],
      ['Who can see my wishlist?', 'Everyone who has the link. It is not in search engines. So do not put an address or other private details on it.'],
      ['How long does my list stay?', 'Until you delete it, or until a year after you last opened it. In an account that is two years. Next to the link you see how long it still works.'],
    ],
  },
  'secret-santa': {
    title: 'Secret Santa generator: draw names online, no sign-up',
    how: ['Put everyone who takes part on their own line. Add who must not draw each other, such as couples.', 'Click Draw names.', 'Send everyone their own link, for example through WhatsApp. The name appears only when that person clicks the button.'],
    faq: [
      ['Do I need e-mail addresses or accounts?', 'No. The name is inside the link. We store nothing and send no mail.'],
      ['Can the organiser see who has whom?', 'The list does not show it, so you can take part yourself. Anyone who opens a link meant for someone else does see what is in it, so open only your own.'],
      ['What if someone loses their link?', 'Send the message again. If you closed the page the draw is gone and you need to draw again, so keep the messages until everyone has their name.'],
    ],
  },
  'team-maker': {
    title: 'Random team maker: split names into groups',
    how: ['Paste the names, one per line or with commas between them.', 'Choose how many teams you want, or how many people fit in one.', 'Click Make teams. Not happy? Shuffle again.'],
    faq: [
      ['What if the number does not divide evenly?', 'Some teams then get one more person. The difference is never more than one.'],
      ['Are the names stored?', 'No. They stay in your browser and are gone when you close the page, so a class list is fine too.'],
    ],
  },
  'dice-coin': {
    title: 'Roll dice, flip a coin or pick a random number',
    how: ['Choose dice, a coin or a number.', 'Choose how many dice or which range you want.', 'Throw, as often as you like.'],
    faq: [
      ['Is it really random?', 'Yes. We use the cryptographic generator of your browser, which can not be predicted. Every outcome has the same chance.'],
      ['Can I roll a D20?', 'Yes. There are dice with 4, 6, 8, 10, 12 and 20 sides, and you can roll up to six at a time.'],
    ],
  },
  'reaction-test': {
    title: 'Reaction time test: how fast are you in milliseconds?',
    how: ['Click the block to start.', 'Wait until it turns amber, then click as fast as you can.', 'After five turns you see your average.'],
    faq: [
      ['What is a good reaction time?', 'On a computer most people score between 200 and 300 milliseconds. Below 200 is very fast.'],
      ['Why is my score different on my phone?', 'A screen, a mouse and a browser need some time themselves, and that differs per device. Compare scores on the same device.'],
    ],
  },
  'typing-test': {
    title: 'Typing speed test: words per minute in English or Dutch',
    how: ['Choose English or Dutch and how long you want to type.', 'Start typing. The clock starts with your first letter.', 'Press the space bar after each word. Your score appears when the time is up.'],
    faq: [
      ['How is the speed worked out?', 'A word counts as five keystrokes, spaces included. That is the usual way to compare typing speed. Only correct words count.'],
      ['What is a good typing speed?', 'Around 40 words per minute is average. People who touch type often reach 60 or more.'],
    ],
  },
  'payment-qr': {
    title: 'Payment QR code generator for SEPA bank transfers',
    how: ['Fill in your name and IBAN, and if you like an amount and a message.', 'Scan the code with your own banking app and check that everything is right.', 'Download the code and put it on your invoice, poster or table card.'],
    faq: [
      ['Which banking apps read this code?', 'The code follows the European standard of the European Payments Council. The Belgian banks agreed through Febelfin how it goes on invoices. In other countries it depends on the bank, so test it with the bank of your customers.'],
      ['Can anything go wrong with my money?', 'The code only fills in the transfer. The payer sees everything again and has to approve it. No money or information passes through 127.'],
      ['Can I use a Belgian structured communication?', 'Yes. Type it as +++123/4567/89012+++ or as twelve digits. If the check digits are right, it goes into the proper field.'],
    ],
  },
  'vat-calculator': {
    title: 'VAT calculator for Belgium and the Netherlands',
    how: ['Choose whether to add VAT or take it out.', 'Fill in the amount.', 'Pick a Belgian or Dutch rate, or type your own.'],
    faq: [
      ['How do you take 21% VAT out of an amount?', 'Divide the amount by 1.21. Of 121 euro with VAT, 100 euro is without VAT, so the VAT is 21 euro. Taking off 21% gives the wrong answer.'],
      ['Which VAT rates are there?', 'Belgium uses 21%, 12% and 6%. The Netherlands uses 21% and 9%. Both also have exemptions and a zero rate. Ask your accountant or the tax office which rate applies to your product.'],
      ['Why is it sometimes one cent off my invoice?', 'Because rounding can happen per line or on the total. Here we round the total.'],
    ],
  },
  'iban-check': {
    title: 'IBAN checker: find typos in an account number',
    how: ['Paste or type the account number. Spaces are fine.', 'You see at once whether it is right, and if not, what is wrong.', 'Copy the number neatly in groups of four.'],
    faq: [
      ['How does the check work?', 'Every country has a fixed length, and the two digits after the country code are a check on the rest. One wrong digit or two swapped digits are therefore noticed.'],
      ['Does it tell me whose account it is?', 'No. It does not say whether the account exists or who owns it. When you make a transfer, your bank compares the name with the number.'],
      ['Is the number sent anywhere?', 'No, the check runs in your browser.'],
    ],
  },
  'structured-communication': {
    title: 'Belgian structured communication generator and checker (OGM/VCS)',
    how: ['Choose Create one and fill in your invoice or customer number, up to ten digits.', 'Copy the communication with its check digits.', 'Received one? Choose Check one and paste it.'],
    faq: [
      ['How are the check digits worked out?', 'Divide the first ten digits by 97. The remainder is the check, written with two digits. If the remainder is 0, it becomes 97.'],
      ['Can I use any number?', 'Yes, as long as it has at most ten digits. Use a different one for every invoice, so you recognise every payment.'],
      ['What is it for?', 'Belgian companies put it on their invoices. The bank refuses a transfer with a typo in it, and accounting software matches the payment to the invoice.'],
    ],
  },
  'company-number': {
    title: 'VAT number checker for Belgium, the Netherlands and the EU',
    how: ['Type the number, with or without points and country code.', 'You see whether it is well formed.', 'Look it up in VIES or the Belgian register to see if the company is active.'],
    faq: [
      ['What is the difference between a Belgian company number and a VAT number?', 'It is the same number of ten digits. For the VAT number you put BE in front. Not every company is registered for VAT, so a valid company number is not always an active VAT number.'],
      ['Do you know the Dutch numbers of sole traders?', 'Yes. They received a new VAT number in 2020 with its own check, and we test that one too.'],
      ['Why do you only look at the shape for other countries?', 'Every country has its own check rules. We calculate them for Belgium and the Netherlands. For the other EU countries we look at the length and the characters.'],
    ],
  },
  'keyboard-test': {
    title: 'Keyboard tester: check which keys still work',
    how: ['Click the keyboard on the screen.', 'Press every key. Amber is down, green has worked.', 'Hold several keys at once to see how many your keyboard can handle.'],
    faq: [
      ['Does it work with other layouts than QWERTY?', 'Yes. We look at the position of the key. In Chrome and Edge the letters of your own layout are shown at once, in other browsers they appear when you press the key.'],
      ['Why does nothing happen with the Fn key?', 'That key is handled inside the keyboard and does not reach the browser. It may work perfectly well.'],
      ['What is ghosting?', 'Cheaper keyboards sometimes miss a key when three or more are down at once. Hold your favourite combination and see whether every key turns amber.'],
    ],
  },
  'refresh-rate': {
    title: 'Refresh rate test: is your screen running at 60, 120 or 144 Hz?',
    how: ['Put the page on the screen you want to test.', 'Wait a few seconds without scrolling or changing tabs.', 'Compare the number with what your screen should reach.'],
    faq: [
      ['My screen can do 144 Hz but I see 60. What now?', 'In Windows, open the Display settings, go to Advanced display and choose the higher rate. Check your cable too, because some ports and cables stop at 60 Hz.'],
      ['Why is the measured number not round?', 'Screens rarely run at exactly 60 or 144 Hz. 59.94 or 143.9 is normal. At the top we show the nearest common value.'],
      ['My laptop shows less on battery. Is that right?', 'It can be. Many laptops, phones and browsers lower the rate to save power.'],
    ],
  },
  'speaker-test': {
    title: 'Speaker and headphone test: left, right and frequency',
    how: ['Turn the volume down.', 'Click Left and Right and hear whether the sound comes from the right side.', 'Play the rising tone to hear where your speakers drop out or rattle.'],
    faq: [
      ['Left and right are swapped. Why?', 'Usually the headphones are on the wrong way round or the speaker cables are swapped. If you hear both sides at once, see if mono audio is on in the accessibility settings.'],
      ['From which tone will I hear nothing?', 'Young ears hear up to about 20,000 Hz. That drops with the years, and above 50 a limit of 12,000 Hz is quite normal. This is not a hearing test.'],
    ],
  },
  'domain-check': {
    title: 'SPF, DKIM and DMARC checker for your domain',
    how: ['Type your domain, website or e-mail address.', 'Read for each part whether it is right and what to do if it is not.', 'Copy the link and send it to your IT person or hosting company. They see the same check.'],
    faq: [
      ['Why does my mail end up in spam?', 'Often SPF, DKIM or DMARC is missing or wrong. Large mail providers such as Gmail and Outlook require them from anyone who sends a lot of mail, and refuse mail that does not comply. Other causes, such as a bad reputation of the sending server, are not visible here.'],
      ['What do SPF, DKIM and DMARC do?', 'SPF says which servers may send mail for your domain. DKIM puts a signature on every mail. DMARC tells a receiver what to do when those two do not match.'],
      ['It says no DKIM was found. Is that bad?', 'Yes, if you send mail from this domain. Without DKIM, many mail providers refuse your mail or put it in spam. If it says "DKIM is missing", turn it on at your mail provider. If it says "DKIM not found", it may sit under a name we do not know. Fill in that name, the selector, to be sure. You find it in the DKIM settings of your mail provider.'],
    ],
  },
  'microsoft-365': {
    title: 'Microsoft 365 tenant name check and DNS records',
    how: ['Type a name to see if name.onmicrosoft.com already exists.', 'Fill in the domain you want to use with Microsoft 365, and your tenant name if you have one.', 'Copy the records to the DNS of your domain. You see at once which ones are already right.'],
    faq: [
      ['Can I change my onmicrosoft.com name later?', 'You cannot rename an existing one. You can add another onmicrosoft.com name and make that the fallback domain. So pick a good name from the start.'],
      ['Why do I have to copy some records from Microsoft?', 'For new domains Microsoft puts a character of its own choice in the DKIM and MX values. It does not follow from your domain name. If we find the right value in the DNS of Microsoft, we fill it in. Otherwise we say where it is.'],
      ['Which DMARC setting do I choose?', 'Start with only watching (p=none). Once SPF and DKIM are right for everything that sends mail for your domain, move to quarantine and then to reject.'],
      ['I already have an SPF record. What now?', 'A domain may only have one. We add Microsoft to the record that is already there, so your other senders keep working. Replace the old record with the new one.'],
    ],
  },
  'json-formatter': {
    title: 'JSON formatter and validator',
    how: ['Paste your JSON.', 'Choose the indent, or put everything on one line.', 'Copy the result. If there is a mistake, you read where.'],
    faq: [
      ['What are the most common mistakes in JSON?', 'A comma after the last element, single quotes instead of double ones, and keys without quotes. Comments are not allowed either.'],
      ['Is my JSON sent anywhere?', 'No, everything happens in your browser.'],
    ],
  },
  base64: {
    title: 'Base64 encoder and decoder',
    how: ['Choose Encode or Decode.', 'Type or paste your text.', 'Copy the result.'],
    faq: [
      ['Does Base64 protect my data?', 'No. Anyone can turn it back, so do not use it to hide passwords.'],
      ['What is it for?', 'To pass data where only plain text is allowed, such as in e-mail, JSON or a web address. The result is about a third longer.'],
    ],
  },
  'url-encoder': {
    title: 'URL encoder and decoder',
    how: ['Choose Encode or Decode.', 'Paste your text or address.', 'Tick that it is a whole address when characters such as / and ? must stay.'],
    faq: [
      ['What does %20 mean in a web address?', 'It is a space. Some characters are not allowed in a web address and are replaced by a % and their code.'],
      ['When do I tick the whole address?', 'When you paste a full address that must keep working. Leave it off when your text becomes a value in an address, for example after ?search=.'],
    ],
  },
  'jwt-decoder': {
    title: 'JWT decoder: read a JSON Web Token',
    how: ['Paste the token. Bearer in front of it may stay.', 'Read the header and the payload.', 'See at the top whether the token has expired.'],
    faq: [
      ['Is it safe to paste a token here?', 'The token stays in your browser and is not sent. Always be careful with tokens that are still valid, because whoever has one can use it.'],
      ['Do you check the signature?', 'No, that needs the key of the issuer. Anyone can read the content of a JWT, so do not put secrets in it.'],
    ],
  },
  'text-diff': {
    title: 'Compare two texts and see the differences',
    how: ['Paste the old text on the left and the new one on the right.', 'Green is added, red and struck through is removed.', 'Change either text and the result follows at once.'],
    faq: [
      ['Are my texts stored?', 'No, so you can compare contracts or code without them leaving your device.'],
      ['Can I compare long texts?', 'Yes. Very long texts are compared per line instead of per word, to keep it fast.'],
    ],
  },
  'dead-pixel': {
    title: 'Dead pixel test for your monitor, laptop or phone',
    how: ['Clean your screen first, because dust looks like a dead pixel.', 'Start the test and look at every colour on the full screen.', 'If you see a dot that does not follow, remember the place and check it on the other colours.'],
    faq: [
      ['What is the difference between a dead and a stuck pixel?', 'A dead pixel stays black on every colour. A stuck pixel stays red, green or blue. A stuck one sometimes recovers, a dead one rarely.'],
      ['Can I get a new screen?', 'That depends on the shop and the maker. Many brands accept a few faulty pixels and replace the screen only from a certain number. Test a new screen right away, while you can still return it.'],
      ['Does it work on my phone or TV?', 'Yes, on any device with a browser. Tap for the next colour. On an iPhone part of the browser bar can stay visible.'],
    ],
  },
  'printer-test': {
    title: 'Printer test page: check colours, lines and nozzles',
    how: ['Choose a pattern. The full test is a good start.', 'Click Print test page and print at actual size, in colour.', 'Look for stripes, missing colours and slanted lines.'],
    faq: [
      ['There are white stripes through the colours. What do I do?', 'On an inkjet printer the nozzles are probably clogged. Let the printer clean its head from its menu and print again. Do not do this too often in a row, because it uses a lot of ink.'],
      ['One colour is missing. Is the cartridge empty?', 'It may be, but a cartridge that was not used for a long time also dries out. Look at the ink level first, then clean the print head.'],
      ['How much ink does the test use?', 'The full test uses a little of every colour. To save ink, print only Text sharpness or Line resolution.'],
    ],
  },
  'webcam-audio': {
    title: 'Webcam and microphone test before your video call',
    how: ['Click Start and give your browser permission.', 'See if your picture appears.', 'Speak. The bar should move.'],
    faq: [
      ['I see no picture. What can I do?', 'Close other programs that use the camera, such as Teams or Zoom. Check for a cover over the lens, and see if the browser has permission through the icon next to the web address.'],
      ['Is anything recorded?', 'No. Picture and sound stay in your browser and stop when you click Stop or close the page.'],
      ['The bar does not move. Is my microphone broken?', 'Often the wrong microphone is selected. Choose the right one in the settings of your browser or computer and start again.'],
    ],
  },
  'image-converter': {
    title: 'Image converter: PNG, JPG and WEBP without uploading',
    how: ['Choose or drop an image.', 'Choose the format and, for JPG and WEBP, the quality.', 'Convert and download the result.'],
    faq: [
      ['Which format should I choose?', 'JPG for photos that must work everywhere, PNG for logos and screenshots or when the background must stay transparent, and WEBP for websites, because it is usually smaller.'],
      ['Can I convert HEIC photos from an iPhone?', 'Only if your browser can open HEIC. Safari can, Chrome and Firefox usually can not.'],
      ['Are my photos uploaded?', 'No. The conversion runs on your own device.'],
    ],
  },
  'image-compressor': {
    title: 'Image compressor: make photos smaller without uploading',
    how: ['Choose or drop a photo.', 'Choose the quality and, if you like, a smaller size.', 'Compress the photo, compare the size and download it.'],
    faq: [
      ['Which quality is good?', 'At around 70% you hardly see a difference in a normal photo. For a website, 1920 pixels wide is plenty.'],
      ['Are my photos uploaded?', 'No, your photo does not leave your device.'],
      ['Is the location removed from the photo?', 'Yes. The photo is built up again, and details such as the place and the camera are left out.'],
    ],
  },
  'pdf-merge': {
    title: 'Merge PDF files for free, without uploading',
    how: ['Choose two or more PDF files at once.', 'Check the order below the box. They are merged that way.', 'Click Merge PDFs and download the new file.'],
    faq: [
      ['Do my files leave my computer?', 'No. The merging happens in your browser, so contracts and invoices are fine too.'],
      ['How do I change the order?', 'The files are in the order your computer passes them on, usually by name. Put a number in front of the names, such as 1, 2 and 3, and choose them again.'],
      ['Why does it fail with a protected PDF?', 'A PDF with a password can not be read. Remove the password first in the program it was made with.'],
    ],
  },
  'pdf-compress': {
    title: 'Compress a PDF online without uploading',
    how: ['Choose a PDF.', 'Click Optimize PDF.', 'Compare the size and download the file.'],
    faq: [
      ['Why does my PDF hardly get smaller?', 'We build the file up in a more compact way but do not touch the photos in it. A scanned PDF is almost entirely photos, so it changes little. Scan it again at a lower resolution, for example 150 dpi.'],
      ['Do I lose quality?', 'No. Text and images stay as they are. Only details such as the author and the title are removed.'],
    ],
  },
  'password-generator': {
    title: 'Strong password generator',
    how: ['Choose the length. Take at least 16 characters.', 'Choose which kinds of characters may be used.', 'Copy the password and keep it in a password manager.'],
    faq: [
      ['How long should a password be?', 'With 16 random characters you are fine. Length helps more than odd symbols.'],
      ['Is it safe to make a password on a website?', 'Here it is: it is made in your browser with the cryptographic generator and is not sent or stored. You can test it by turning your internet off, it still works.'],
      ['Do I need a different one for every site?', 'Yes. If one site is hacked, your other accounts stay safe. Turn on two-step verification where you can as well.'],
    ],
  },
  'dns-lookup': {
    title: 'DNS lookup: all records of a domain',
    how: ['Type a domain, without https:// in front.', 'Choose a type of record, or ALL for the most used ones.', 'Read the result, with the TTL.'],
    faq: [
      ['Which record do I need?', 'A and AAAA point to the web server, MX to the mail server, NS to the name servers, and TXT holds SPF and checks for services, among other things.'],
      ['I changed something but still see the old value. How long does it take?', 'Until the old value expires. The TTL is that time in seconds: 3600 is an hour. Lower the TTL a day before you move, and it goes faster.'],
      ['Where does the data come from?', "From Cloudflare's public DNS service. It sees which domain you look up and your IP address."],
    ],
  },
  'subnet-calculator': {
    title: 'Subnet calculator: network, broadcast and number of hosts',
    how: ['Type an address with its CIDR, such as 192.168.1.0/24.', 'Read the network, the mask and the first and last address.', 'Copy everything at once for your documentation.'],
    faq: [
      ['How many devices fit in a /24?', '254. A /24 has 256 addresses, but the first is the network itself and the last is for broadcast. A /25 has 126 and a /26 has 62.'],
      ['What is a /31 or /32?', 'A /32 is one address. A /31 has two and is used for a link between two routers. No addresses are taken off for network and broadcast there.'],
      ['Which ranges are for a private network?', '10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16. These addresses are not used on the internet.'],
    ],
  },
  'webp-to-jpg': {
    title: 'Convert WEBP to JPG without uploading',
    how: ['Choose or drop your WEBP file.', 'Choose the quality. 90% is a good start.', 'Click Convert image and download the JPG.'],
    faq: [
      ['Why do I always get WEBP when I save a picture from a website?', 'Websites use WEBP because the file is smaller. Not every program opens it, so JPG can be handier.'],
      ['What happens to a transparent background?', 'JPG has no transparency, so the background becomes white. Choose PNG if it must stay transparent.'],
      ['Is my photo uploaded?', 'No, your photo stays on your device.'],
    ],
  },
  'png-to-jpg': {
    title: 'Convert PNG to JPG without uploading',
    how: ['Choose or drop your PNG.', 'Choose the quality.', 'Click Convert image and download the JPG.'],
    faq: [
      ['When is JPG better than PNG?', 'For photos. A photo saved as JPG is often much smaller than the same photo as PNG. For logos, text and screenshots PNG stays sharper.'],
      ['What happens to transparent parts?', 'They become white, because JPG has no transparency.'],
    ],
  },
  'jpg-to-png': {
    title: 'Convert JPG to PNG without uploading',
    how: ['Choose or drop your JPG.', 'Click Convert image.', 'Download the PNG.'],
    faq: [
      ['Does my photo get sharper as a PNG?', 'No. What was lost when it was saved as JPG does not come back. You do lose nothing more when you save the PNG again later.'],
      ['Why is the PNG so much larger?', 'PNG stores every pixel exactly. For photos that makes large files.'],
      ['Do I get a transparent background?', 'No, the background of the JPG stays. You need a photo editor to take it out.'],
    ],
  },
  'mp4-to-mp3': {
    title: 'Convert MP4 to MP3: take the sound out of a video',
    how: ['Choose or drop your video.', 'Leave MP3 selected, or pick another format.', 'Click Convert audio and download the sound.'],
    faq: [
      ['Can I convert a YouTube video?', 'No, you need the file itself. Only convert videos you have the rights to.'],
      ['How long does it take?', 'That depends on your device and the length of the video. A few minutes of video usually goes quickly, a full film may need too much memory.'],
      ['Is my video uploaded?', 'No, the conversion runs on your own device, so you do not have to send large files either.'],
    ],
  },
  'video-to-gif': {
    title: 'Convert a video to GIF, free in your browser',
    how: ['Choose a short clip, ideally under ten seconds.', 'Leave GIF selected and click Convert video.', 'Download the GIF and share it.'],
    faq: [
      ['Why is my GIF so large?', 'GIF is an old format that compresses badly. We make it 480 pixels wide with 12 frames per second to keep it small. A shorter clip helps most.'],
      ['Does a GIF have sound?', 'No, the format can not hold it. If you need sound, choose MP4.'],
    ],
  },
  'audio-converter': {
    title: 'Audio converter: MP3, WAV, FLAC, OGG and M4A',
    how: ['Choose an audio file or a video.', 'Choose the format. Under Settings you can cut the sound and change the codec, bitrate, channels, frequency and volume.', 'Convert it and download the result.'],
    faq: [
      ['Which format should I choose?', 'MP3 works everywhere. WAV and FLAC keep everything but are large. M4A often sounds slightly better than MP3 at the same size.'],
      ['Does an MP3 sound better as a WAV?', 'No. What was left out when the MP3 was made does not come back.'],
    ],
  },
  'audio-compressor': {
    title: 'Audio compressor: make an MP3 or recording smaller',
    how: ['Choose an audio file.', 'Choose the bitrate. Lower is smaller.', 'Compress it and download the MP3.'],
    faq: [
      ['Which bitrate is good?', 'For music 128 to 192 kbps is fine. For speech or a podcast 64 kbps is enough.'],
      ['Why did my file get larger?', 'It already had a lower bitrate than the one you chose. Pick a lower one.'],
    ],
  },
  'video-converter': {
    title: 'Video converter: MP4, WEBM, MKV and GIF',
    how: ['Choose a video.', 'Choose the format. MP4 works on nearly every device.', 'Convert the video and download it.'],
    faq: [
      ['How large can my video be?', 'There is no fixed limit, but your browser must be able to hold it in memory. Clips of a few minutes work best.'],
      ['Why does it take so long?', 'Your own device does the work, not a server. That is slower, but your video stays with you.'],
    ],
  },
  'video-compressor': {
    title: 'Compress a video for e-mail or WhatsApp',
    how: ['Choose a video.', 'Choose how much smaller it may get and, if you like, a lower resolution.', 'Compress the video and compare the size.'],
    faq: [
      ['How do I get a video small enough for e-mail?', 'Choose 480p and a higher CRF, such as 30. Many mailboxes accept up to 20 or 25 MB. If it is still too large, share it with a link.'],
      ['What is CRF?', 'A measure of compression. 23 is good quality, 28 is clearly smaller and from 32 you see the loss.'],
    ],
  },
  'json-yaml': {
    title: 'JSON to YAML converter, and YAML to JSON',
    how: ['Paste your JSON or YAML.', 'Click the direction you need.', 'Copy the result.'],
    faq: [
      ['Are comments in my YAML kept?', 'No. JSON has no comments, so they are lost in the conversion.'],
      ['Why do I get an error in my YAML?', 'Usually the indent is wrong. Use spaces instead of tabs, and put a space after every colon.'],
    ],
  },
  'json-xml': {
    title: 'JSON to XML converter, and XML to JSON',
    how: ['Paste your JSON or XML.', 'Click the direction you need.', 'Copy the result.'],
    faq: [
      ['What happens to attributes in XML?', 'They are not taken over. Only the elements and their content end up in the JSON.'],
      ['Does a number become text?', 'Yes, from XML to JSON every value becomes text, because XML makes no difference between text and numbers.'],
    ],
  },
  'csv-json': {
    title: 'CSV to JSON converter, and JSON to CSV',
    how: ['Paste your CSV with the column names on the first line.', 'Click CSV → JSON, or paste JSON and click the other button.', 'Copy the result.'],
    faq: [
      ['Does it work with a CSV from Excel?', 'Yes. In many European countries Excel puts semicolons between the columns. We recognise those too.'],
      ['Can a cell hold a comma?', 'Yes, if the cell is between double quotes. Excel does that by itself.'],
    ],
  },
  'jwt-generator': {
    title: 'JWT generator: create and sign a token',
    how: ['Fill in the payload as JSON.', 'Fill in the secret and choose the algorithm.', 'Generate the token and copy it.'],
    faq: [
      ['Can I make tokens for my real site here?', 'Use this for testing. A real token belongs on your server, made with a key that is kept nowhere else.'],
      ['Which claims do I use?', 'Common ones are sub (the user), iat (issued at) and exp (expires at). The times are Unix time in seconds.'],
    ],
  },
  'hash-generator': {
    title: 'Hash generator: MD5, SHA-1, SHA-256 and SHA-512',
    how: ['Type or paste a text.', 'The four hashes appear at once.', 'Copy the one you need.'],
    faq: [
      ['Can I turn a hash back into the text?', 'No, that is the point of it. Short or well-known texts can be guessed by trying them all, though.'],
      ['Which hash should I choose?', 'SHA-256 for nearly everything. MD5 and SHA-1 are no longer secure and only serve to compare files. For passwords, use a slow hash such as bcrypt or Argon2.'],
    ],
  },
  'password-strength': {
    title: 'How strong is my password? Test it',
    how: ['Type a password that resembles yours.', 'Read the strength and the number of bits.', 'Make it longer until it is strong enough.'],
    faq: [
      ['Is it safe to type a password here?', 'It stays in your browser and is not sent. It is still a good habit to test one that resembles yours instead of the real one.'],
      ['What do the bits mean?', 'How hard it is to guess. Every bit doubles the work. From 70 we call it strong.'],
      ['My password scores well, but is it good?', 'Not always. We look at length and kinds of characters, not at whether it is a known word. Welcome2026! scores high and is still a bad choice.'],
    ],
  },
  'uuid-generator': {
    title: 'UUID and GUID generator (version 4)',
    how: ['Five UUIDs are ready at once.', 'Click the button for five new ones.', 'Copy one or all of them.'],
    faq: [
      ['Can the same UUID come up twice?', 'In theory yes, in practice no. There are 2 to the power of 122 possibilities.'],
      ['What is the difference with a GUID?', 'None. GUID is the name Microsoft uses.'],
    ],
  },
  'case-converter': {
    title: 'Case converter: upper case, lower case, camelCase and more',
    how: ['Type or paste your text.', 'You see it written in eight ways.', 'Copy the line you need.'],
    faq: [
      ['I typed a whole text with Caps Lock on. Can I fix it?', 'Yes. Paste the text and copy the lower case line. You only need to put back the capitals at the start of sentences.'],
      ['What are camelCase and snake_case for?', 'For names in code, where spaces are not allowed. Which one you use depends on the language and the habits of your team.'],
    ],
  },
  'remove-duplicate-lines': {
    title: 'Remove duplicate lines from a list',
    how: ['Paste your list, with one item per line.', 'Click Remove duplicates.', 'Copy the list without duplicates.'],
    faq: [
      ['Does the order stay the same?', 'Yes. The first of each line stays where it was.'],
      ['Why are two equal lines still there?', 'Probably a capital differs or there is a space at the end. To a computer those are different lines.'],
    ],
  },
  'sort-lines': {
    title: 'Sort lines alphabetically or by number',
    how: ['Paste your list, with one item per line.', 'Choose A → Z, Z → A or Numeric.', 'Copy the sorted list.'],
    faq: [
      ['Why does 10 come before 2?', 'Because the list is sorted as text. Use Numeric for lists of numbers.'],
      ['What about accents?', 'An é is placed with the e, as in a dictionary.'],
    ],
  },
  'word-counter': {
    title: 'Word counter with characters and reading time',
    how: ['Type or paste your text.', 'The counter follows as you write.', 'Read the number of words, characters and lines.'],
    faq: [
      ['How is the reading time worked out?', 'We count 200 words per minute, a normal pace for someone who reads calmly.'],
      ['Do spaces count as characters?', 'Under Characters they do, under Characters (no spaces) they do not. Check which one your assignment means.'],
      ['How many pages is 1000 words?', 'About two, in size 11 with normal line spacing.'],
    ],
  },
  'sql-formatter': {
    title: 'SQL formatter: make a query readable',
    how: ['Paste your query.', 'Click Format.', 'Copy the result.'],
    faq: [
      ['Does the meaning of my query change?', 'No, only spaces and line breaks change.'],
      ['Is my query sent or run?', 'No. Everything happens in your browser. There is no database behind it.'],
    ],
  },
  'html-formatter': {
    title: 'HTML formatter and beautifier',
    how: ['Paste your HTML.', 'Click Format.', 'Copy the result.'],
    faq: [
      ['Are mistakes in my HTML fixed?', 'No, only the layout changes. The indent does make a forgotten closing tag easier to spot.'],
      ['Can I paste HTML with private data?', 'The text stays in your browser and is not sent.'],
    ],
  },
  'css-formatter': {
    title: 'CSS formatter and beautifier',
    how: ['Paste your CSS.', 'Click Format.', 'Copy the result.'],
    faq: [
      ['Can I make minified CSS readable again?', 'Yes. Every property gets its own line. Comments that were removed when it was minified do not come back.'],
      ['Does it work with SCSS?', 'Simple SCSS usually works, but the tool is made for CSS.'],
    ],
  },
  'js-formatter': {
    title: 'JavaScript formatter and beautifier',
    how: ['Paste your code.', 'Click Format.', 'Copy the result.'],
    faq: [
      ['Can I read minified code with it?', 'You get neat lines and indents, but the short variable names stay as they are.'],
      ['Is my code run?', 'No, it is only laid out as text, in your browser.'],
    ],
  },
  'regex-tester': {
    title: 'Regex tester for JavaScript regular expressions',
    how: ['Type your pattern, without slashes around it.', 'Choose the flags, such as g for all matches and i to ignore case.', 'Paste a text and see what is found.'],
    faq: [
      ['Which language is this for?', 'JavaScript. Other languages are very similar but differ in details such as lookbehind and named groups.'],
      ['Why does my pattern match too much?', '.* takes as much as it can. With .*? it stops at the first chance.'],
    ],
  },
  'unix-timestamp': {
    title: 'Unix timestamp converter: epoch to date and back',
    how: ['Paste a Unix time in seconds and read the date.', 'Or fill in a date to get the Unix time.', 'Copy the result.'],
    faq: [
      ['What is Unix time?', 'The number of seconds since 1 January 1970 at midnight UTC. Computers use it because it is the same all over the world.'],
      ['My number has 13 digits and the date is wrong. Why?', 'Then it is in milliseconds. Take off the last three digits.'],
      ['Why is it an hour or two off?', 'The time is in UTC. In Belgium and the Netherlands it is one hour later in winter and two in summer.'],
    ],
  },
  'cron-generator': {
    title: 'Cron expression generator and explainer',
    how: ['Pick an example or type five fields yourself.', 'Read below what the expression does.', 'Copy it to your crontab.'],
    faq: [
      ['What do the five fields mean?', 'Minute, hour, day of the month, month and day of the week, in that order. An asterisk means every.'],
      ['How do I run something every 15 minutes?', 'With */15 * * * *.'],
      ['Which time zone does cron use?', 'That of the server, which is often UTC. Check it if your task runs at the wrong hour.'],
    ],
  },
  'http-status': {
    title: 'HTTP status codes: what do 404, 500 and 502 mean?',
    how: ['Type a code or a word.', 'Read the meaning.'],
    faq: [
      ['What is the difference between 401 and 403?', 'With 401 you are not signed in. With 403 the server knows who you are, but you are not allowed in.'],
      ['What is the difference between 301 and 302?', '301 is a permanent move, 302 a temporary one. With 301, search engines take over the new address.'],
      ['What do I do about a 502 or 504?', 'The website gets no proper answer from a server behind it. As a visitor you can only wait and try again later.'],
    ],
  },
  'mime-type': {
    title: 'MIME type lookup by file extension',
    how: ['Type an extension, such as png or json.', 'Read the MIME type.', 'Copy it to your code or server settings.'],
    faq: [
      ['What is a MIME type for?', 'It tells a browser what kind of file is coming. If it is wrong, a file may be downloaded instead of shown, for example.'],
      ['My extension is not listed. What now?', 'Then we show application/octet-stream, the general type for unknown files.'],
    ],
  },
  'user-agent': {
    title: 'What browser do I have? User agent parser',
    how: ['Your own user agent is already filled in.', 'Read which browser, system and device it holds.', 'Paste another one to read it, for example from a log file.'],
    faq: [
      ['Why does it say Windows 10 when I have Windows 11?', 'Browsers send the same for both. The user agent alone does not show the difference.'],
      ['Can I trust a user agent?', 'No, anyone can change it. Use it for statistics, not for security.'],
    ],
  },
  'website-test': {
    title: 'Website test: a score out of 100 and what to improve',
    how: ['Type the address of a website, such as example.com.', 'Watch what is being tested: the response time, every file and every point we check. We measure several times, so it takes about a quarter of a minute.', 'Start with the first improvement. It wins you the most points.'],
    faq: [
      ['How is the score calculated?', 'Speed counts for 40 of the 100 points. Findability, security and mobile use count for 20 each. Every improvement shows how much it costs you.'],
      ['Why does Google PageSpeed give another number?', 'Google opens the page in a real browser and imitates a slow phone. We measure from our server what your website sends. Use the numbers side by side.'],
      ['Is my whole website tested?', 'No, only the page you fill in. Try a product or contact page as well.'],
      ['What happens to the address I fill in?', 'Our server opens the page and forgets it afterwards. The website itself sees a visit from our server, not your IP address.'],
    ],
  },
  'security-scan': {
    title: 'Website security scan: find leaks and what is open',
    how: ['Type the address of a website, such as example.com, and run the quick scan.', 'Is it your own website? Choose the full scan and put your code on it. Then we also look for open files, leaked keys and open ports.', 'Solve what is urgent first. With every problem you read what to do.'],
    faq: [
      ['Why do I have to prove that a website is mine?', 'The full scan shows where a website leaks. Nobody else should get to see that. The quick scan only looks at what every visitor already gets, so it works on any website.'],
      ['Can the scan break anything?', 'No. It only reads, about a hundred requests in a full scan. It does not guess passwords and changes nothing. A firewall may notice it.'],
      ['Is my website safe when nothing is found?', 'Not for certain. We look for common mistakes from the outside. A leak behind a login or in your own code needs a test by a person.'],
      ['What do you keep?', 'Nothing. We name an open file or leaked key, but do not show or keep what is in it. The key that belongs to your code stays in your browser.'],
    ],
  },
  'whois-lookup': {
    title: 'WHOIS lookup for .be and every other extension',
    how: ['Type a domain, such as example.com.', 'Read since when it exists, when it expires and which registrar it is at.', 'Look at the bottom for the full answer of the registry.'],
    faq: [
      ['Why do I not see the name of the owner?', 'Many registries leave it out since the privacy law GDPR. For .be, DNS Belgium does show companies and organisations, but only on its own website. The button with the result opens the right page there. Contacts that the registry does publish, such as onsite or technical contacts, are shown here. To reach the owner, try the website itself or the registrar.'],
      ['Why is there no expiry date for .be?', 'DNS Belgium, the registry of .be, does not share it. You do see since when the domain exists and at which registrar.'],
      ['Where does the data come from?', 'Our server asks the registry of the extension directly. That registry sees the domain, but not your IP address. Your browser asks the DNS service of Cloudflare where the website and mail run.'],
    ],
  },
  'color-palette': {
    title: 'Color palette generator from one color',
    how: ['Choose a base colour.', 'You get seven shades and the complementary colour.', 'Take over the hex code shown below it.'],
    faq: [
      ['What do I do with a complementary colour?', 'It sits on the other side of the colour wheel, so it stands out. Use it sparingly, for a button for example.'],
      ['Which shade is good for text?', 'Take one of the darkest on a light background. There must be enough contrast, at least 4.5 to 1 for normal text.'],
    ],
  },
  'css-gradient': {
    title: 'CSS gradient generator',
    how: ['Choose two colours.', 'Choose linear or radial and set the angle.', 'Copy the CSS.'],
    faq: [
      ['How do I avoid a grey middle?', 'That happens with two opposite colours. Choose colours that are closer together.'],
      ['Does it work in every browser?', 'Yes, all current browsers support linear-gradient and radial-gradient.'],
    ],
  },
  'box-shadow': {
    title: 'CSS box shadow generator',
    how: ['Move the sliders and watch the example.', 'Copy the CSS.', 'Paste it with the element that should get a shadow.'],
    faq: [
      ['How do I get a soft shadow?', 'Take a lot of blur, a small shift down and little opacity, 10% for example.'],
      ['What does spread do?', 'It makes the shadow larger or, with a number below zero, smaller than the element.'],
    ],
  },
  'border-radius': {
    title: 'CSS border radius generator',
    how: ['Set each corner by itself.', 'Watch the example.', 'Copy the CSS.'],
    faq: [
      ['How do I make a circle?', 'Give a square element border-radius: 50%.'],
      ['In which order are the four numbers?', 'Top left, top right, bottom right and bottom left, so clockwise.'],
    ],
  },
  'ip-calculator': {
    title: 'IP calculator: network, mask and hosts',
    how: ['Type an IPv4 address.', 'Type the CIDR, such as 24.', 'Read the network, the mask and the range.'],
    faq: [
      ['How do I find the CIDR for a subnet mask?', '255.255.255.0 is /24, 255.255.0.0 is /16 and 255.255.255.128 is /25. The number counts the fixed bits.'],
      ['What is the first usable address?', 'The one after the network address. The router often gets it, but that is a habit and not a rule.'],
    ],
  },
  'port-lookup': {
    title: 'Port lookup: which service uses which port?',
    how: ['Type a port or a service, such as 443 or ssh.', 'Read which service normally runs on it.'],
    faq: [
      ['Which ports do I open for a website?', '443 for HTTPS and 80 to send visitors on from HTTP. More is usually not needed.'],
      ['Which ports should never be open to the internet?', 'Those of databases such as 3306, 5432, 6379 and 27017, and preferably 3389 (RDP) and 445 (SMB) as well. Use a VPN for those.'],
    ],
  },
  'week-number': {
    title: 'What week is it? Week numbers of this year',
    how: ['The week number of today is at the top.', 'Choose a date to see its week number.', 'Go through the years for a list of all weeks.'],
    faq: [
      ['Does a year have 52 or 53 weeks?', 'Usually 52. A year that starts on a Thursday has 53, and so does a leap year that starts on a Wednesday. 2026 is such a year.'],
      ['Why is 1 January sometimes in week 53?', 'Week 1 is the week with the first Thursday of the year. If 1 January is a Friday, Saturday or Sunday, it still belongs to the last week of the year before.'],
      ['Why does my calendar show another number?', 'In the United States a week starts on Sunday and week 1 is always the week of 1 January. Set your calendar to the European or ISO way of counting.'],
    ],
  },
  'public-holidays': {
    title: 'Public holidays in Belgium and the Netherlands',
    how: ['Choose Belgium or the Netherlands.', 'Choose the year.', 'See which holidays become a long weekend with one day off.'],
    faq: [
      ['How many public holidays does Belgium have?', 'Ten. When one falls on a Sunday or another day you do not work, employees are entitled to a replacement day.'],
      ['Is everyone in the Netherlands off on Liberation Day?', 'No, that depends on your employer or collective agreement. Many people are only off every five years, such as in 2025 and 2030.'],
      ['Why does Easter move every year?', 'Easter is the first Sunday after the first full moon of spring. Ascension Day and Whitsun move along with it.'],
    ],
  },
  'countdown': {
    title: 'Countdown to a date: how many days left?',
    how: ['Fill in what you are counting down to.', 'Choose the date and time.', 'Copy the link and send it to the others.'],
    faq: [
      ['Does everyone see the same countdown?', 'Yes, whoever opens your link sees your name and date. The time is that of the viewer’s own device.'],
      ['Where is my countdown kept?', 'In the link itself. Nothing is on our server, so keep the link.'],
    ],
  },
  'unit-converter': {
    title: 'Unit converter: cm to inches, cups to ml and more',
    how: ['Choose what to convert, such as weight or temperature.', 'Fill in a value and choose from and to.', 'Read the result. Swap turns the direction around.'],
    faq: [
      ['How many ml is a US cup?', 'About 237 ml. Recipes often round it to 240 ml.'],
      ['How do I convert oven temperatures?', '350 °F is about 177 °C, 400 °F is about 204 °C. Rounding to five degrees is fine.'],
      ['Is a US gallon the same as a UK gallon?', 'No. A US gallon is 3.79 litres and a UK gallon 4.55. We use the US one.'],
    ],
  },
  'shopping-list': {
    title: 'Make and share a shopping list, no account needed',
    how: ['Type what you need. Use commas to add several things at once.', 'Copy the link and open it on your phone.', 'Tick off what you have in the shop.'],
    faq: [
      ['Can we work on one list together?', 'Not at the same time. Whoever opens your link gets a copy. Send the new link after a change.'],
      ['Where is my list?', 'In the address of the page. Bookmark it and you will find the list again.'],
    ],
  },
  'recipe-scaler': {
    title: 'Scale a recipe up or down',
    how: ['Fill in how many people the recipe is for and how many you cook for.', 'Paste the ingredients, one per line.', 'Copy the new amounts.'],
    faq: [
      ['How do I change a cake to another tin?', 'Compare the area of the tins. From 20 to 26 cm across you need about 1.7 times as much batter.'],
      ['Do I double the baking time as well?', 'No. A larger dish needs more time, but not twice as much. Test it with a skewer.'],
      ['What do I do with half an egg?', 'Beat the egg and use half of it, about 25 grams. With large amounts you can simply round.'],
    ],
  },
  'time-zones': {
    title: 'Time zone converter: what time is it there?',
    how: ['Choose the city and the time you start from.', 'See what time it is elsewhere at that moment.', 'Add the cities you need.'],
    faq: [
      ['How many hours is New York behind Brussels?', 'Usually six. In March and around the end of October it is five for a few weeks, because the clocks change on other days there.'],
      ['How do I plan a call with three continents?', 'Look at office hours, awake and night for each city, and move the time until nobody is in the night.'],
    ],
  },
  'sleep-calculator': {
    title: 'What time should I go to bed? Work it out',
    how: ['Choose whether you know when you get up or when you go to bed.', 'Fill in the time.', 'Choose one of the four times.'],
    faq: [
      ['Why count in blocks of 90 minutes?', 'You sleep in cycles from light to deep and back. Many people wake more easily at the end of one. How long a cycle is differs per person and per night.'],
      ['How many hours of sleep do I need?', 'Most adults 7 to 9 hours, teenagers 8 to 10. If you sleep badly for a long time, talk to your doctor.'],
    ],
  },
  'read-aloud': {
    title: 'Read text aloud, free and without an app',
    how: ['Paste a text.', 'Choose a voice and a speed.', 'Click Read aloud.'],
    faq: [
      ['Why does the voice sound foreign?', 'There is no English voice on your device then. Add one in the settings, under speech or language.'],
      ['Can I save the sound as an MP3?', 'No. The browser only plays the voice.'],
      ['What is it handy for?', 'To check your own writing. You hear a missing word sooner than you see it. And of course when reading is hard.'],
    ],
  },
  'score-keeper': {
    title: 'Online score keeper for games',
    how: ['Fill in the names of the players or teams.', 'Choose how many points you count at a time.', 'Tap + or −. Whoever leads gets a yellow edge.'],
    faq: [
      ['Do I lose the score when I refresh?', 'No, it is in the address of the page.'],
      ['How do I give someone 25 points?', 'Type 25 in the box next to the buttons and tap +.'],
    ],
  },
  'bill-split': {
    title: 'Split costs with friends: who owes whom?',
    how: ['Fill in who takes part.', 'Add each cost and who paid it.', 'At the bottom you read who pays whom.'],
    faq: [
      ['How are the costs shared?', 'Everyone pays the same. Then we look for a way to settle it with few transfers.'],
      ['What if someone did not take part in something?', 'Make a separate calculation for that, with only the people who were there.'],
      ['Do you see our expenses?', 'No. Everything is worked out in your browser. A shared link does hold the names and amounts, so only send it to your group.'],
    ],
  },
  'discount-calculator': {
    title: 'Discount calculator: what do you pay?',
    how: ['Fill in the price and the discount.', 'Add an extra discount if there is one.', 'Or choose How much discount it is and fill in the old and new price.'],
    faq: [
      ['Is 50% and then another 20% the same as 70%?', 'No, it is 60%. The second discount is taken off the price that was already lowered.'],
      ['How much discount is the second item at half price?', 'If you buy two of the same price, it is 25% on the whole.'],
    ],
  },
  'fuel-cost': {
    title: 'Trip cost calculator: petrol, diesel or electric',
    how: ['Choose your kind of car and whether you drive back.', 'Fill in the distance, your consumption and the price.', 'Read what the trip costs, also per person.'],
    faq: [
      ['Where do I find my consumption?', 'On the dashboard. Or divide the litres of a full tank by the kilometres you drove on it, and multiply by 100.'],
      ['Is this what I can ask from someone who rides along?', 'This is only the fuel. A car costs more because of wear, maintenance and insurance. Agree beforehand what you share.'],
    ],
  },
  'energy-cost': {
    title: 'Electricity cost calculator: what does an appliance cost?',
    how: ['Pick an example or fill in the power in watt.', 'Fill in how many hours a day it is on.', 'Fill in your own price per kWh and read the cost.'],
    faq: [
      ['Where do I find how many watts an appliance uses?', 'On the label at the back or bottom, with a W behind it. That is the maximum. Appliances that switch on and off, such as a fridge, use less on average.'],
      ['How do I turn watts into kWh?', 'Watts times hours, divided by 1000. A 2000 W heater that runs for three hours uses 6 kWh.'],
    ],
  },
  'loan-calculator': {
    title: 'Loan calculator: monthly payment and interest',
    how: ['Fill in the amount, the rate and the number of years.', 'Choose the kind of rate your bank uses.', 'Compare the monthly payment and total interest with a shorter or longer term.'],
    faq: [
      ['What is the difference between an effective and a nominal rate?', 'Belgian banks quote the rate over a whole year, which already holds the effect of paying monthly. Dutch mortgage rates are simply divided by twelve. At the same percentage that makes a few euros a month.'],
      ['Is a longer loan cheaper?', 'Per month yes, in total no. You pay interest for longer, and it adds up.'],
      ['Does this show how much I can borrow?', 'No. That depends on your income, your other loans and your own money. Ask your bank.'],
    ],
  },
  'speed-test': {
    title: 'Internet speed test: how fast is your connection?',
    how: ['Stop downloads and films on other devices.', 'Click Start. The dial shows your download first and then your upload, about twenty seconds in total.', 'Test with a cable or close to your router as well. The page lists your tests below each other.'],
    faq: [
      ['Why do I not get the speed I pay for?', 'Usually it is the Wi-Fi: walls, distance and an old device cost a lot. Test with a network cable. If it is still slow, contact your provider.'],
      ['What is a good speed?', 'One 4K film needs about 25 Mbps. For a family 100 Mbps is comfortable. For calls and sending large files, upload counts too.'],
      ['What is ping?', 'The time a small message needs to go there and back. Below 50 ms is fine for games and calls.'],
      ['Why does another speed test give another number?', 'Every test measures to another server at another moment. Do a few and look at the average.'],
    ],
  },
  'jpg-to-pdf': {
    title: 'Photos to PDF: turn JPG or PNG into one PDF',
    how: ['Choose one or more photos.', 'Choose A4 or the size of the photo.', 'Click Make a PDF and download it.'],
    faq: [
      ['In which order do the photos come?', 'In the order your device hands them over. If that is wrong, name the files 1, 2 and 3.'],
      ['Can I scan a document this way?', 'Yes. Lay the sheet flat in good light, take a photo from straight above and convert it. You can not search the text in that PDF.'],
      ['Does it work with iPhone photos?', 'Always with JPG photos. HEIC only works in Safari. Otherwise choose Most Compatible in the camera settings.'],
    ],
  },
  'pdf-split': {
    title: 'Split a PDF or take pages out',
    how: ['Choose your PDF.', 'Type the pages you want, such as 1-3, 5, or choose every page separately.', 'Click Split PDF and download the result.'],
    faq: [
      ['How do I remove one page?', 'Type all the pages except that one. To drop page 4 of 10, type 1-3, 5-10.'],
      ['Can I change the order?', 'Yes. The pages come in the order you type, so 3, 1, 2 works too.'],
      ['Is my PDF uploaded?', 'No, the splitting happens on your own device.'],
    ],
  },
  'image-resize': {
    title: 'Resize and crop a photo to an exact size',
    how: ['Choose a photo.', 'Choose a size, or fill in the pixels yourself.', 'Click Resize photo and download it.'],
    faq: [
      ['Does a small photo get sharper when I enlarge it?', 'No. You get more pixels but no more detail. Start from the largest version you have.'],
      ['Which part stays when it is cropped?', 'The middle. The longest side loses the same amount on both ends.'],
      ['Which size do I choose for Instagram?', '1080 × 1350 for a portrait post, 1080 × 1080 for a square one and 1080 × 1920 for a story.'],
    ],
  },
  'docker-projects': {
    title: 'Docker Compose generator: pick your self-hosted projects',
    how: ['Tick the projects you want to run.', 'Fill in the address of your server and change ports if one is taken.', 'Save the file as compose.yaml in an empty folder and start it with docker compose up -d.'],
    faq: [
      ['What do I need?', 'A computer that can stay on, with Docker on it. An old laptop, mini PC or Raspberry Pi 5 is enough for most projects. For your own AI, count on at least 8 GB of free memory.'],
      ['Can I add a project later?', 'Yes. Tick it, replace your compose.yaml and run docker compose up -d again. What was already running keeps its data.'],
      ['How do I open a project from outside?', 'Put Nginx Proxy Manager with https in front, or use a VPN such as WireGuard or Tailscale. Never just open a port in your router.'],
    ],
  },
  'minecraft-server': {
    title: 'Make your own Minecraft server with Docker',
    how: ['Choose the kind of server and fill in the name, version and number of players.', 'Tick that you agree with the Minecraft terms.', 'Save the file as compose.yaml and start the server with docker compose up -d.'],
    faq: [
      ['How much memory do I need?', '2 GB is enough for a few friends. Take 4 GB or more with many players, plugins or mods.'],
      ['Does this work with a phone or console?', 'No, this is a server for Minecraft Java Edition on the computer. Phones and consoles use Bedrock Edition.'],
      ['How do friends join from outside?', 'Forward the port in your router to your server and give your friends your public IP address. In that case do fill in which players may join.'],
    ],
  },
  'docker-install': {
    title: 'Install Docker on Debian, Ubuntu and Raspberry Pi',
    how: ['Choose whether you want to use docker without sudo.', 'Read the script and download it on your server.', 'Start it with sudo bash install-docker.sh and test with hello-world.'],
    faq: [
      ['Is it safe to run this script?', 'Read it first. You see the whole script here, with an explanation at every step, and it only downloads from the makers themselves. Preferably test it first on a machine with nothing important on it.'],
      ['Why not just apt install docker.io?', 'That works too, but gives you the version of your distribution. This script uses the package source of Docker itself, so you get the current version and Docker Compose.'],
      ['Does it work on a Raspberry Pi?', 'Yes, with the 64-bit version of Raspberry Pi OS. This script is not meant for the 32-bit version.'],
    ],
  },
  'proxmox-post-install': {
    title: 'Proxmox without a subscription: post-install script',
    how: ['Choose what the script should do.', 'In Proxmox, open your node and then Shell.', 'Put the script there, read it and start it with bash.'],
    faq: [
      ['Is Proxmox free?', 'Yes. Without a subscription you use the pve-no-subscription source. Proxmox advises against it for production servers, because the packages are tested less extensively.'],
      ['Does the subscription notice go away?', 'No. Removing that notice means changing files of Proxmox, and this script does not do that on purpose. The error while updating does go away.'],
      ['How do I undo it?', 'Your old package sources are in /root, in a folder that starts with apt-sources. Copy them back to /etc/apt/sources.list.d.'],
    ],
  },
  'proxmox-on-debian': {
    title: 'Install Proxmox VE 9 on Debian 13',
    how: ['Give the machine a fixed IP address and put it in /etc/hosts with its name.', 'Start the script, restart when it asks and start it once more.', 'Open https://the-address:8006 in your browser and log in as root.'],
    faq: [
      ['When do I need this?', 'When your server already has Debian, as with many hosting companies, or when you want to divide the disks yourself. If you can use a USB stick, the normal Proxmox installer is easier.'],
      ['What do I still have to do afterwards?', 'Make a bridge named vmbr0 under System, Network, and then run the first steps for Proxmox. Without a bridge your machines have no network.'],
      ['Does it work with Secure Boot?', 'Proxmox does not support this way when you use Secure Boot together with systemd-boot. Switch Secure Boot off in the BIOS if the kernel does not start.'],
    ],
  },
  'proxmox-lxc': {
    title: 'Create an LXC container in Proxmox: script made to order',
    how: ['Choose the system and fill in name, memory and disk.', 'Leave the IP address empty or fill in a fixed address with a gateway.', 'Start the script in the Shell of your node and open the container with pct enter.'],
    faq: [
      ['Container or virtual machine?', 'A container starts in a second and uses little memory. Take a virtual machine for Windows, for a kernel of its own or to keep something apart more strictly.'],
      ['Which storage do I fill in?', 'With a standard installation that is local-lvm, or local-zfs if you chose ZFS. You see the names in Proxmox under Datacenter, Storage.'],
      ['What is the root password?', 'There is none yet. Open the container with pct enter and its number, and choose one with passwd.'],
    ],
  },
  'proxmox-cloud-vm': {
    title: 'Proxmox VM with cloud-init: Debian or Ubuntu in minutes',
    how: ['Choose the system and fill in name, memory and disk.', 'Paste your public SSH key, so the file that ends in .pub.', 'Start the script in the Shell of your node and log in with ssh.'],
    faq: [
      ['What is cloud-init?', 'A system that fills in your account, key and network at the first start. That way you do not click through an installer.'],
      ['Why do I not get a password?', 'You log in with your SSH key, which is safer. If you do want one for the console, set it in Proxmox under Cloud-Init.'],
      ['What is a template good for?', 'You do not start it, but copy new machines from it. Handy when you often try things out.'],
    ],
  },
  'home-assistant-proxmox': {
    title: 'Install Home Assistant OS on Proxmox',
    how: ['Keep the values or give the machine more memory.', 'Start the script in the Shell of your node.', 'Wait five minutes and open http://homeassistant.local:8123.'],
    faq: [
      ['Why Home Assistant OS and not a container?', 'With Home Assistant OS you get add-ons, back-ups and updates in the app itself. A container is lighter, but has no add-ons.'],
      ['How do I connect a Zigbee or Z-Wave stick?', 'Plug it into the Proxmox host, choose the machine in Proxmox and add it under Hardware, Add, USB Device. Then restart the machine.'],
      ['homeassistant.local does not work, what now?', 'Not every network knows that name. Look up the IP address in your router or in Proxmox under Summary, and open that address with :8123 behind it.'],
    ],
  },
  'new-server': {
    title: 'Secure and set up a new Linux server',
    how: ['Fill in your username and public SSH key.', 'Choose what the script should set up.', 'Run it as root and test in a second window whether you can log in.'],
    faq: [
      ['Can I lock myself out?', 'The script checks the SSH settings and leaves your SSH port open. Still, keep your first window open until logging in works in a second one.'],
      ['Why is a Docker port open in spite of the firewall?', 'Docker puts its own rules before ufw. In your Compose file, put 127.0.0.1: in front of a port nobody outside may see.'],
      ['How do I make an SSH key?', 'Run ssh-keygen -t ed25519 on your own computer. That works on Windows, Mac and Linux. Paste the file that ends in .pub here, never the other one.'],
    ],
  },
  'windows-apps': {
    title: 'Install Windows programs all at once with winget',
    how: ['Tick the programs you want.', 'Copy the script.', 'Paste it in Terminal or PowerShell and let it run.'],
    faq: [
      ['What is winget?', 'The package manager of Microsoft itself. It is in Windows 11 and in updated versions of Windows 10, and gets programs from their makers.'],
      ['Do I get extra programs or toolbars?', 'winget only installs what you tick, with the default settings of the maker.'],
      ['How do I update everything later?', 'Run winget upgrade --all, or tick here that the script also updates your other programs.'],
    ],
  },
  'office-install': {
    title: 'Install Office with the Office Deployment Tool',
    how: ['Choose your subscription, programs and language.', 'Download the script and read it.', 'Run it as administrator and then sign in in Word.'],
    faq: [
      ['Do I still need a licence?', 'Yes. The script installs Office from Microsoft, but you need a Microsoft 365 subscription to use it.'],
      ['Which subscription do I choose?', 'For Business Standard and Business Premium choose Microsoft 365 Business. For E3 and E5 choose that line, and at home Personal and Family.'],
      ['Office is already there, can I add a program?', 'Yes. Tick everything you want to have and run the script again. Choose the same bits as now, or the installation stops.'],
    ],
  },
  'office-remove': {
    title: 'Remove Office completely, registry included',
    how: ['Save your work and close all Office programs.', 'First try without cleaning up leftovers.', 'If the trouble stays, tick the clean-up and run the script again.'],
    faq: [
      ['Do I lose documents or e-mail?', 'Your documents and .pst files stay. With the clean-up your Outlook profile and settings do go, so you set up your account again afterwards.'],
      ['How do I put back a registry key?', 'On your desktop is a folder with one .reg file for every key that was removed. Double-click a file to put that key back.'],
      ['What is Get Help?', 'The support program of Microsoft, the successor of SaRA. It removes any Office version, also when the normal way gets stuck.'],
    ],
  },
  'onedrive-install': {
    title: 'Install OneDrive for all users of a PC',
    how: ['Choose whether OneDrive signs in by itself and keeps folders.', 'For the folders, fill in the tenant ID of your organisation.', 'Download the script, read it and run it as administrator.'],
    faq: [
      ['How is this different from the normal installation?', 'Normally every user gets a copy of OneDrive. This script installs it once for everyone on the PC.'],
      ['OneDrive does not start any more, does this help?', 'Often it does, when a policy blocks OneDrive. The script lifts it and installs the current version. If your work manages the PC, ask there first.'],
      ['Can I use this on many PCs at once?', 'Yes, the script asks no questions, so you can roll it out with Intune or another management system. Test it on one PC first.'],
    ],
  },
  'onedrive-remove': {
    title: 'Remove OneDrive completely from Windows',
    how: ['Check that OneDrive is done syncing.', 'Choose whether to clean up leftovers and block OneDrive too.', 'Download the script, read it, run it as administrator and restart.'],
    faq: [
      ['Do I lose my files?', 'No. What is on your PC stays in your OneDrive folder, and what is online stays at onedrive.com. Files with a cloud icon are online only. Download those first if you want them on the PC.'],
      ['The script stops because folders are in OneDrive. What now?', 'Open the settings of OneDrive, go to Sync and back up and switch off the back-up of your folders. Then Desktop and Documents are simply on your PC again.'],
      ['How do I get OneDrive back?', 'With the Install OneDrive script on this site. It lifts the block as well. The registry keys are saved on your desktop.'],
    ],
  },
  'windows-check': {
    title: 'Check a Windows PC: health, Office and OneDrive',
    how: ['Choose what you want checked.', 'Download the script, read it and run it.', 'Open the report on your desktop and look for ATTENTION.'],
    faq: [
      ['Does the script change anything?', 'Without repair it only reads. If you choose repair, it then runs DISM and sfc, the repair tools of Windows itself.'],
      ['Can I send the report to someone?', 'Yes, it is an ordinary text file. Look through it first, because the name of your PC and the e-mail address of your OneDrive are in it.'],
      ['Why does a part say it could not be checked?', 'Windows gives some data only to an administrator. In that case run the script in Terminal (Administrator).'],
    ],
  },
};
