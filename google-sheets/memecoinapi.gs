/**
 * Google Sheets custom functions powered by https://memecoinapi.com
 *
 * Setup:
 *   1. Open a Google Sheet -> Extensions -> Apps Script
 *   2. Paste this file and save
 *   3. Project Settings -> Script Properties -> Add MEMECOINAPI_KEY = c2a_...
 *   4. In any cell:
 *        =MEMECOIN_PRICE("So11111111111111111111111111111111111111112")
 *        =MEMECOIN_SAFETY("DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263")
 *        =MEMECOIN_CURVE("your_pumpfun_mint")
 */

function mcaRequest_(path) {
  var key = PropertiesService.getScriptProperties().getProperty('MEMECOINAPI_KEY');
  if (!key) throw new Error('Set Script Property MEMECOINAPI_KEY (https://memecoinapi.com/keys)');
  var res = UrlFetchApp.fetch('https://api.memecoinapi.com' + path, {
    headers: { Authorization: 'Bearer ' + key, Accept: 'application/json' },
    muteHttpExceptions: true,
  });
  var json = JSON.parse(res.getContentText());
  if (res.getResponseCode() >= 400) {
    throw new Error((json.error && json.error.message) || ('HTTP ' + res.getResponseCode()));
  }
  return json.data;
}

/** Returns live USD price for a token mint. @customfunction */
function MEMECOIN_PRICE(mint, chain) {
  var q = chain ? '?chain=' + encodeURIComponent(chain) : '';
  var d = mcaRequest_('/v1/memecoin/token/' + encodeURIComponent(mint) + '/price' + q);
  return d.price_usd;
}

/** Returns 0-99 safety score and verdict. @customfunction */
function MEMECOIN_SAFETY(mint, chain) {
  var q = chain ? '?chain=' + encodeURIComponent(chain) : '';
  var d = mcaRequest_('/v1/memecoin/token/' + encodeURIComponent(mint) + '/safety' + q);
  return [[d.score, d.verdict]];
}

/** Returns pump.fun bonding curve progress % and SOL left. @customfunction */
function MEMECOIN_CURVE(mint) {
  var d = mcaRequest_('/v1/memecoin/token/' + encodeURIComponent(mint) + '/curve/progress');
  return [[d.progress_pct, d.sol_to_graduate]];
}
