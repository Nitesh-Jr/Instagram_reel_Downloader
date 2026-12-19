const express = require('express');
const cors    = require('cors');
const axios   = require('axios');
require('dotenv').config();

const app  = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: '✅ ReelSaver Backend is Running!' });
});

// Main download route — gets video info from API
app.post('/download', async (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: '❌ No URL provided.' });
  }

  try {
    console.log('📥 Fetching video for:', url);

    const response = await axios.get(
      `https://${process.env.RAPIDAPI_HOST}/convert`,
      {
        params : { url: url },
        headers: {
          'x-rapidapi-key' : process.env.RAPIDAPI_KEY,
          'x-rapidapi-host': process.env.RAPIDAPI_HOST
        }
      }
    );

    const data      = response.data;
    const videoItem = data.media?.find(item => item.type === 'video');

    if (!videoItem || !videoItem.url) {
      return res.status(404).json({
        error: '❌ Video not found or reel is private.'
      });
    }

    console.log('✅ Video URL found!');

    res.json({
      success   : true,
      videoUrl  : videoItem.url,
      thumbnail : videoItem.thumbnail,
      quality   : videoItem.quality,
      message   : '✅ Video found!'
    });

  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
    res.status(500).json({
      error: '❌ Could not fetch video. The reel may be private.'
    });
  }
});


// Proxy route — downloads video through our server
// This fixes the "video opens instead of downloading" problem!
app.get('/proxy', async (req, res) => {
  const { url } = req.query;

  if (!url) {
    return res.status(400).json({ error: '❌ No URL provided.' });
  }

  try {
    console.log('💾 Proxying download for:', url);

    const response = await axios.get(url, {
      responseType: 'stream',   // Stream the video data
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
      }
    });

    // Tell browser: "this is a file to download, not display"
    res.setHeader('Content-Disposition', 'attachment; filename="reel.mp4"');
    res.setHeader('Content-Type', 'video/mp4');
    res.setHeader('Access-Control-Allow-Origin', '*');

    // Stream the video directly to user's browser
    response.data.pipe(res);

    console.log('✅ Download streaming started!');

  } catch (error) {
    console.error('❌ Proxy error:', error.message);
    res.status(500).json({ error: '❌ Could not download video.' });
  }
});


app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});