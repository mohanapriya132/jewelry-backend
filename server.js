// Import the express library
const express = require('express');
const cors = require('cors');

// Import routes
const paymentRoutes = require('./routes/paymentRoutes');

// Initialize the express application
const app = express();

// Use CORS
app.use(cors());

// Parse JSON bodies
app.use(express.json());

// Define the port number
const PORT = process.env.PORT || 5000;

// Register API routes
app.use('/api/payment', paymentRoutes);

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
