/* Out the door quote checker (guides/out-the-door-price-calculator.html).
   Runs in the browser only. Sends GA4 events without any of the numbers typed. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  if (!$('checker')) return;
  var ids = ['qPrice', 'qDoc', 'qReg', 'qAdd', 'qTax', 'qOtd'], sent = {};
  function ev(name, p) { if (sent[name]) return; sent[name] = 1; try { if (window.gtag) gtag('event', name, p || {}); } catch (e) {} }
  function num(id) { var v = parseFloat($(id).value.replace(/[^0-9.]/g, '')); return isFinite(v) ? v : 0; }
  function usd(v) { return '$' + Math.round(v).toLocaleString('en-US'); }
  function show(cls, big, line, mail) {
    $('qOut').className = 'qc-out' + (cls ? ' ' + cls : '');
    $('qBig').textContent = big; $('qLine').textContent = line;
    if (mail && ($('qTax').value.trim() === '' || $('qReg').value.trim() === '')) { mail = ''; }
    $('qMail').hidden = !mail; $('qText').textContent = mail || '';
  }
  function calc() {
    var price = num('qPrice'), doc = num('qDoc'), reg = num('qReg'), add = num('qAdd'), rate = num('qTax'), otd = num('qOtd');
    if (!price) return show('', 'Enter the selling price to start.', '', '');
    if (rate > 15) return show('', 'Check the tax rate.', 'Type it as a percent, like 6 for 6%.', '');
    var tax = (price + add + ($('qDocTax').checked ? doc : 0)) * rate / 100;
    var exp = price + doc + add + tax + reg;
    var parts = 'That includes ' + usd(tax) + ' in sales tax.';
    var missing = [];
    if ($('qTax').value.trim() === '') missing.push('tax rate');
    if ($('qReg').value.trim() === '') missing.push('title and registration');
    if ($('qDoc').value.trim() === '') missing.push('doc fee');
    var hint = missing.length ? ' Still empty: ' + missing.join(', ') + '.' : '';
    if (!otd) return show('', 'These lines add up to ' + usd(exp) + '.', parts + hint + " Add the dealer's total to compare.", '');
    ev('calculator_use', { calc: 'otd_quote_checker' });
    var gap = otd - exp, lines = 'Your lines add up to ' + usd(exp) + ', and the quote says ' + usd(otd) + '. ';
    var open = 'Hi,\n\nThank you for the quote. ';
    if (Math.abs(gap) <= 75) return show('ok', 'It lines up.', lines + parts + hint,
      open + 'The numbers make sense to me. Could you please send the same line by line breakdown on a buyer\'s order, with the VIN and the out the door total of ' + usd(otd) + '?\n\nThanks!');
    if (gap > 0) return show('gap', 'The quote is ' + usd(gap) + ' higher than the lines you typed.',
      lines + 'Ask which line covers the difference.' + hint,
      open + 'When I add up the selling price, doc fee, ' + (add ? 'add-ons, ' : '') + 'tax and registration I get about ' + usd(exp) + ', and the quote shows ' + usd(otd) + '. Could you help me understand the ' + usd(gap) + ' difference, and send an updated breakdown with every line listed?\n\nThanks!');
    return show('gap', 'The quote is ' + usd(-gap) + ' lower than the lines you typed.',
      lines + 'Ask if a rebate is included, or if a fee is missing.' + hint,
      open + 'I get about ' + usd(exp) + ' when I add up the lines, and the quote shows ' + usd(otd) + '. Is ' + usd(otd) + ' the final out the door total with tax and registration? If a rebate is included, could you list it so I can make sure I qualify?\n\nThanks!');
  }
  ids.forEach(function (id) { $(id).addEventListener('input', calc); });
  $('qDocTax').addEventListener('change', calc);
  $('qCopy').addEventListener('click', function () {
    var b = this, t = $('qText').textContent;
    function done(ok) { b.textContent = ok ? 'Copied' : 'Press and hold the text to copy'; setTimeout(function () { b.textContent = 'Copy this email'; }, 1800); }
    ev('quote_email_copy');
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { done(true); }, function () { done(false); });
    else done(false);
  });
  calc();
})();
