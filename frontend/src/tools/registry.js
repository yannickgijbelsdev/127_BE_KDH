import * as J from './categories/JsonTools';
import * as S from './categories/SecurityTools';
import * as T from './categories/TextTools';
import * as F from './categories/FormatterTools';
import * as D from './categories/DeveloperTools';
import * as W from './categories/WebTools';
import * as DS from './categories/DesignTools';
import * as N from './categories/NetworkTools';
import * as FL from './categories/FileTools';
import * as M from './categories/MediaTools';
import * as HW from './categories/HardwareTools';

export const CATEGORIES = ['Testers', 'Files', 'Media', 'JSON', 'Security & Encoding', 'Text', 'Formatter', 'Developer', 'Web', 'Design', 'Network'];

export const TOOLS = [
  { id: 'dead-pixel', name: 'Dead Pixel Detector', description: 'Find dead or stuck pixels with fullscreen colour tests.', category: 'Testers', Component: HW.DeadPixelDetector },
  { id: 'printer-test', name: 'Printer Tester', description: 'Print colour, alignment and nozzle test patterns.', category: 'Testers', Component: HW.PrinterTester },
  { id: 'webcam-audio', name: 'Webcam & Audio Tester', description: 'Preview your webcam and check your microphone level.', category: 'Testers', Component: HW.WebcamAudioTester },

  { id: 'image-converter', name: 'Image Converter', description: 'Convert images between PNG, JPG and WEBP.', category: 'Files', Component: FL.ImageConverter },
  { id: 'image-compressor', name: 'Image Compressor', description: 'Shrink image file size with quality and resize options.', category: 'Files', Component: FL.ImageCompressor },
  { id: 'pdf-merge', name: 'PDF Merge', description: 'Combine multiple PDF files into one.', category: 'Files', Component: FL.PdfMerge },
  { id: 'pdf-compress', name: 'PDF Compressor', description: 'Optimize and shrink PDF files in your browser.', category: 'Files', Component: FL.PdfCompress },

  { id: 'audio-converter', name: 'Audio Converter', description: 'Convert audio between MP3, WAV, OGG, AAC, FLAC, M4A.', category: 'Media', Component: M.AudioConverter },
  { id: 'audio-compressor', name: 'Audio Compressor', description: 'Reduce audio file size by choosing a lower bitrate.', category: 'Media', Component: M.AudioCompressor },
  { id: 'video-converter', name: 'Video Converter', description: 'Convert video to MP4, WEBM, MKV or GIF.', category: 'Media', Component: M.VideoConverter },
  { id: 'video-compressor', name: 'Video Compressor', description: 'Shrink video size with quality and resolution controls.', category: 'Media', Component: M.VideoCompressor },

  { id: 'json-yaml', name: 'JSON ↔ YAML Converter', description: 'Convert between JSON and YAML instantly, in your browser.', category: 'JSON', Component: J.JsonYaml },
  { id: 'json-xml', name: 'JSON ↔ XML Converter', description: 'Convert JSON to XML and back.', category: 'JSON', Component: J.JsonXml },
  { id: 'csv-json', name: 'CSV ↔ JSON Converter', description: 'Convert CSV data to JSON and back.', category: 'JSON', Component: J.CsvJson },

  { id: 'jwt-generator', name: 'JWT Generator', description: 'Create signed JSON Web Tokens (HS256/384/512).', category: 'Security & Encoding', Component: S.JwtGenerator },
  { id: 'hash-generator', name: 'Hash Generator', description: 'Generate MD5, SHA-1, SHA-256 and SHA-512 hashes.', category: 'Security & Encoding', Component: S.HashGenerator },
  { id: 'password-generator', name: 'Password Generator', description: 'Generate strong random passwords.', category: 'Security & Encoding', Component: S.PasswordGeneratorTool },
  { id: 'password-strength', name: 'Password Strength Checker', description: 'Estimate password entropy and strength.', category: 'Security & Encoding', Component: S.PasswordStrength },
  { id: 'uuid-generator', name: 'UUID Generator', description: 'Generate RFC 4122 v4 UUIDs.', category: 'Security & Encoding', Component: S.UuidGenerator },

  { id: 'case-converter', name: 'Case Converter', description: 'Convert text between camelCase, snake_case, and more.', category: 'Text', Component: T.CaseConverter },
  { id: 'remove-duplicate-lines', name: 'Remove Duplicate Lines', description: 'Remove duplicate lines from text.', category: 'Text', Component: T.RemoveDuplicateLines },
  { id: 'sort-lines', name: 'Sort Lines', description: 'Sort lines alphabetically or numerically.', category: 'Text', Component: T.SortLines },
  { id: 'word-counter', name: 'Word & Character Counter', description: 'Count words, characters, lines and reading time.', category: 'Text', Component: T.WordCounter },

  { id: 'sql-formatter', name: 'SQL Formatter', description: 'Beautify and format SQL queries.', category: 'Formatter', Component: F.SqlFormatter },
  { id: 'html-formatter', name: 'HTML Formatter', description: 'Format and indent HTML markup.', category: 'Formatter', Component: F.HtmlFormatter },
  { id: 'css-formatter', name: 'CSS Formatter', description: 'Format and beautify CSS.', category: 'Formatter', Component: F.CssFormatter },
  { id: 'js-formatter', name: 'JavaScript Formatter', description: 'Format and beautify JavaScript code.', category: 'Formatter', Component: F.JsFormatter },

  { id: 'regex-tester', name: 'Regex Tester', description: 'Test regular expressions with live matches.', category: 'Developer', Component: D.RegexTester },
  { id: 'unix-timestamp', name: 'Unix Timestamp Converter', description: 'Convert between Unix timestamps and dates.', category: 'Developer', Component: D.UnixTimestamp },
  { id: 'cron-generator', name: 'Cron Expression Generator', description: 'Build and explain cron expressions.', category: 'Developer', Component: D.CronGenerator },

  { id: 'http-status', name: 'HTTP Status Code Lookup', description: 'Look up HTTP status codes and meanings.', category: 'Web', Component: W.HttpStatus },
  { id: 'mime-type', name: 'MIME Type Lookup', description: 'Find MIME types for file extensions.', category: 'Web', Component: W.MimeType },
  { id: 'user-agent', name: 'User-Agent Parser', description: 'Parse a User-Agent into browser, OS and device.', category: 'Web', Component: W.UserAgentParser },
  { id: 'dns-lookup', name: 'DNS Lookup', description: 'Resolve DNS records via DNS-over-HTTPS.', category: 'Web', Component: W.DnsLookup },
  { id: 'whois-lookup', name: 'WHOIS Lookup', description: 'Look up domain registration via RDAP.', category: 'Web', Component: W.WhoisLookup },

  { id: 'color-palette', name: 'Color Palette Generator', description: 'Generate color palettes and shades.', category: 'Design', Component: DS.ColorPalette },
  { id: 'css-gradient', name: 'CSS Gradient Generator', description: 'Create linear and radial CSS gradients.', category: 'Design', Component: DS.CssGradient },
  { id: 'box-shadow', name: 'CSS Box Shadow Generator', description: 'Design CSS box shadows visually.', category: 'Design', Component: DS.BoxShadow },
  { id: 'border-radius', name: 'CSS Border Radius Generator', description: 'Craft CSS border-radius values visually.', category: 'Design', Component: DS.BorderRadius },

  { id: 'ip-calculator', name: 'IP Calculator', description: 'Calculate network, broadcast and host ranges.', category: 'Network', Component: N.IpCalculator },
  { id: 'subnet-calculator', name: 'CIDR / Subnet Calculator', description: 'Calculate subnets from CIDR notation.', category: 'Network', Component: N.SubnetCalculator },
  { id: 'port-lookup', name: 'Port Lookup', description: 'Look up common TCP/UDP ports and services.', category: 'Network', Component: N.PortLookup },
];

export const getTool = (id) => TOOLS.find((t) => t.id === id);
