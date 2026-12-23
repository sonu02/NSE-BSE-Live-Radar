// Google Apps Script — Free Personal CORS-Free RSS/Feed Proxy for NSE/BSE Live Radar
// Setup: script.google.com -> New Project -> Paste this code -> Deploy -> New deployment -> Web app
// Execute as: Me | Who has access: Anyone -> Copy Web app URL and paste into app Settings!

function doGet(e) {
  var target = (e && e.parameter && e.parameter.url) ? String(e.parameter.url).trim() : '';
  if (!target || (target.indexOf('http://') !== 0 && target.indexOf('https://') !== 0)) {
    return ContentService
      .createTextOutput('Missing or invalid ?url= parameter')
      .setMimeType(ContentService.MimeType.TEXT);
  }
  try {
    var resp = UrlFetchApp.fetch(target, {
      muteHttpExceptions: true,
      followRedirects: true,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; NSE-BSE-Live-Radar/1.0)'
      }
    });
    var body = resp.getContentText() || '';
    var mime = body.trim().charAt(0) === '{'
      ? ContentService.MimeType.JSON
      : ContentService.MimeType.XML;
    return ContentService.createTextOutput(body).setMimeType(mime);
  } catch (err) {
    return ContentService
      .createTextOutput('Proxy error: ' + err.toString())
      .setMimeType(ContentService.MimeType.TEXT);
  }
}
