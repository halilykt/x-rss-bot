const express = require("express");
const puppeteer = require("puppeteer");

const app = express();

app.get("/rss", async (req, res) => {

  const username = "elonmusk";

  const browser = await puppeteer.launch({
    args: ["--no-sandbox"]
  });

  const page = await browser.newPage();

  await page.goto(`https://x.com/${username}`, {
    waitUntil: "networkidle2"
  });

  const tweets = await page.evaluate(() => {

    const data = [];

    document.querySelectorAll("article").forEach(el => {

      const text = el.innerText;

      const link = el.querySelector("a[href*='/status/']")?.href;

      const video = el.querySelector("video")?.src;

      data.push({
        text,
        link,
        video
      });

    });

    return data.slice(0,5);

  });

  await browser.close();

  let rss = `<?xml version="1.0"?><rss><channel>`;

  tweets.forEach(t => {

    rss += `
    <item>
    <title><![CDATA[${t.text}]]></title>
    <link>${t.link}</link>
    <description>${t.video || ""}</description>
    </item>
    `;

  });

  rss += `</channel></rss>`;

  res.set("Content-Type", "text/xml");

  res.send(rss);

});

app.listen(3000);
