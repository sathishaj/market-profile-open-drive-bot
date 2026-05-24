const express = require("express")
require("dotenv").config();
const{KiteConnect} = require("kiteconnect")

const app = express()

const kc = new KiteConnect({
  api_key: process.env.API_KEY,
});

app.get("/", (req, res) => {
  const loginUrl = kc.getLoginURL();
  res.send(`<a href="${loginUrl}">Login</a>`);
});


app.get("/callback", async (req, res) => {
  try {
    const response = await kc.generateSession(
      req.query.request_token,
      process.env.API_SECRET
    );

    kc.setAccessToken(response.access_token);

    res.send(response);
  } catch (err) {
    console.log(err);
    res.send("Error");
  }
});

app.listen(process.env.PORT, () => {
  console.log(`Server running on ${process.env.PORT}`);
});

