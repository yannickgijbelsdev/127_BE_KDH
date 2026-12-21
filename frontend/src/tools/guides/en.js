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
      ['Why does my mail end up in spam?', 'Often SPF, DKIM or DMARC is missing or wrong. Large mail providers such as Gmail ask for them. Other causes, such as a bad reputation of the sending server, are not visible here.'],
      ['What do SPF, DKIM and DMARC do?', 'SPF says which servers may send mail for your domain. DKIM puts a signature on every mail. DMARC tells a receiver what to do when those two do not match.'],
      ['It says no DKIM was found. Is that bad?', 'Not necessarily. DKIM sits under a name your mail provider picks, and there is no way to ask for that name. We try the best known ones. If you know the selector, fill it in.'],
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
};
