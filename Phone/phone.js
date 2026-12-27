// Shared by the install pages: shows the game's Wi-Fi link and its QR code (written by phone-server.ps1).
(function () {
  const url = window.PHONE_URL;
  const onPhone = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const box = document.getElementById("link");
  if (!box) return;
  if (!url) {
    box.innerHTML = '<p class="warn"><b>The phone server is not running.</b> On this PC, open the <b>Phone</b> folder ' +
      'and double-click <b>Start Phone Server.bat</b>. This page then shows a QR code to scan with your phone.</p>';
    return;
  }
  if (onPhone) {
    box.innerHTML = '<p>You are on your phone already. Tap to open the game, then follow the steps below to put it on your home screen:</p>' +
      '<p><a class="btn" href="' + url + '">PLAY SUMIKAZE</a></p>';
    return;
  }
  let img = "";
  try { const q = qrcode(0, "M"); q.addData(url); q.make(); img = q.createDataURL(8, 2); } catch (e) { /* no QR */ }
  box.innerHTML = '<div class="row">' + (img ? '<div class="qr"><img alt="QR code for the game link" src="' + img + '"></div>' : "") +
    '<div><p><b>Scan this with your phone\'s camera</b> (the phone must be on the <b>same Wi-Fi</b> as this PC), or type the address:</p>' +
    '<p><span class="url">' + url + '</span></p>' +
    '<p class="note">Keep this PC on and the phone server running while you play this way.</p></div></div>';
})();
