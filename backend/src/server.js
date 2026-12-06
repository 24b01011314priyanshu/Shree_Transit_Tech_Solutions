require("dotenv").config();
const app = require("./app");
const { startRetentionJob } = require("./utils/retention");

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`ShreeTransit API listening on http://localhost:${PORT}`);
  startRetentionJob();
});
