import { useState } from 'react';

function Hero() {
  const [urlInput,  setUrlInput]  = useState('');
  const [message,   setMessage]   = useState('');
  const [msgType,   setMsgType]   = useState('');
  const [loading,   setLoading]   = useState(false);
  const [videoUrl,  setVideoUrl]  = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [quality,   setQuality]   = useState('');

  // PASTE BUTTON
  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setUrlInput(text);
      setMessage('✅ URL pasted! Now click Download.');
      setMsgType('success');
    } catch {
      setMessage('⚠️ Could not access clipboard. Please paste manually.');
      setMsgType('error');
    }
  };

  // URL VALIDATOR
  const isValidUrl = (url) => {
    const pattern = /^https?:\/\/(www\.)?instagram\.com\/reel\/[A-Za-z0-9_-]+\/?/;
    return pattern.test(url);
  };

  // DOWNLOAD BUTTON — fetches video from backend
  const handleDownload = async () => {
    if (!urlInput) {
      setMessage('❌ Please paste an Instagram Reel URL first.');
      setMsgType('error');
      return;
    }
    if (!isValidUrl(urlInput)) {
      setMessage('❌ Invalid URL. Please paste a valid Instagram Reel link.');
      setMsgType('error');
      return;
    }

    setLoading(true);
    setMessage('⏳ Fetching your video...');
    setMsgType('success');
    setVideoUrl('');
    setThumbnail('');

    try {
      const response = await fetch('http://localhost:5000/download', {
        method  : 'POST',
        headers : { 'Content-Type': 'application/json' },
        body    : JSON.stringify({ url: urlInput })
      });

      const result = await response.json();

      if (result.error) {
        setMessage(result.error);
        setMsgType('error');
        return;
      }

      // Store video info in state
      setVideoUrl(result.videoUrl);
      setThumbnail(result.thumbnail);
      setQuality(result.quality);
      setMessage('✅ Video ready! Preview below and click Save to download.');
      setMsgType('success');

    } catch (error) {
      setMessage('❌ Could not connect to server. Is the backend running?');
      setMsgType('error');
    } finally {
      setLoading(false);
    }
  };

  // SAVE BUTTON — downloads via backend proxy
  const handleSave = () => {
    const proxyUrl = `http://localhost:5000/proxy?url=${encodeURIComponent(videoUrl)}`;
    const a        = document.createElement('a');
    a.href         = proxyUrl;
    a.download     = 'reel.mp4';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setMessage('💾 Download started! Check your Downloads folder.');
    setMsgType('success');
  };

  return (
    <section className="hero">
      <h1>Download Instagram Reels Instantly</h1>
      <p>Paste any Instagram Reel link and download it in seconds — free, fast, and easy.</p>

      {/* INPUT BOX */}
      <div className="input-container">
        <input
          type="text"
          placeholder="Paste Instagram Reel URL here..."
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
        />
        <button onClick={handlePaste}>📋 Paste</button>
      </div>

      {/* DOWNLOAD BUTTON */}
      <button
        className="download-btn"
        onClick={handleDownload}
        disabled={loading}
        style={{ opacity: loading ? 0.7 : 1 }}
      >
        {loading ? '⏳ Fetching...' : '⬇️ Download Reel'}
      </button>

      {/* STATUS MESSAGE */}
      {message && (
        <div className={`status-msg ${msgType}`}>
          {message}
        </div>
      )}

      {/* VIDEO PREVIEW + SAVE BUTTON */}
      {videoUrl && (
        <div className="video-preview">
          <p className="quality-badge">🎬 Quality: {quality}</p>
          <video
            src={videoUrl}
            poster={thumbnail}
            controls
            width="400"
          />
          <button className="download-btn save-btn" onClick={handleSave}>
            💾 Save Video to Device
          </button>
        </div>
      )}

    </section>
  );
}

export default Hero;