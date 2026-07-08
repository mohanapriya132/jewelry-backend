// Import the express library
const express = require('express');
const cors = require('cors');

// Initialize the express application
const app = express();

// Use CORS
app.use(cors());

// Define the port number
const PORT = 5000;

// Define a GET route at '/api/test'
app.get('/api/test', (req, res) => {
  // Send a JSON response with a success message
  res.json({
    message: "Backend is working!"
  });
});

// Start the server and listen on the defined port
app.listen(PORT, () => {
  // Log a message to the console indicating the server is running
  console.log(`Server is running on port ${PORT}`);
});
