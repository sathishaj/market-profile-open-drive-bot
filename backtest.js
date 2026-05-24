require("dotenv").config();

const { KiteConnect } = require("kiteconnect");
const calculateMarketProfile = require("./marketProfile");

const kc = new KiteConnect({
  api_key: process.env.API_KEY
});

// Set today's access token
kc.setAccessToken(
  "Jw4Xkfzu0fWsIv2wcDYJ9s0R4nn4NGRQ"
);


// Nifty Futures Instrument Token

async function getNiftyFutToken() {
  const instruments = await kc.getInstruments(["NFO"]);
  
  // Filter current month Nifty Futures
  const niftyFuts = instruments.filter(
    (i) =>
      i.name === "NIFTY" &&
      i.instrument_type === "FUT" &&
      i.segment === "NFO-FUT"
  );

  // Sort by expiry to get nearest expiry
  niftyFuts.sort((a, b) => new Date(a.expiry) - new Date(b.expiry));

  console.log("Nearest Expiry:", niftyFuts[0]);
  return niftyFuts[0].instrument_token; 
}

console.log(getNiftyFutToken())




