require('dotenv').config();
const express = require('express');
const app = express();

const PORT = process.env.PORT || 5000;

app.get('/', (req, res) => {
  res.json({ success: true, message: "GovClear API" });
});

app.listen(PORT, () => {
  console.log(`GovClear API running on port ${PORT}`);
});