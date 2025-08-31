const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");

async function run() {
  const form = new FormData();
  form.append("name", "Test Item from script");
  form.append("category", "top");
  form.append("price", "199.99");
  form.append("currency", "INR");
  // no files for now

  try {
    const res = await axios.post("http://localhost:5001/api/clothes", form, {
      headers: form.getHeaders(),
    });
    console.log("Status:", res.status);
    console.log("Body:", res.data);
  } catch (err) {
    if (err.response) {
      console.error("Error status:", err.response.status);
      console.error("Error body:", err.response.data);
    } else {
      console.error("Request error:", err.message);
    }
  }
}

run();
