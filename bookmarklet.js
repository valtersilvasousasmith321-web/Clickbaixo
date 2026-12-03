javascript:(function(){
  function text(sel){var el=document.querySelector(sel);return el?el.innerText.trim():'';}
  function price(selectors){
    for (var i=0;i<selectors.length;i++){
      var el=document.querySelector(selectors[i]);
      if(el){
        var t=(el.innerText||el.textContent||'').trim();
        if(t){ return t.replace('R$','').replace(/\s/g,'').replace(/\./g,'').replace(',','.'); }
      }
    }
    return '';
  }
  var title = text('#productTitle');
  var imgEl = document.querySelector('#landingImage') || document.querySelector('#imgTagWrapperId img');
  var image = imgEl ? (imgEl.getAttribute('data-old-hires') || imgEl.src || '') : '';
  var priceNew = price(['.priceToPay .a-offscreen', '#corePrice_feature_div .a-price .a-offscreen', '.a-price .a-offscreen']);
  var priceOld = price(['.basisPrice .a-offscreen', '.a-text-price .a-offscreen']);
  var m = location.href.match(/\/dp\/([A-Z0-9]{10})/) || location.href.match(/\/gp\/product\/([A-Z0-9]{10})/);
  var asin = m ? m[1] : '';
  var affiliateUrl = asin ? ('https://www.amazon.com.br/dp/' + asin + '?tag=valterviagens-20') : location.href;
  var base = 'https://SEU-SITE-NA-VERCEL.vercel.app/admin';
  var qs = new URLSearchParams({ prefill: '1', title: title, imageUrl: image, priceNew: priceNew, priceOld: priceOld, affiliateUrl: affiliateUrl });
  window.open(base + '?' + qs.toString(), '_blank');
})();
