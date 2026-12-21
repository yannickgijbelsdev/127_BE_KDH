// PowerShell scripts for Microsoft 365 on Windows. They work in Windows PowerShell 5.1, which is on
// every PC. Where Microsoft has its own tool for a job, the script downloads and runs that tool.

/** A value for PowerShell, which also takes typographic quotes for quotes. */
export const ps = (v) => `'${String(v).replace(/['‘’‚‛]/g, '$&$&')}'`;
export const isTenantId = (s) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(s);

const lines = (...parts) => `${parts.flat(3).filter((l) => l !== null && l !== false && l !== undefined).join('\n')}\n`;

const head = (t, en, nl, sources, admin = true) => [
  admin && '#Requires -RunAsAdministrator',
  `# ${t(en, nl)}`,
  `# ${t('Made on https://127.be. Read it before you run it.', 'Gemaakt op https://127.be. Lees het voor je het uitvoert.')}`,
  ...sources.map((s) => `# ${t('Source', 'Bron')}: ${s}`),
  "$ErrorActionPreference = 'Stop'",
];

// Stops when a download is not signed by Microsoft.
const signed = (t) => [
  '',
  `# ${t('Only run downloads that Microsoft signed', 'Voer alleen downloads uit die Microsoft ondertekend heeft')}`,
  'function Assert-Microsoft($file) {',
  '  $signature = Get-AuthenticodeSignature -FilePath $file',
  "  if ($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Subject -notmatch 'O=Microsoft Corporation') {",
  `    throw (${ps(t('Not signed by Microsoft, so not started: ', 'Niet ondertekend door Microsoft, dus niet gestart: '))} + $file)`,
  '  }',
  '}',
  'function Get-Download($url, $file) {',
  '  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12',
  "  $ProgressPreference = 'SilentlyContinue'",
  '  Invoke-WebRequest -Uri $url -OutFile $file -UseBasicParsing',
  '}',
];

const confirm = (t, en, nl, word) => [
  '',
  `Write-Host ${ps(t(en, nl))} -ForegroundColor Yellow`,
  `if ((Read-Host ${ps(t(`Type ${word} to continue`, `Typ ${word} om door te gaan`))}) -ne '${word}') { Write-Host ${ps(t('Stopped. Nothing was changed.', 'Gestopt. Er is niets veranderd.'))}; return }`,
];

// Every key is written to a .reg file first. When that fails, the key stays.
const cleaner = (t) => [
  '',
  `# ${t('Registry: save every key as a .reg file first, and only then remove it', 'Register: bewaar elke sleutel eerst als .reg-bestand en verwijder ze dan pas')}`,
  "$backup = Join-Path ([Environment]::GetFolderPath('Desktop')) ('127-back-up-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))",
  'New-Item -ItemType Directory -Path $backup | Out-Null',
  '$script:number = 0',
  'function Remove-Key($key) {',
  '  if (-not (Test-Path -LiteralPath "Registry::$key")) { return }',
  '  $script:number++',
  "  $file = Join-Path $backup ('{0:00}-{1}.reg' -f $script:number, ($key -replace '[^A-Za-z0-9]+', '-'))",
  '  & reg.exe export $key $file /y | Out-Null',
  `  if ($LASTEXITCODE -ne 0) { Write-Warning (${ps(t('Not saved, so not removed: ', 'Niet bewaard, dus niet verwijderd: '))} + $key); return }`,
  '  try {',
  '    Remove-Item -LiteralPath "Registry::$key" -Recurse -Force',
  `    Write-Host (${ps(t('Removed: ', 'Verwijderd: '))} + $key)`,
  '  } catch { Write-Warning ($key + \': \' + $_.Exception.Message) }',
  '}',
  'function Remove-Folder($path) {',
  '  if (-not (Test-Path -LiteralPath $path)) { return }',
  '  try {',
  '    Remove-Item -LiteralPath $path -Recurse -Force',
  `    Write-Host (${ps(t('Removed: ', 'Verwijderd: '))} + $path)`,
  `  } catch { Write-Warning (${ps(t('In use. Restart and run the script again: ', 'In gebruik. Herstart en voer het script opnieuw uit: '))} + $path) }`,
  '}',
];

export const OFFICE_PLANS = [
  ['O365BusinessRetail', 'Microsoft 365 Business', 'Microsoft 365 Business'],
  ['O365ProPlusRetail', 'Microsoft 365 / Office 365 E3 and E5', 'Microsoft 365 / Office 365 E3 en E5'],
  ['O365HomePremRetail', 'Microsoft 365 Personal and Family', 'Microsoft 365 Personal en Family'],
];
export const OFFICE_APPS = [['Word', 'Word'], ['Excel', 'Excel'], ['PowerPoint', 'PowerPoint'], ['Outlook', 'Outlook'], ['OneNote', 'OneNote'], ['Access', 'Access'], ['Publisher', 'Publisher'], ['Teams', 'Teams'], ['OneDrive', 'OneDrive']];
export const OFFICE_LANGUAGES = [['MatchOS', 'Same as Windows', 'Zelfde als Windows'], ['nl-nl', 'Dutch', 'Nederlands'], ['fr-fr', 'French', 'Frans'], ['en-us', 'English', 'Engels'], ['de-de', 'German', 'Duits']];

export const officeConfig = ({ plan, apps, language, channel, bits, visio, project, removeOld }) => {
  const lang = language === 'MatchOS' ? '<Language ID="MatchOS" Fallback="en-us" />' : `<Language ID="${language}" />`;
  const product = (id, out = []) => [`    <Product ID="${id}">`, `      ${lang}`, ...out.map((a) => `      <ExcludeApp ID="${a}" />`), '    </Product>'];
  // Groove is the old OneDrive for Business and Lync is Skype for Business.
  const out = [...OFFICE_APPS.map(([a]) => a).filter((a) => !apps.includes(a)), 'Groove', 'Lync'];
  return [
    '<Configuration>',
    `  <Add OfficeClientEdition="${bits}" Channel="${channel}">`,
    ...product(plan, out),
    ...(visio ? product('VisioProRetail', ['Groove', ...(apps.includes('OneDrive') ? [] : ['OneDrive'])]) : []),
    ...(project ? product('ProjectProRetail', ['Groove', ...(apps.includes('OneDrive') ? [] : ['OneDrive'])]) : []),
    '  </Add>',
    '  <Updates Enabled="TRUE" />',
    ...(removeOld ? ['  <RemoveMSI />'] : []),
    '  <Display Level="Full" AcceptEULA="TRUE" />',
    '</Configuration>',
  ].join('\n');
};

export const officeInstall = (v, t) => lines(
  head(t, 'Install Office with the Office Deployment Tool of Microsoft', 'Installeer Office met de Office Deployment Tool van Microsoft', ['https://learn.microsoft.com/microsoft-365-apps/deploy/office-deployment-tool-configuration-options']),
  signed(t),
  '',
  `# ${t('Get the Office Deployment Tool', 'Haal de Office Deployment Tool op')}`,
  'winget install --id Microsoft.OfficeDeploymentTool --exact --source winget --accept-package-agreements --accept-source-agreements',
  "$setup = Join-Path $env:ProgramFiles 'OfficeDeploymentTool\\setup.exe'",
  `if (-not (Test-Path -LiteralPath $setup)) { throw ${ps(t('The Office Deployment Tool was not found.', 'De Office Deployment Tool is niet gevonden.'))} }`,
  'Assert-Microsoft $setup',
  '',
  `# ${t('What gets installed. AcceptEULA means you agree with the terms of Microsoft.', 'Wat er geïnstalleerd wordt. AcceptEULA betekent dat je akkoord gaat met de voorwaarden van Microsoft.')}`,
  "$config = Join-Path $env:TEMP 'office-127.xml'",
  "@'",
  officeConfig(v),
  "'@ | Set-Content -LiteralPath $config -Encoding UTF8",
  '',
  `Write-Host ${ps(t('Office is being downloaded and installed. This can take a while.', 'Office wordt gedownload en geïnstalleerd. Dat kan even duren.'))}`,
  "$run = Start-Process -FilePath $setup -ArgumentList '/configure', ('\"' + $config + '\"') -Wait -PassThru",
  'Remove-Item -LiteralPath $config',
  `if ($run.ExitCode -ne 0) { throw (${ps(t('Office Setup stopped with code ', 'De installatie van Office stopte met code '))} + $run.ExitCode) }`,
  `Write-Host ${ps(t('Done. Open Word and sign in with your Microsoft account.', 'Klaar. Open Word en meld je aan met je Microsoft-account.'))}`,
);

export const OFFICE_VERSIONS = [['All', 'All versions', 'Alle versies'], ['M365', 'Microsoft 365', 'Microsoft 365'], ['2024', '2024', '2024'], ['2021', '2021', '2021'], ['2019', '2019', '2019'], ['2016', '2016', '2016'], ['2013', '2013', '2013']];

export const officeRemove = ({ version, cleanup }, t) => lines(
  head(t, 'Remove Office with the Get Help tool of Microsoft', 'Verwijder Office met de tool Get Help van Microsoft', [
    'https://learn.microsoft.com/troubleshoot/microsoft-365/admin/miscellaneous/get-help-office-uninstall',
    ...(cleanup ? ['https://support.microsoft.com/office/lifecycle/manually-uninstall-office'] : []),
  ]),
  signed(t),
  cleanup && cleaner(t),
  confirm(t, 'This removes Office from this PC. Save your work and close all Office programs first.', 'Dit verwijdert Office van deze pc. Bewaar eerst je werk en sluit alle Office-programma’s.', 'OFFICE'),
  cleanup && [
    '',
    `# ${t('Keep your e-mail signatures and templates', 'Bewaar je e-mailhandtekeningen en sjablonen')}`,
    "foreach ($name in 'Signatures', 'Templates') {",
    '  $from = Join-Path $env:APPDATA "Microsoft\\$name"',
    '  if (Test-Path -LiteralPath $from) { Copy-Item -LiteralPath $from -Destination $backup -Recurse }',
    '}',
  ],
  '',
  `# ${t('Download Get Help and let it remove Office', 'Download Get Help en laat het Office verwijderen')}`,
  "$work = Join-Path $env:TEMP ('gethelp-' + [guid]::NewGuid())",
  'New-Item -ItemType Directory -Path $work | Out-Null',
  "Get-Download 'https://aka.ms/SaRA_EnterpriseVersionFiles' (Join-Path $work 'gethelp.zip')",
  "Expand-Archive -LiteralPath (Join-Path $work 'gethelp.zip') -DestinationPath $work",
  "$tool = Get-ChildItem -Path $work -Recurse -Filter 'GetHelpCmd.exe' | Select-Object -First 1",
  `if (-not $tool) { throw ${ps(t('GetHelpCmd.exe was not in the download.', 'GetHelpCmd.exe zat niet in de download.'))} }`,
  'Assert-Microsoft $tool.FullName',
  `$run = Start-Process -FilePath $tool.FullName -ArgumentList '-S', 'OfficeScrubScenario', '-AcceptEula', '-OfficeVersion', '${version}' -WorkingDirectory $tool.DirectoryName -NoNewWindow -Wait -PassThru`,
  'Remove-Item -LiteralPath $work -Recurse -Force -ErrorAction SilentlyContinue',
  'switch ($run.ExitCode) {',
  `  0 { Write-Host ${ps(t('Get Help removed Office.', 'Get Help heeft Office verwijderd.'))} }`,
  `  6 { throw ${ps(t('Office programs are still open. Close them and run the script again.', 'Er staan nog Office-programma’s open. Sluit ze en voer het script opnieuw uit.'))} }`,
  `  66 { Write-Host ${ps(t('Get Help did not find this Office version.', 'Get Help heeft deze Office-versie niet gevonden.'))} }`,
  `  default { ${cleanup ? 'Write-Warning' : 'throw'} (${ps(t('Get Help stopped with code ', 'Get Help stopte met code '))} + $_) }`,
  '}',
  cleanup && [
    '',
    `# ${t('What can stay behind, following the manual of Microsoft', 'Wat kan achterblijven, volgens de handleiding van Microsoft')}`,
    "Get-Process -Name OfficeClickToRun, OfficeC2RClient, AppVShNotify -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue",
    "Get-ScheduledTask -TaskPath '\\Microsoft\\Office\\' -ErrorAction SilentlyContinue | Unregister-ScheduledTask -Confirm:$false",
    'if (Get-Service -Name ClickToRunSvc -ErrorAction SilentlyContinue) {',
    '  Stop-Service -Name ClickToRunSvc -Force -ErrorAction SilentlyContinue',
    '  & sc.exe delete ClickToRunSvc | Out-Null',
    '}',
    '$folders = @(',
    "  (Join-Path $env:ProgramFiles 'Microsoft Office 16'),",
    "  (Join-Path $env:ProgramFiles 'Microsoft Office'),",
    "  (Join-Path ${env:ProgramFiles(x86)} 'Microsoft Office'),",
    "  (Join-Path $env:CommonProgramFiles 'Microsoft Shared\\ClickToRun'),",
    "  (Join-Path $env:ProgramData 'Microsoft\\ClickToRun')",
    ')',
    'foreach ($folder in $folders) { Remove-Folder $folder }',
    '$keys = @(',
    "  'HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Office\\ClickToRun',",
    "  'HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\AppVISV',",
    "  'HKEY_CURRENT_USER\\Software\\Microsoft\\Office'",
    ')',
    'foreach ($key in $keys) { Remove-Key $key }',
    `Write-Host (${ps(t('Your back-up is in: ', 'Je back-up staat in: '))} + $backup)`,
  ],
  `Write-Host ${ps(t('Done. Restart the PC before you install Office again.', 'Klaar. Herstart de pc voor je Office opnieuw installeert.'))}`,
);

const POLICY = 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\OneDrive';
const BLOCK = 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\OneDrive';

export const oneDriveInstall = ({ silent, tenant, folders, unblock }, t) => lines(
  head(t, 'Install OneDrive for everyone on this PC', 'Installeer OneDrive voor iedereen op deze pc', ['https://learn.microsoft.com/sharepoint/per-machine-installation', ...(silent || folders ? ['https://learn.microsoft.com/sharepoint/use-group-policy'] : [])]),
  signed(t),
  unblock && [
    '',
    `# ${t('Lift the policy that blocks OneDrive, if there is one', 'Hef de regel op die OneDrive blokkeert, als die er is')}`,
    `Remove-ItemProperty -Path '${BLOCK}' -Name DisableFileSyncNGSC -ErrorAction SilentlyContinue`,
  ],
  '',
  `# ${t('Download the current version from Microsoft and install it', 'Download de huidige versie bij Microsoft en installeer ze')}`,
  "$setup = Join-Path $env:TEMP 'OneDriveSetup.exe'",
  "Get-Download 'https://go.microsoft.com/fwlink/?linkid=844652' $setup",
  'Assert-Microsoft $setup',
  "$run = Start-Process -FilePath $setup -ArgumentList '/allusers' -Wait -PassThru",
  'Remove-Item -LiteralPath $setup -ErrorAction SilentlyContinue',
  `if ($run.ExitCode -ne 0) { throw (${ps(t('OneDrive Setup stopped with code ', 'De installatie van OneDrive stopte met code '))} + $run.ExitCode) }`,
  (silent || folders) && ['', `if (-not (Test-Path '${POLICY}')) { New-Item -Path '${POLICY}' -Force | Out-Null }`],
  silent && [
    `# ${t('Sign in by itself with the work account of Windows', 'Meld vanzelf aan met het werkaccount van Windows')}`,
    `Set-ItemProperty -Path '${POLICY}' -Name SilentAccountConfig -Value 1 -Type DWord`,
    `Set-ItemProperty -Path '${POLICY}' -Name FilesOnDemandEnabled -Value 1 -Type DWord`,
  ],
  folders && [
    `# ${t('Keep Desktop, Documents and Pictures in OneDrive, and tell the user', 'Bewaar Bureaublad, Documenten en Afbeeldingen in OneDrive, en meld dat aan de gebruiker')}`,
    `Set-ItemProperty -Path '${POLICY}' -Name KFMSilentOptIn -Value '${tenant}' -Type String`,
    `Set-ItemProperty -Path '${POLICY}' -Name KFMSilentOptInWithNotification -Value 1 -Type DWord`,
  ],
  '',
  `Write-Host ${ps(t('Done. OneDrive starts at the next sign-in, or open it from the start menu.', 'Klaar. OneDrive start bij de volgende aanmelding, of open het via het startmenu.'))}`,
);

export const oneDriveRemove = ({ cleanup, block }, t) => lines(
  head(t, 'Remove OneDrive from this PC. Your files stay.', 'Verwijder OneDrive van deze pc. Je bestanden blijven staan.', ['https://support.microsoft.com/office/f32a17ce-3336-40fe-9c38-6efb09f944b0']),
  '',
  `# ${t('Stop when Desktop, Documents or Pictures are inside OneDrive: they would seem to be gone afterwards', 'Stop als Bureaublad, Documenten of Afbeeldingen in OneDrive staan: die lijken daarna verdwenen')}`,
  "$shell = Get-ItemProperty 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\User Shell Folders'",
  "$inside = @('Desktop', 'Personal', 'My Pictures' | ForEach-Object { [string]$shell.$_ } | Where-Object { $_ -match 'OneDrive' })",
  'if ($inside.Count -gt 0) {',
  `  throw (${ps(t('These folders are still in OneDrive. Open OneDrive, Settings, Sync and back up, Manage back-up, and switch them off first: ', 'Deze mappen staan nog in OneDrive. Open OneDrive, Instellingen, Synchronisatie en back-up, Back-up beheren, en zet ze eerst uit: '))} + ($inside -join ', '))`,
  '}',
  cleanup && cleaner(t),
  confirm(t, 'This removes OneDrive. Files that are only online stay at onedrive.com and are no longer visible on this PC.', 'Dit verwijdert OneDrive. Bestanden die alleen online staan, blijven op onedrive.com en zie je niet meer op deze pc.', 'ONEDRIVE'),
  '',
  'Get-Process -Name OneDrive -ErrorAction SilentlyContinue | Stop-Process -Force',
  '',
  `# ${t('Run the uninstaller of OneDrive itself', 'Voer de verwijdering van OneDrive zelf uit')}`,
  '$found = $false',
  "$places = 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\OneDriveSetup.exe', 'HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\OneDriveSetup.exe', 'HKLM:\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\OneDriveSetup.exe'",
  'foreach ($place in $places) {',
  '  $command = (Get-ItemProperty -Path $place -ErrorAction SilentlyContinue).UninstallString',
  `  if ($command -match '^"?(.+?\\.exe)"?\\s+(.+)$') {`,
  '    $found = $true',
  '    Start-Process -FilePath $Matches[1] -ArgumentList $Matches[2] -Wait',
  '  }',
  '}',
  'if (-not $found) {',
  "  $setup = 'System32', 'SysWOW64' | ForEach-Object { Join-Path $env:SystemRoot \"$_\\OneDriveSetup.exe\" } | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1",
  "  if ($setup) { Start-Process -FilePath $setup -ArgumentList '/uninstall' -Wait }",
  `  else { Write-Host ${ps(t('OneDrive was not installed (any more).', 'OneDrive was niet (meer) geïnstalleerd.'))} }`,
  '}',
  cleanup && [
    '',
    `# ${t('Leftovers: planned tasks, starting with Windows, the icon in Explorer and program folders', 'Resten: geplande taken, starten met Windows, het pictogram in Verkenner en programmamappen')}`,
    "Get-ScheduledTask -TaskName 'OneDrive*' -ErrorAction SilentlyContinue | Unregister-ScheduledTask -Confirm:$false",
    "foreach ($name in 'OneDrive', 'OneDriveSetup') {",
    "  Remove-ItemProperty -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run' -Name $name -ErrorAction SilentlyContinue",
    "  Remove-ItemProperty -Path 'HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Run' -Name $name -ErrorAction SilentlyContinue",
    '}',
    "$icon = '{018D5C66-4533-4307-9B53-224DE2ED1FE6}'",
    '$keys = @(',
    '  "HKEY_CURRENT_USER\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Desktop\\NameSpace\\$icon",',
    '  "HKEY_CURRENT_USER\\Software\\Classes\\CLSID\\$icon",',
    '  "HKEY_CURRENT_USER\\Software\\Classes\\Wow6432Node\\CLSID\\$icon",',
    "  'HKEY_CURRENT_USER\\Software\\Microsoft\\OneDrive',",
    "  'HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\OneDrive',",
    "  'HKEY_LOCAL_MACHINE\\SOFTWARE\\WOW6432Node\\Microsoft\\OneDrive'",
    ')',
    'foreach ($key in $keys) { Remove-Key $key }',
    "Remove-Folder (Join-Path $env:LOCALAPPDATA 'Microsoft\\OneDrive')",
    "Remove-Folder (Join-Path $env:ProgramData 'Microsoft OneDrive')",
    `Write-Host (${ps(t('Your back-up of the registry is in: ', 'Je back-up van het register staat in: '))} + $backup)`,
  ],
  block && [
    '',
    `# ${t('Policy: Windows and Office may no longer use OneDrive', 'Regel: Windows en Office mogen OneDrive niet meer gebruiken')}`,
    `if (-not (Test-Path '${BLOCK}')) { New-Item -Path '${BLOCK}' -Force | Out-Null }`,
    `Set-ItemProperty -Path '${BLOCK}' -Name DisableFileSyncNGSC -Value 1 -Type DWord`,
  ],
  '',
  `if ($env:OneDrive -and (Test-Path -LiteralPath $env:OneDrive)) { Write-Host (${ps(t('Your own files are still here: ', 'Je eigen bestanden staan nog hier: '))} + $env:OneDrive) }`,
  `Write-Host ${ps(t('Done. Restart the PC.', 'Klaar. Herstart de pc.'))}`,
);

export const CHECKS = [
  ['windows', 'Windows: version, updates and restart', 'Windows: versie, updates en herstart'],
  ['disk', 'Disks: free space and health', 'Schijven: vrije ruimte en gezondheid'],
  ['security', 'Virus scanner and firewall', 'Virusscanner en firewall'],
  ['office', 'Office: version and update channel', 'Office: versie en updatekanaal'],
  ['onedrive', 'OneDrive: accounts and folders', 'OneDrive: accounts en mappen'],
  ['network', 'Connection with Microsoft 365', 'Verbinding met Microsoft 365'],
  ['errors', 'Stopped services and recent errors', 'Gestopte diensten en recente fouten'],
];

const check = (t, id) => ({
  windows: [
    "Show-Part 'Windows' {",
    '  $os = Get-CimInstance Win32_OperatingSystem',
    '  "$($os.Caption) $($os.Version)"',
    `  ${ps(t('On since: ', 'Aan sinds: '))} + $os.LastBootUpTime`,
    '  $last = Get-HotFix | Where-Object InstalledOn | Sort-Object InstalledOn | Select-Object -Last 1',
    `  if ($last) { ${ps(t('Last update: ', 'Laatste update: '))} + $last.HotFixID + ', ' + $last.InstalledOn.ToString('yyyy-MM-dd') }`,
    "  $wait = (Test-Path 'HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\WindowsUpdate\\Auto Update\\RebootRequired') -or (Test-Path 'HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Component Based Servicing\\RebootPending')",
    `  if ($wait) { ${ps(t('ATTENTION: Windows is waiting for a restart', 'LET OP: Windows wacht op een herstart'))} } else { ${ps(t('No restart needed', 'Geen herstart nodig'))} }`,
    '}',
  ],
  disk: [
    `Show-Part ${ps(t('Disks', 'Schijven'))} {`,
    "  Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3' | ForEach-Object {",
    '    $part = if ($_.Size) { [math]::Round(100 * $_.FreeSpace / $_.Size) } else { 0 }',
    `    $_.DeviceID + ' ' + [math]::Round($_.FreeSpace / 1GB) + ' GB ' + ${ps(t('free', 'vrij'))} + " ($part%)" + $(if ($part -lt 10) { ${ps(t('  ATTENTION: almost full', '  LET OP: bijna vol'))} })`,
    '  }',
    "  Get-PhysicalDisk | ForEach-Object { $_.FriendlyName + ': ' + $_.HealthStatus }",
    '}',
  ],
  security: [
    `Show-Part ${ps(t('Security', 'Beveiliging'))} {`,
    "  Get-CimInstance -Namespace root/SecurityCenter2 -ClassName AntiVirusProduct | ForEach-Object { " + ps(t('Virus scanner: ', 'Virusscanner: ')) + ' + $_.displayName }',
    '  $defender = Get-MpComputerStatus',
    `  'Defender: ' + $(if ($defender.RealTimeProtectionEnabled) { ${ps(t('on', 'aan'))} } else { ${ps(t('off', 'uit'))} }) + ', ' + ${ps(t('definitions of ', 'definities van '))} + $defender.AntivirusSignatureLastUpdated`,
    `  Get-NetFirewallProfile | ForEach-Object { 'Firewall ' + $_.Name + ': ' + $(if ($_.Enabled) { ${ps(t('on', 'aan'))} } else { ${ps(t('ATTENTION: off', 'LET OP: uit'))} }) }`,
    '}',
  ],
  office: [
    "Show-Part 'Office' {",
    "  $office = Get-ItemProperty 'HKLM:\\SOFTWARE\\Microsoft\\Office\\ClickToRun\\Configuration' -ErrorAction SilentlyContinue",
    `  if (-not $office) { ${ps(t('Office (Click-to-Run) was not found', 'Office (Click-to-Run) is niet gevonden'))}; return }`,
    `  ${ps(t('Products: ', 'Producten: '))} + $office.ProductReleaseIds`,
    `  ${ps(t('Version: ', 'Versie: '))} + $office.VersionToReport + ' (' + $office.Platform + ')'`,
    `  ${ps(t('Update channel: ', 'Updatekanaal: '))} + $office.CDNBaseUrl`,
    `  ${ps(t('Updates on: ', 'Updates aan: '))} + $office.UpdatesEnabled`,
    '}',
  ],
  onedrive: [
    "Show-Part 'OneDrive' {",
    '  $process = Get-Process -Name OneDrive -ErrorAction SilentlyContinue | Select-Object -First 1',
    `  if ($process) { ${ps(t('Running, version ', 'Actief, versie '))} + $process.FileVersion } else { ${ps(t('ATTENTION: OneDrive is not running', 'LET OP: OneDrive is niet actief'))} }`,
    "  Get-ChildItem 'HKCU:\\Software\\Microsoft\\OneDrive\\Accounts' -ErrorAction SilentlyContinue | ForEach-Object {",
    '    $account = Get-ItemProperty $_.PSPath',
    "    if ($account.UserFolder) { $_.PSChildName + ': ' + $account.UserEmail + ', ' + $account.UserFolder }",
    '  }',
    `  if ((Get-ItemProperty '${BLOCK}' -ErrorAction SilentlyContinue).DisableFileSyncNGSC -eq 1) { ${ps(t('ATTENTION: a policy blocks OneDrive', 'LET OP: een regel blokkeert OneDrive'))} }`,
    '}',
  ],
  network: [
    `Show-Part ${ps(t('Connection', 'Verbinding'))} {`,
    "  foreach ($name in 'login.microsoftonline.com', 'outlook.office365.com', 'www.office.com', 'oneclient.sfx.ms') {",
    '    $ok = Test-NetConnection -ComputerName $name -Port 443 -InformationLevel Quiet -WarningAction SilentlyContinue',
    `    $name + ': ' + $(if ($ok) { 'ok' } else { ${ps(t('ATTENTION: cannot be reached', 'LET OP: niet bereikbaar'))} })`,
    '  }',
    '}',
  ],
  errors: [
    `Show-Part ${ps(t('Services and errors', 'Diensten en fouten'))} {`,
    `  Get-CimInstance Win32_Service -Filter "StartMode='Auto' AND State<>'Running' AND DelayedAutoStart=0" | Where-Object { $_.ExitCode -ne 0 } | ForEach-Object { ${ps(t('Stopped: ', 'Gestopt: '))} + $_.DisplayName }`,
    "  Get-WinEvent -FilterHashtable @{ LogName = 'System', 'Application'; Level = 1, 2; StartTime = (Get-Date).AddDays(-7) } -ErrorAction SilentlyContinue |",
    "    Group-Object ProviderName | Sort-Object Count -Descending | Select-Object -First 8 | ForEach-Object { [string]$_.Count + 'x ' + $_.Name }",
    '}',
  ],
}[id]);

export const windowsCheck = ({ checks, repair }, t) => lines(
  head(t, repair ? 'Check of this PC, and then repair of Windows. It sends nothing.' : 'Check of this PC. It only reads, and sends nothing.', repair ? 'Controle van deze pc, en daarna herstel van Windows. Het verstuurt niets.' : 'Controle van deze pc. Het leest alleen, en verstuurt niets.', ['https://learn.microsoft.com/powershell/'], repair),
  '',
  `$file = Join-Path ([Environment]::GetFolderPath('Desktop')) ('${t('check', 'controle')}-' + $env:COMPUTERNAME + '-' + (Get-Date -Format 'yyyyMMdd-HHmm') + '.txt')`,
  'function Show-Part($title, $work) {',
  '  $text = try { & $work } catch { ' + ps(t('Could not check: ', 'Niet te controleren: ')) + ' + $_.Exception.Message }',
  "  $all = @('', \"== $title\") + @($text)",
  '  $all | Tee-Object -FilePath $file -Append',
  '}',
  CHECKS.map(([id]) => id).filter((id) => checks.includes(id)).flatMap((id) => ['', ...check(t, id)]),
  '',
  `Write-Host (${ps(t('The report is on your desktop: ', 'Het verslag staat op je bureaublad: '))} + $file)`,
  repair && [
    '',
    `# ${t('Repair damaged Windows files with the tools of Windows itself. This takes a while.', 'Herstel beschadigde Windows-bestanden met de hulpmiddelen van Windows zelf. Dit duurt even.')}`,
    '& DISM.exe /Online /Cleanup-Image /RestoreHealth',
    '& sfc.exe /scannow',
  ],
);
